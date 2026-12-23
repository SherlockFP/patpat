// DÜELLO: two players run the same seeded YETİ RUSH road at the same time, each on their own device; only where they are travels.
// Screens, matchmaking, the rival's ball and the result card. main.js loads this on the first tap and feeds it frame().
import './duel.css';
import * as THREE from 'three';
import { DuelLink } from './link.js';
import { DUEL_V, vWait, outcome } from './proto.js';
import { cleanName, nickKey, pairCode, vCall, nickTag, maskCode, CHARS } from '../agar/validate.js';
import { generateNames } from '../agar/names.js';
import { t } from '../i18n.js';
import { meta } from '../meta.js';

const NICK_KEY = 'patpat.agar.nick', OK_KEY = 'patpat.agar.netok'; // one nickname and one online notice for the whole game
const SEARCH_MS = 60000, FRIEND_MS = 90000, BEAT_MS = 1500, FRESH_MS = 4000, WATCH_MS = 8000, SILENT_MS = 10000, FIRST_MS = 30000;
const lsGet = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
const randomCode = () => { let s = ''; for (let i = 0; i < 5; i++) s += CHARS[(Math.random() * CHARS.length) | 0]; return s; };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const btn = (text, fn, cls = '') => { const b = el('button', 'du-btn ' + cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
const metres = (d) => Math.round(d) + ' m';
let leaving = null; // the last lobby's leave(): joining before it ran hands back that same, dying room

/** o: { scene, audio, runner(), warm(), race(run), exit() } */
export function openDuel(o) {
  let state = 'menu', nick = lsGet(NICK_KEY).slice(0, 12), friend = '';
  let lobby = null, lobbyP = null, link = null, attempt = 0, since = 0, nextTry = 0, lastBeat = 0, myCode = '', mode = '';
  let round = 0, run = null, rival = null, rivalName = '', deadAt = 0, againMe = false, againThem = 0, sendT = 0, wonAt = 0, startAt = 0, dead = false;
  const waiting = new Map(), bad = new Set(); // peer -> { code, ts }; codes that refused us

  const root = el('div', 'du-root');
  const hud = el('div', 'du-pill'); hud.hidden = true;
  const panel = el('div', 'du-panel'); panel.hidden = true;
  document.body.append(root, hud, panel);

  // ---- the rival's ball and name tag
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0.4, depthWrite: false }));
  const cv = el('canvas'); cv.width = 256; cv.height = 64;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
  tag.scale.set(2.6, 0.65, 1); tag.renderOrder = 10;
  ball.visible = tag.visible = false;
  o.scene.add(ball, tag);
  function paintTag(name) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 256, 64);
    c.font = '900 40px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 8; c.strokeStyle = '#17345c'; c.strokeText(name, 128, 34); c.fillStyle = '#ffd9b8'; c.fillText(name, 128, 34);
    tex.needsUpdate = true;
  }

  // ---- screens
  function screen(title, ...kids) {
    root.replaceChildren();
    const card = el('div', 'du-card');
    card.append(el('h2', '', title), ...kids.filter(Boolean));
    root.append(card);
    root.hidden = false;
  }
  const back = (label = 'GERİ') => btn(label, () => { if (state === 'menu') o.exit(); else showMenu(); }, 'ghost');

  function input(value, hint, set) {
    const i = el('input', 'du-inp');
    i.maxLength = 12; i.value = value; i.autocomplete = 'off'; i.placeholder = t(hint); i.setAttribute('aria-label', t(hint));
    i.addEventListener('input', () => set(i.value));
    return i;
  }

  function showMenu(note) {
    drop();
    state = 'menu'; mode = '';
    if (lsGet(OK_KEY) !== '1') {
      screen('DÜELLO', el('p', '', 'Çevrimiçi oyunda başka oyuncularla doğrudan bağlanırsın. Takma adını ve koşudaki yerini görürler; IP adresin de görünebilir.'),
        btn('ANLADIM', () => { lsSet(OK_KEY, '1'); showMenu(); }, 'go'), back());
      return;
    }
    if (!cleanName(nick, '')) { nick = generateNames(1, [])[0].slice(0, 12); lsSet(NICK_KEY, nick); }
    const err = el('p', 'du-note', note || ''), calls = el('div', 'du-calls');
    screen('DÜELLO', el('p', '', 'Aynı pist, aynı anda. Daha uzağa giden kazanır.'), calls,
      input(nick, 'Takma adın', (v) => { nick = v.slice(0, 12); lsSet(NICK_KEY, nick); }),
      btn('RAKİP ARA', () => start('search'), 'go'),
      input(friend, 'Arkadaşının takma adı', (v) => { friend = v.slice(0, 12); }),
      btn('BİRLİKTE KOŞ', () => {
        if (!nickKey(nick) || !nickKey(friend) || nickKey(friend) === nickKey(nick)) { err.textContent = 'Kendi adını ve arkadaşının adını yaz.'; return; }
        start('friend');
      }), err, back());
    getLobby();
  }

  function start(m) {
    if (!cleanName(nick, '')) return;
    o.audio?.init?.(); o.audio?.ui?.('confirm');
    o.warm().catch(() => {}); // the runner is in before the start signal comes
    drop();
    state = 'wait'; mode = m; since = performance.now(); nextTry = m === 'search' ? since + 2500 + Math.random() * 1000 : since; // (listen first; two who start together rarely decide together)
    bad.clear();
    const name = cleanName(friend, '');
    screen('DÜELLO', el('div', 'du-spin'), el('p', '', m === 'search' ? 'Rakip aranıyor…' : name + ' bekleniyor…'),
      m === 'friend' ? el('p', 'du-note', 'O da bu ekranda senin adını yazsın.') : null, back('VAZGEÇ'));
    getLobby();
  }

  function nobody() {
    const m = mode, name = cleanName(friend, '');
    drop();
    state = 'none'; mode = '';
    screen('Rakip bulunamadı', el('p', '', m === 'friend' ? name + ' gelmedi. İkiniz de adları doğru yazın.' : 'Şu an kimse yok. Biraz sonra yine dene ya da bir arkadaşını çağır.'),
      btn('TEKRAR DENE', () => start(m), 'go'), back());
  }

  // ---- discovery: waiting hosts and friend calls (Trystero)
  function getLobby() {
    lobbyP ||= import('trystero').then(async (m) => {
      await leaving;
      if (dead) return null;
      const room = (m.joinRoom || m.default.joinRoom)({ appId: 'patpat-duel' }, 'patpat-duel-lobby-v1');
      const act = room.makeAction('duel');
      act.onMessage = (d, meta) => {
        const w = vWait(d), peer = meta && meta.peerId;
        if (w) { if (w.v === DUEL_V && (waiting.has(peer) || waiting.size < 40)) waiting.set(peer, { code: w.code, ts: performance.now() }); return; }
        const c = vCall(d);
        if (c && c.v === DUEL_V && c.to === nickTag(nick) && state === 'menu') showCall(c.from);
      };
      room.onPeerLeave = (id) => waiting.delete(id);
      lobby = { room, act };
      return lobby;
    }).catch(() => { lobbyP = null; return null; }); // friends still meet without it (the code is shared); a search hosts and waits
    return lobbyP;
  }
  function showCall(from) {
    const box = root.querySelector('.du-calls');
    const now = performance.now();
    if (!box || box.dataset.from === from || now - (+box.dataset.t || 0) < 3000) return; // (a flood of calls cannot churn the screen)
    box.dataset.from = from; box.dataset.t = now;
    box.replaceChildren(el('b', '', from + ' seni düelloya çağırıyor'), btn('KATIL', () => { friend = from; start('friend'); }, 'go'));
    o.audio?.ui?.('open');
  }

  // ---- matchmaking
  function drop() {
    attempt++;
    link?.close(); link = null;
    myCode = ''; round = 0; run = null; deadAt = 0;
    ball.visible = tag.visible = false; hud.hidden = true; panel.hidden = true;
  }

  function newLink() {
    const my = ++attempt;
    link?.close();
    const l = new DuelLink(cleanName(nick), {
      onOpen: (name) => { if (my !== attempt) return; rivalName = name; paintTag(name); o.audio?.ui?.('confirm'); if (l.host) go(); },
      onMsg: (m) => { if (my === attempt) onMsg(m); },
      onClose: (reason) => {
        if (my !== attempt) return;
        if (reason === 'ver') return showMenu('Sürümler farklı: ikiniz de sayfayı yenileyin.');
        if (state === 'wait') { if (reason === 'full') bad.add(myCode); link = null; l.close(); nextTry = performance.now() + 500; return; }
        if (rival) rival.gone = true;
        link = null; l.close();
        if (state === 'done') paintResult();
      },
    });
    link = l;
    return l;
  }

  async function connect(code, host) {
    const l = newLink(), my = attempt;
    myCode = code; nextTry = Infinity;
    try {
      if (host) await l.listen(code); else await l.join(code);
    } catch (e) {
      if (my !== attempt || state !== 'wait') return;
      l.close(); link = null;
      // friends: the other one holds the code already -> join it
      if (host && mode === 'friend' && e?.type === 'unavailable-id') return connect(code, false);
      if (!host && mode === 'search') bad.add(code);
      nextTry = performance.now() + 2000;
    }
  }

  function tick() {
    const now = performance.now();
    if (state !== 'wait' || link?.open) return;
    if (now - since > (mode === 'search' ? SEARCH_MS : FRIEND_MS)) return nobody();
    for (const [k, w] of waiting) if (now - w.ts > FRESH_MS) waiting.delete(k);
    const open = [...waiting.values()].map((w) => w.code).filter((c) => !bad.has(c) && c !== myCode).sort();
    if (!link) {
      if (now < nextTry) return;
      if (mode === 'friend') connect(pairCode(nick, friend), true);
      else if (open.length) connect(open[0], false);
      else connect(randomCode(), true);
    } else if (mode === 'search' && link.host && !link.conn && open.length && open[0] < myCode) connect(open[0], false); // two waiting hosts: the later code gives way
    if (link?.host && link.peer && now - lastBeat > BEAT_MS && lobby) {
      lastBeat = now;
      try { lobby.act.send(mode === 'search' ? { t: 'wait', code: myCode, v: DUEL_V } : { to: nickTag(friend), from: nick, code: maskCode(myCode, friend, nick), v: DUEL_V }); } catch { /* ignore */ }
    }
  }
  const timer = setInterval(tick, 500);

  // ---- the race
  function go() {
    againMe = false; againThem = 0; // (a second 'again' cannot start a second race)
    const m = { t: 'go', r: round + 1, seed: (Math.random() * 1e9) | 0 }, my = attempt;
    link.send(m);
    setTimeout(() => { if (my === attempt) begin(m); }, 120); // (about the time the message takes, so both count down together)
  }

  function begin(m) {
    round = m.r; startAt = performance.now();
    run = { seed: m.seed };
    rival = { d: 0, u: 0, h: 0, v: 0, alive: true, gone: false, at: performance.now(), got: false, px: null };
    state = 'race'; deadAt = 0; againMe = false; wonAt = 0; sendT = 0;
    if (againThem < round) againThem = 0;
    root.hidden = true; root.replaceChildren(); panel.hidden = true;
    const started = run;
    o.race(run).then(() => { if (!dead && run === started && o.runner()?.duel !== started) o.exit(); }); // (the Rush chunk did not load: no dead screen)
  }

  function onMsg(m) {
    if (m.t === 'go') {
      if (!link.host && m.r > round && (state === 'wait' || (state === 'done' && againMe))) begin(m);
    } else if (m.t === 'again') {
      if (m.r === round) { againThem = round; if (link.host && againMe) go(); else if (state === 'done') paintResult(); }
    } else if (m.t === 'p' && m.r === round && rival) {
      const now = performance.now();
      // nobody runs faster than this since the start (not since the last message: a flood would add its margin every time)
      const d = Math.min(m.d, 60 + 120 * (now - startAt) / 1000);
      rival.px = { d: rival.got ? rival.d : d, u: rival.got ? rival.u : m.u, h: rival.got ? rival.h : m.h, at: rival.got ? rival.at : now };
      if (!rival.alive) return; // dead stays dead
      Object.assign(rival, { d, u: m.u, h: m.h, v: m.v, alive: m.a === 1, at: now, got: true });
    }
  }

  function quitAsk() {
    if (!panel.hidden && panel.dataset.kind === 'quit') { panel.hidden = true; panel.dataset.kind = ''; return; }
    panel.dataset.kind = 'quit';
    panel.replaceChildren(el('b', '', 'Düellodan çıkılsın mı?'), btn('ÇIK', () => o.exit(), 'ghost'), btn('KOŞMAYA DEVAM', () => { panel.hidden = true; panel.dataset.kind = ''; }, 'go'));
    panel.hidden = false;
  }

  let resultRows = null;
  function showResult() {
    state = 'done';
    hud.hidden = true; panel.hidden = true; panel.dataset.kind = '';
    const title = el('h2'), mine = el('b'), theirs = el('b'), note = el('p', 'du-note'), again = btn('TEKRAR', () => {
      if (!link?.open) return start('search');
      againMe = true;
      link.send({ t: 'again', r: round });
      if (link.host && againThem === round) go(); else paintResult();
    }, 'go');
    const row = (name, val) => { const r = el('div', 'du-row'); r.append(el('span', '', name), val); return r; };
    screen('', row('Sen', mine), row(rivalName, theirs), note, again, btn('MENÜ', () => o.exit(), 'ghost'));
    root.querySelector('h2').replaceWith(title);
    resultRows = { title, mine, theirs, note, again };
    paintResult();
  }
  function paintResult() {
    const R = resultRows, r = o.runner();
    if (!R || !rival || !R.title.isConnected) return;
    const mine = r?.deadS || 0, res = outcome(mine, rival), online = !!link?.open;
    const set = (e, v) => { if (e.textContent !== v) e.textContent = v; };
    // paid once a round, on a final result and only when both really raced (the card repaints while the rival runs)
    if (run && !run.paid && res !== 'running' && Math.min(mine, rival.d) >= 100) { run.paid = true; meta.track('duel_end', { win: res === 'win' }); }
    set(R.title, { win: 'KAZANDIN!', lose: 'KAYBETTİN', tie: 'BERABERE', running: 'RAKİP HÂLÂ KOŞUYOR', left: 'RAKİP AYRILDI' }[res]);
    set(R.mine, metres(mine));
    set(R.theirs, metres(rival.d));
    set(R.note, !online ? 'Rakip ayrıldı.' : againMe ? 'Rakip bekleniyor…' : againThem === round ? 'Rakip tekrar istiyor!' : '');
    set(R.again, online ? 'TEKRAR' : 'YENİ RAKİP');
    R.again.disabled = online && againMe;
  }

  function frame(dt) {
    if (!run || !rival) return;
    const r = o.runner();
    if (!r || r.duel !== run || !r.b) return;
    const now = performance.now(), b = r.b, alive = r.state === 'play', mine = alive ? b.s : r.deadS || b.s;
    if ((sendT += dt) >= 0.1) {
      sendT = 0;
      link?.send({ t: 'p', r: round, d: +mine.toFixed(1), u: +Math.max(-12, Math.min(12, b.u)).toFixed(2), h: +Math.max(-100, Math.min(100, b.h)).toFixed(2), v: +Math.max(0, Math.min(120, b.vs)).toFixed(1), a: alive ? 1 : 0 });
    }
    if (!rival.gone && rival.alive && now - rival.at > (rival.got ? SILENT_MS : FIRST_MS)) rival.gone = true;

    // where the rival is drawn: between the last two messages, a short guess past the newest one
    const p = rival.px;
    let d = rival.d, u = rival.u, h = rival.h;
    if (p && rival.alive) {
      const age = (now - rival.at) / 1000, k = Math.min(1, (now - rival.at) / Math.max(50, rival.at - p.at));
      d = p.d + (rival.d - p.d) * k + rival.v * Math.min(0.4, Math.max(0, age - 0.1));
      u = p.u + (rival.u - p.u) * k;
      h = p.h + (rival.h - p.h) * k;
    }
    const ds = d - b.s, show = rival.got && !rival.gone && ds > -6 && ds < 220 && d < r.track.genEnd;
    ball.visible = show;
    tag.visible = show && ds > -1; // (a tag behind the ball fills the near screen)
    if (show) {
      r.track.toWorld(d, u, h + b.r, ball.position);
      ball.scale.setScalar(b.r);
      ball.material.opacity = Math.abs(ds) < 2 && Math.abs(u - b.u) < 1.2 ? 0.2 : 0.45; // never hides my own ball
      tag.position.copy(ball.position); tag.position.y += b.r + 0.9;
    }

    const gap = Math.round(rival.d - mine);
    if (alive && !wonAt && !rival.alive && b.s > rival.d + 1) wonAt = now;
    const text = alive && wonAt && now - wonAt < 3000 ? 'GEÇTİN! Kazandın, koşmaya devam et.' : rival.gone ? 'Rakip ayrıldı' : !rival.alive ? rivalName + ' 💥 ' + metres(rival.d) : rivalName + ' ' + (gap < 0 ? '−' : '+') + metres(Math.abs(gap));
    if (hud.textContent !== text) hud.textContent = text;
    if (state === 'done') { hud.hidden = true; return paintResult(); }
    hud.hidden = false;
    if (alive) return;
    if (!deadAt) {
      deadAt = now;
      panel.dataset.kind = 'watch';
      panel.replaceChildren(el('b', '', 'Rakip koşuyor…'), btn('SONUCU GÖR', () => showResult(), 'ghost'));
      panel.hidden = false;
    }
    const decided = !rival.alive || rival.gone || rival.d > mine;
    if (decided) panel.hidden = true;
    if (r.state === 'over' && now - deadAt > (decided ? 1500 : WATCH_MS)) showResult();
  }

  showMenu();
  return {
    frame,
    racing: () => state === 'race',
    askLeave: () => { if (panel.hidden || panel.dataset.kind !== 'quit') quitAsk(); },
    /** the phone's Back / Escape */
    back() { if (state === 'race') quitAsk(); else if (state === 'menu' || state === 'done') o.exit(); else showMenu(); },
    close() {
      if (dead) return;
      dead = true;
      clearInterval(timer);
      drop();
      root.remove(); hud.remove(); panel.remove();
      o.scene.remove(ball, tag);
      ball.geometry.dispose(); ball.material.dispose(); tag.material.dispose(); tex.dispose();
      const l = lobby;
      if (l) leaving = new Promise((res) => setTimeout(res, 200)).then(() => l.room.leave()).catch(() => { /* ignore */ });
    },
    expire: () => { since = -1e9; }, // (tests: the search has waited long enough)
    debug: () => ({ state, round, mode, code: myCode, host: !!link?.host, online: !!link?.open, rivalName, rival: rival && { ...rival, px: undefined }, seed: run?.seed }),
  };
}
