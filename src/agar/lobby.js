// KARTOPU ARENA - serverless room discovery (presence). Everybody who opens the online menu joins one well-known Trystero
// room; hosts of PUBLIC rooms broadcast a tiny description every 2 s, browsers collect them and drop stale ones.
// Loaded lazily (dynamic import) - never touched by single player. The actual game still runs over PeerJS (net.js).
import { vPresence, vCall } from './validate.js';
export const LOBBY_ROOM = 'patpat-arena-lobby-v1';
const APP_ID = 'patpat-arena-presence';
const STALE_MS = 6000, BEAT_MS = 2000, MAX_ROOMS = 40, MAX_PER_PEER = 2; // caps: a flooding peer cannot grow the list without bound

let leaving = null; // the last room's leave(): joining before it ran hands back that same, dying room

export class Presence {
  /** onChange(): called whenever the room list / online count changes */
  constructor(onChange) {
    this.onChange = onChange || (() => {});
    this.heard = new Map(); // peer -> messages this second
    this.rooms = new Map(); // code -> { code, name, host, n, max, map, v, ts, peer }
    this.online = 1;
    this.ok = false;
    this.failed = false;
    this.hostFn = null;
    this.callFn = null; // () => [{ to, from, code, v }] while waiting for friends
    this.onCall = null;
    this.room = null;
    this.act = null;
    this.timer = 0;
    this.dead = false;
  }

  async start() {
    if (this.room || this.dead) return this.ok;
    try {
      const m = await import('trystero');
      await leaving;
      if (this.dead) return false;
      const joinRoom = m.joinRoom || (m.default && m.default.joinRoom);
      this.room = joinRoom({ appId: APP_ID }, LOBBY_ROOM);
      this.act = this.room.makeAction('rooms');
      this.act.onMessage = (d, meta) => this._onMsg(d, meta && meta.peerId);
      this.callAct = this.room.makeAction('call');
      this.callAct.onMessage = (d, meta) => { const r = vCall(d); if (r && this.onCall) this.onCall(r, meta && meta.peerId); };
      this.room.onPeerJoin = (id) => { this._count(); this._beat(id); };
      this.room.onPeerLeave = (id) => {
        for (const [k, r] of this.rooms) if (r.peer === id) this.rooms.delete(k);
        this.heard.delete(id);
        this._count();
      };
      this.ok = true;
      this.timer = setInterval(() => { this._beat(); this._sweep(); }, BEAT_MS);
      return true;
    } catch (e) {
      this.failed = true;
      this.ok = false;
      this.onChange();
      return false;
    }
  }

  _count() {
    let n = 1;
    try { n = Object.keys(this.room.getPeers()).length + 1; } catch { /* ignore */ }
    this.online = n;
    this.onChange();
  }

  _onMsg(d, peer) {
    const t = Date.now(), h = this.heard.get(peer);
    if (!h || t - h.t > 1000) this.heard.set(peer, { t, n: 1 }); else if (++h.n > 8) return; // (every message redraws the list: an honest host sends one in 2 s)
    const r = vPresence(d);
    if (!r) return;
    const old = this.rooms.get(r.code);
    if (old && old.peer !== peer) return; // first announcer owns a code: nobody else can overwrite or delete it
    if (r.gone) { if (old) { this.rooms.delete(r.code); this.onChange(); } return; }
    if (!old) {
      const per = new Map(); for (const x of this.rooms.values()) per.set(x.peer, (per.get(x.peer) || 0) + 1);
      const own = per.get(peer) || 0;
      if (own >= MAX_PER_PEER) return;
      if (this.rooms.size >= MAX_ROOMS) { // full: the peer holding the most entries gives one up, so a flood cannot shut real rooms out
        const [top, n] = [...per].sort((a, b) => b[1] - a[1])[0];
        if (n <= own + 1) return;
        for (const [k, x] of this.rooms) if (x.peer === top) { this.rooms.delete(k); break; }
      }
    }
    this.rooms.set(r.code, { code: r.code, name: r.name, host: r.host, n: r.n, max: r.max, map: r.map, v: r.v, ts: Date.now(), peer });
    this.onChange();
  }

  _sweep() {
    const now = Date.now();
    let ch = false;
    for (const [k, r] of this.rooms) if (now - r.ts > STALE_MS) { this.rooms.delete(k); ch = true; }
    if (ch) this.onChange();
  }

  _beat(target) {
    const calls = this.callAct && this.callFn && this.callFn();
    if (calls) for (const c of calls) { try { this.callAct.send(c, target ? { target } : undefined); } catch { /* ignore */ } }
    if (!this.act || !this.hostFn) return;
    const info = this.hostFn();
    if (!info) return;
    try { this.act.send(info, target ? { target } : undefined); } catch { /* ignore */ }
  }

  /** become a public host: fn() returns the room description (or null to stay quiet) */
  announce(fn) { this.hostFn = fn; this._beat(); }

  /** call players by nickname until fn() returns null */
  call(fn) { this.callFn = fn; this._beat(); }

  /** my public room is over: tell the others at once */
  retract(code) { this.hostFn = null; try { this.act && this.act.send({ code, gone: 1 }); } catch { /* ignore */ } }

  /** open rooms, fullest-non-full first */
  list(version) {
    const now = Date.now();
    const a = [];
    for (const r of this.rooms.values()) if (now - r.ts <= STALE_MS && (version == null || r.v === version)) a.push(r);
    a.sort((x, y) => (x.n >= x.max) - (y.n >= y.max) || y.n - x.n || y.ts - x.ts);
    return a;
  }

  stop() {
    if (this.dead) return;
    this.dead = true;
    clearInterval(this.timer);
    if (this.hostFn && this.act) { const i = this.hostFn(); if (i) { try { this.act.send({ code: i.code, gone: 1 }); } catch { /* ignore */ } } }
    this.hostFn = this.callFn = null;
    const r = this.room;
    if (r) leaving = new Promise((res) => setTimeout(res, 200)).then(() => r.leave()).catch(() => { /* ignore */ });
  }
}
