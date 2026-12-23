// The DÜELLO connection: two players over PeerJS, its own id prefix, no game server. Loaded only with the duel screen.
import { vMsg, DUEL_V, RATE } from './proto.js';

const PREFIX = 'patpat-duel-';

export class DuelLink {
  /** h: { onOpen(rivalNick), onMsg(m), onClose(reason: 'closed' | 'full' | 'ver') } */
  constructor(nick, h) { this.nick = nick; this.h = h; this.peer = null; this.conn = null; this.open = false; this.dead = false; this.host = false; }

  async _peer(id) {
    const m = await import('peerjs');
    const Peer = m.Peer || m.default.Peer || m.default;
    if (this.dead) throw new Error('cancelled');
    return new Promise((res, rej) => {
      const p = id ? new Peer(id) : new Peer();
      const fail = (e) => { clearTimeout(to); try { p.destroy(); } catch { /* ignore */ } rej(e); };
      const to = setTimeout(() => fail({ type: 'timeout' }), 12000);
      p.on('error', fail);
      p.on('open', () => { if (this.dead) return fail({ type: 'cancelled' }); clearTimeout(to); p.off('error', fail); p.on('error', (e) => this._error && this._error(e)); this.peer = p; res(p); });
    });
  }

  /** rejects with type 'unavailable-id' when somebody already holds the code */
  async listen(code) {
    this.host = true;
    const p = await this._peer(PREFIX + code);
    p.on('connection', (c) => {
      if (this.dead) return;
      if (this.conn) { c.on('open', () => { try { c.send({ t: 'full' }); } catch { /* ignore */ } setTimeout(() => c.close(), 300); }); return; }
      this.conn = c;
      this._wire(c);
      // a connection that never says hello must not keep the seat
      setTimeout(() => { if (!this.open && this.conn === c) { this.conn = null; c.close(); } }, 8000);
    });
  }

  async join(code) {
    const p = await this._peer();
    const c = p.connect(PREFIX + code, { reliable: true, serialization: 'binary' });
    this.conn = c;
    await new Promise((res, rej) => {
      const to = setTimeout(() => rej({ type: 'timeout' }), 10000);
      this._error = (e) => { clearTimeout(to); rej(e); };
      c.on('open', () => { clearTimeout(to); this._error = null; res(); });
    });
    this._wire(c);
    this.send({ t: 'hi', v: DUEL_V, nick: this.nick });
    setTimeout(() => { if (!this.open) this._lost(c, 'closed'); }, 8000);
  }

  _wire(c) {
    let w0 = 0, n = 0, bad = 0;
    c.on('data', (d) => {
      if (this.dead || this.conn !== c) return;
      const now = performance.now();
      if (now - w0 > 1000) { w0 = now; n = 0; }
      if (++n > RATE) { if (n > RATE * 20) this._lost(c, 'closed'); return; } // (a stall delivers its backlog at once: dropped, not held against an honest peer)
      const m = vMsg(d);
      if (!m) { if (++bad > 60) this._lost(c, 'closed'); return; }
      if (m.t === 'full' || m.t === 'ver') return this._lost(c, m.t);
      if (m.t === 'bye') return this._lost(c, 'closed');
      if (m.t === 'hi') {
        if (this.open) return;
        if (m.v !== DUEL_V) { this.send({ t: 'ver' }); setTimeout(() => this._lost(c, 'ver'), 300); return; }
        this.open = true;
        if (this.host) this.send({ t: 'hi', v: DUEL_V, nick: this.nick });
        this.h.onOpen(m.nick);
      } else if (this.open) this.h.onMsg(m);
    });
    c.on('close', () => this._lost(c, 'closed'));
    c.on('error', () => this._lost(c, 'closed'));
  }

  _lost(c, reason) {
    if (this.dead || this.conn !== c) return;
    this.conn = null;
    const was = this.open;
    this.open = false;
    try { c.close(); } catch { /* ignore */ }
    if (was || !this.host) this.h.onClose(reason); // a host keeps waiting when a stranger's handshake fails
  }

  send(m) { if (this.conn && this.conn.open) { try { this.conn.send(m); } catch { /* ignore */ } } }

  close() {
    if (this.dead) return;
    this.send({ t: 'bye' });
    this.dead = true;
    const p = this.peer;
    setTimeout(() => { try { p && p.destroy(); } catch { /* ignore */ } }, 250);
  }
}
