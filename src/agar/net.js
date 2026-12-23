// KARTOPU ARENA - tiny PeerJS wrapper (host-authoritative lobby). Loaded lazily with a dynamic import() only when a lobby is used.
// Peer ids are 'patpat-<CODE>'. The host owns the simulation; clients only send input. Every incoming message is validated
// (validate.js) before the game sees it; peers are rate limited. A lost host or a dropped link is handled by the game
// (agar.js rejoin): the same room again, else the next code, with the ball found back by the rejoin token `rk`.
export const makeCode = () => { let s = ''; for (let i = 0; i < 5; i++) s += CHARS[(Math.random() * CHARS.length) | 0]; return s; };
const PREFIX = 'patpat-';
import { VERSION, MAX_HUMANS } from './proto.js';
import { vHello, vHostMsg, vClientMsg, cleanName, CODE_RE, CHARS } from './validate.js';

const RATE = 80; // max messages per second accepted from one peer (an honest client sends ~25)
const HOST_RATE = 240; // a client takes more: after a stall the host's queued snapshots carry deltas that must not be dropped
const FLOOD_WINDOWS = 4, FLOOD_HARD = 40; // close a peer after this many over-budget seconds in a row, or this many times the budget in one
const MAX_CONNS = 24; // raw connections, including those that never say hello
const BAD_MAX = 200; // client side: this many invalid messages from the host = broken or hostile host
/** per-second message budget of one peer; false = over budget, drop the message. r.over counts saturated seconds in a row */
function budget(r, rate = RATE) {
  const n = performance.now();
  if (n - r.w0 > 1000) { r.over = r.cnt > rate && n - r.w0 < 2000 ? r.over + 1 : 0; r.w0 = n; r.cnt = 0; }
  return ++r.cnt <= rate;
}
// the rejoin token: one per page, so a reconnect finds the same ball
export const RK = Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), (b) => CHARS[b % CHARS.length]).join('');

export class ArenaNet {
  /** h: { onStatus(text), onLobby(list, code), onStart(msg), onData(fromId|null, msg), onGone(id), onClosed(reason) } */
  constructor(h) {
    this.h = h;
    this.peer = null;
    this.role = null; // 'host' | 'client'
    this.code = '';
    this.clients = new Map(); // host: peerId -> { conn, nick }
    this.conns = new Set(); // host: every open connection
    this.conn = null; // client: connection to the host
    this.started = false;
    this.dead = false;
    this.bad = 0;
    this.maxHumans = MAX_HUMANS;
    this.nick = '';
    this.names = [];
    this.rk = RK;
  }

  async _lib() {
    const m = await import('peerjs');
    return m.Peer || (m.default && (m.default.Peer || m.default));
  }

  _open(Peer, id, ms = 12000) {
    return new Promise((res, rej) => {
      let done = false;
      const p = id ? new Peer(id) : new Peer();
      const to = setTimeout(() => { if (done) return; done = true; try { p.destroy(); } catch { /* ignore */ } rej({ type: 'signal' }); }, ms);
      p.on('open', () => {
        if (done) return; done = true; clearTimeout(to);
        // closed while the signalling handshake was still running: do not leave a live peer (and a claimed room code) behind
        if (this.dead) { try { p.destroy(); } catch { /* ignore */ } rej({ type: 'cancelled' }); return; }
        this.peer = p; res();
      });
      p.on('error', (e) => { if (done) return; done = true; clearTimeout(to); try { p.destroy(); } catch { /* ignore */ } rej(e || { type: 'error' }); });
    });
  }

  /** fixed: a friends' room with a known code; rejects with type 'unavailable-id' when the friend already holds it */
  async host(nick, fixed, ms) {
    const Peer = await this._lib();
    this.role = 'host';
    this.nick = cleanName(nick);
    for (let tries = 0; tries < 6 && !this.code && !this.dead; tries++) {
      const code = fixed || makeCode();
      try { await this._open(Peer, PREFIX + code, ms); this.code = code; } catch (e) { if (fixed || !(e && e.type === 'unavailable-id')) throw e; }
    }
    if (!this.code || this.dead) throw new Error('code');
    this.peer.on('connection', (c) => this._onConn(c));
    this.peer.on('error', () => { /* per-connection errors are not fatal */ });
    this.peer.on('disconnected', () => { try { if (!this.dead) this.peer.reconnect(); } catch { /* ignore */ } });
    globalThis.addEventListener?.('pagehide', this._bye = () => this.broadcast({ t: 'closed' }));
    return this.code;
  }

  _onConn(c) {
    let rec = null;
    if (this.dead || this.conns.size >= MAX_CONNS) { try { c.close(); } catch { /* ignore */ } return; }
    this.conns.add(c);
    const w = { w0: performance.now(), cnt: 0, over: 0 };
    // a connection that never says hello must not hold a slot forever
    const hto = setTimeout(() => { if (!rec) { try { c.close(); } catch { /* ignore */ } } }, 8000);
    c.on('data', (d) => {
      if (this.dead || !d || typeof d !== 'object') return;
      if (!budget(w)) { if (w.over >= FLOOD_WINDOWS || w.cnt > RATE * FLOOD_HARD) { try { c.close(); } catch { /* ignore */ } } return; }
      if (!rec) {
        const hl = vHello(d, VERSION);
        if (!hl) return;
        const refuse = (t) => { try { c.send({ t }); } catch { /* ignore */ } setTimeout(() => { try { c.close(); } catch { /* ignore */ } }, 300); };
        if (!hl.ok) { refuse('ver'); return; }
        // the same person again before the old link was noticed dead: the old one goes (the game keeps the ball for this one)
        if (hl.rk) for (const [pid, r] of this.clients) if (r.rk === hl.rk && pid !== c.peer) { this.clients.delete(pid); try { r.conn.close(); } catch { /* ignore */ } this.h.onGone && this.h.onGone(pid); }
        if (this.clients.size + 1 >= this.maxHumans || this.clients.has(c.peer)) { refuse('full'); return; }
        clearTimeout(hto);
        rec = { conn: c, nick: hl.nick, sk: hl.sk, tr: hl.tr, rk: hl.rk };
        this.clients.set(c.peer, rec);
        if (this.started) { if (this.h.onLate && this.h.onLate(c.peer, rec) === false) { this.clients.delete(c.peer); rec = null; refuse('full'); } } else this.pushLobby();
        return;
      }
      const m = vHostMsg(d);
      if (m && m.t === 'bye') { rec.bye = true; return; }
      if (m && this.h.onData) this.h.onData(c.peer, m);
    });
    const gone = () => {
      clearTimeout(hto);
      this.conns.delete(c);
      if (!rec || this.clients.get(c.peer) !== rec) return;
      this.clients.delete(c.peer);
      const left = rec.bye;
      rec = null;
      if (this.dead) return;
      if (this.started) { this.h.onGone && this.h.onGone(c.peer, left); } else this.pushLobby();
    };
    c.on('close', gone);
    c.on('error', gone);
  }

  list() {
    const a = [this.nick];
    for (const r of this.clients.values()) a.push(r.nick);
    return a;
  }

  pushLobby() {
    const list = this.list();
    this.h.onLobby && this.h.onLobby(list, this.code);
    this.broadcast({ t: 'lobby', list, code: this.code });
  }

  /** rejects with type 'peer-unavailable' (no such room), 'signal' (no signalling server) or 'ice' (found, but no direct route) */
  async join(code, nick, sk, tr, ms = 12000) {
    if (!CODE_RE.test(code)) throw { type: 'peer-unavailable' };
    const Peer = await this._lib();
    this.role = 'client';
    this.nick = cleanName(nick);
    this.code = code;
    await this._open(Peer, null, ms);
    await new Promise((res, rej) => {
      let done = false;
      const c = this.peer.connect(PREFIX + code, { reliable: true });
      this.conn = c;
      const to = setTimeout(() => { if (done) return; done = true; rej({ type: 'ice' }); }, ms);
      const fail = (e) => { if (done) return; done = true; clearTimeout(to); rej(e); };
      this.peer.on('error', (e) => fail(e && e.type === 'peer-unavailable' ? e : { type: 'ice' }));
      const w = { w0: performance.now(), cnt: 0, over: 0 };
      c.on('open', () => {
        if (done) return; done = true; clearTimeout(to);
        c.send({ t: 'hello', nick: this.nick, v: VERSION, sk, tr, rk: RK });
        res();
        // the host answers a hello at once (lobby / start / full / ver); stay silent for too long = dead host
        this._hs = setTimeout(() => { if (!this.started && !this.gotLobby && !this.dead) this.h.onClosed && this.h.onClosed('lost'); }, ms);
      });
      c.on('data', (d) => {
        if (this.dead || !d || typeof d !== 'object') return;
        if (!budget(w, HOST_RATE)) return;
        if (!vClientMsg(d, this)) { if (++this.bad > BAD_MAX) { this.bad = 0; this.h.onClosed && this.h.onClosed('closed'); } return; }
        if (d.t === 'lobby') { this.gotLobby = true; this.h.onLobby && this.h.onLobby(d.list, this.code); return; }
        if (d.t === 'full' || d.t === 'ver') { this.h.onClosed && this.h.onClosed(d.t); return; }
        if (d.t === 'closed') { this.h.onClosed && this.h.onClosed('closed'); return; }
        if (d.t === 'start') { this.started = true; clearTimeout(this._hs); this.h.onStart && this.h.onStart(d); return; }
        this.h.onData && this.h.onData(null, d);
      });
      const lost = () => { if (!done) fail({ type: 'ice' }); else if (!this.dead) this.h.onClosed && this.h.onClosed('lost'); };
      c.on('close', lost);
      c.on('error', lost);
    });
  }

  /** host -> one client */
  sendTo(id, msg) { const r = this.clients.get(id); if (r && r.conn.open) { try { r.conn.send(msg); } catch { /* ignore */ } } }
  /** host -> all clients */
  broadcast(msg) { for (const r of this.clients.values()) { if (r.conn.open) { try { r.conn.send(msg); } catch { /* ignore */ } } } }
  /** client -> host */
  send(msg) { if (this.conn && this.conn.open) { try { this.conn.send(msg); } catch { /* ignore */ } } }
  kick(id) { const r = this.clients.get(id); if (r) { try { r.conn.close(); } catch { /* ignore */ } } }

  /** quiet: a link given up to reconnect; the other side is not told this was on purpose */
  close(quiet) {
    if (this.dead) return;
    this.dead = true;
    clearTimeout(this._hs);
    if (this._bye) globalThis.removeEventListener('pagehide', this._bye);
    if (!quiet) { if (this.role === 'host') this.broadcast({ t: 'closed' }); else this.send({ t: 'bye' }); }
    const p = this.peer;
    setTimeout(() => { try { p && p.destroy(); } catch { /* ignore */ } }, 250);
  }
}
