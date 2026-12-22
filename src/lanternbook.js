// lanternbook.js — FENER DEFTERİ, the chapter cards and the feast's captions (lazy: menus.js imports it on first need). The DOM helpers come
// from menus.js as ctx = { el, add, button, sfx, host, openPanel, closePanel, confetti }.
import { SOURCES, CHAPTERS, TOTAL, FEAST_AT, PRIZE_GEMS, lanterns, nextIn, fenerState, setFener } from './lantern.js';

const PAGES = {
  5: 'Büyük Tipi bir gecede geldi. Sabah köyde tek bir fener yanıyordu: seninki. Ben de defter tutmaya karar verdim. — Fırıncı',
  15: 'Kasabalarda buzu kırınca insanlar uyanıyor. Biri kapıma bir fener bıraktı. Fırını yeniden yaktım.',
  30: 'Sokak yeniden kalabalık. Yeni komşular kapıyı çalmadan önce ayaklarındaki karı silkiyor. İyi insanlar.',
  45: 'Postacı yolu açtı. Köprüden mektuplar geliyor: her biri aynı soruyu soruyor, “Şenlik ne zaman?” — Postacı yine geçti. Zarfların birinde kocaman, tüylü bir parmak izi vardı.',
  60: 'Meğer Yeti seni avlamıyormuş. Elinde bir davetiye var; sen çok hızlı olduğun için bir türlü veremiyormuş.',
  75: 'Meydana sahne kuruyoruz. Çocuklar ip geriyor, nine salep karıştırıyor. — Yeti provaya geldi, üç sandalye kırdı. Özür diledi.',
  90: 'Kış Şenliği! Ateşi sen yaktın. Bu sayfayı herkes imzaladı; Yeti kocaman bir X çizdi.',
  100: 'Bütün fenerler yanıyor. Uzaktaki kasabaların her biri gökyüzüne bir fener bıraktı. Defter doldu; kış hâlâ güzel.',
};
export const WISHES = ['Bol kar', 'Sıcak soba', 'Uzun koşular', 'İyi komşular', 'Yumuşak iniş', 'Yeti’ye yeni eldiven'];

const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('tr-TR');
const giftText = (c, got) => (got ? (c.gift[0] === 'trail' ? '✨ Yeni iz: Altın Toz' : '⛄ Yeni kartopu dolapta!') : `🏮 Fener ışığı ödülü: +${PRIZE_GEMS} 💎`);

/** One card for every chapter just reached (an old save gets all of them here, once). claimed = claimChapters() result. */
export function chapterCard(ctx, claimed, { summary, n }, done) {
  const { el, add, button, sfx, host, confetti } = ctx;
  const m = el('div', 'fm-modal fm-chmodal'), card = el('div', 'fm-mcard fm-chcard');
  const last = claimed[claimed.length - 1]?.chapter;
  add(card, el('div', 'big', '🏮'), el('div', 'mt', summary ? 'KÖYÜN SENİ BEKLİYORDU' : last.name), el('div', 'ch-n', `${n}/${TOTAL} FENER`));
  if (summary) card.appendChild(el('div', 'mm', 'Bugüne kadar yaptıkların köyün fenerlerini yaktı.'));
  if (last) card.appendChild(el('div', 'ch-page', PAGES[last.at]));
  const gifts = el('div', 'ch-gifts');
  for (const x of claimed) gifts.appendChild(add(el('div'), claimed.length > 1 ? el('b', '', x.chapter.name) : null, el('span', '', giftText(x.chapter, x.got))));
  if (claimed.length) card.appendChild(gifts);
  card.appendChild(button('fm-btn green ch-ok', 'HARİKA!', () => { sfx('confirm'); m.remove(); done(); }));
  m.appendChild(card);
  host.appendChild(m);
  sfx('reward'); confetti(60);
  return m;
}

export function openBook(ctx, { f, go, feast, passport }, tab = 0) {
  const { el, add, button, sfx, openPanel, closePanel } = ctx;
  const p = openPanel({ id: 'fener', title: 'FENER DEFTERİ', pills: [], tabs: ['FENERLER', 'BÖLÜMLER'], onTab: (i) => draw(i) });
  const { n, lit } = lanterns(f.facts);
  p.setSub(`${n}/${TOTAL} FENER`);
  function draw(i) {
    p.list.textContent = '';
    if (i === 0) {
      for (const s of SOURCES) {
        const L = lit[s.id], got = L.filter(Boolean).length, nx = nextIn(f.facts, s.id, f.slots);
        const card = el('div', 'fm-fsrc'), grid = el('div', 'dots'), foot = el('div', 'ft');
        for (const on of L) grid.appendChild(el('i', on ? 'on' : ''));
        add(card, add(el('div', 'hd'), el('b', '', s.name), el('span', '', `${got}/${s.max}`)), grid, el('div', 'how', s.how));
        if (s.id === 'cig' && f.aurora) card.appendChild(el('div', 'how aur', `KUTUP IŞIĞI ${f.aurora}/40`));
        if (nx && f.open(nx.mode)) {
          const picked = fenerState()?.pick === s.id;
          add(foot, el('span', 'nx', `Sıradaki: ${nx.text}`),
            button(`fm-btn sm${picked ? ' glow' : ''}`, picked ? '📌' : 'HEDEFLE', () => { sfx('click'); setFener({ pick: picked ? null : s.id }); draw(0); }, 'Menüde bunu göster'),
            button('fm-btn sm green', 'GİT', () => { sfx('confirm'); closePanel(); go(nx); }));
          card.appendChild(foot);
        }
        p.list.appendChild(card);
      }
      return;
    }
    const s = fenerState();
    if (n >= FEAST_AT) p.list.appendChild(button('fm-btn big green', 'ŞENLİĞİ TEKRAR İZLE', () => { sfx('confirm'); closePanel(); feast(); }));
    if (s?.feast) wish(s);
    for (const c of CHAPTERS) {
      const open = n >= c.at, row = el('div', `fm-fch${open ? ' on' : ''}`);
      add(row, add(el('div', 'hd'), el('b', '', `${open ? '🏮' : '🔒'} ${c.name}`), el('span', '', open ? '✓' : `${n}/${c.at}`)), open ? el('div', 'pg', PAGES[c.at]) : null);
      p.list.appendChild(row);
    }
    p.list.appendChild(button('fm-btn sm', '🛂 Pasaport ve rozetler', () => { sfx('click'); passport(); }));
  }
  // after the feast: one wish lantern a day (missing a day costs nothing)
  function wish(s) {
    const today = new Date().toDateString(), box = el('div', 'fm-fch on wish');
    add(box, add(el('div', 'hd'), el('b', '', '🏮 DİLEK FENERİ'), el('span', '', `${s.wishN | 0}`)));
    if (s.wish === today) box.appendChild(el('div', 'pg', 'Bugünün dileği göklerde. Yarın yine gel.'));
    else {
      const row = el('div', 'wishes');
      for (const w of WISHES) row.appendChild(button('fm-btn sm', w, () => { sfx('reward'); const t = setFener({ wish: today, wishN: (fenerState()?.wishN | 0) + 1 }); ctx.confetti(30); box.replaceWith(el('div', 'fm-fch on', `🏮 ${t.wishN}. dilek feneri yükseldi!`)); }));
      box.appendChild(row);
    }
    p.list.appendChild(box);
  }
  draw(tab);
  return p;
}

/** The captions of the feast: one line at a time, a tap goes on, the last one lights the fire. end() is called once. */
export function feastCaptions(ctx, stats, end) {
  const { el, add, button, sfx, host, confetti } = ctx;
  const lines = ['Köy toplandı. Herkesin elinde bir fener.', stats.towns ? `${stats.towns} kasaba buzdan kurtuldu. Şerefe!` : 'Bütün kasabalar seni konuşuyor.',
    'Yeti nefes nefese yetişti. Elinde bir mektup: davetiye!', stats.score ? `En iyi koşun ${fmt(stats.score)} puan. Şerefe!` : 'Koşuların dillerde. Şerefe!',
    stats.mass ? `Arenada ${fmt(stats.mass)} kütleye ulaştın. Şerefe!` : 'En büyük kartopu da aramızda!', 'Ateşi yakmak senin işin.'];
  const ov = el('div', 'fm-feastov'), tx = el('div', 'ln'), btns = el('div', 'bt');
  let i = 0, timer = 0, over = false;
  const close = () => { if (over) return; over = true; clearTimeout(timer); ov.remove(); end(); };
  const show = () => {
    clearTimeout(timer);
    tx.textContent = lines[i];
    tx.style.animation = 'none'; void tx.offsetWidth; tx.style.animation = '';
    if (i < lines.length - 1) { timer = setTimeout(next, 5200); return; }
    btns.textContent = '';
    btns.appendChild(button('fm-btn big green', '🔥 ATEŞİ YAK', () => {
      sfx('reward'); confetti(120); btns.textContent = ''; tx.textContent = 'KIŞ ŞENLİĞİ BAŞLADI!'; i++; timer = setTimeout(close, 6000);
    }));
  };
  const next = () => { if (i < lines.length - 1) { i++; show(); } };
  ov.addEventListener('click', (e) => { e.stopPropagation(); if (i >= lines.length) close(); else next(); });
  add(ov, button('skip', 'Geç ▸▸', close), add(el('div', 'low'), tx, btns));
  host.appendChild(ov);
  show();
  return { el: ov, close };
}
