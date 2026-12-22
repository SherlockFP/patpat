// YUTTUKLARIM: what the snowball swallowed, the places it saw, the towns it flattened. Lazy (main.js imports it on demand).
// Data: meta.album() + the Rush postcards (meta.cardSeen) + the secret zones' localStorage key. Page rewards: meta.claimAlbum.
import * as THREE from 'three';
import { EAT_TYPES, WORLD_TOWN } from './meta.js';
import { history, weekKey, MEDALS } from './weekly.js';

const SLOPE = 'ÇIĞ yamaçlarında', TOWN = 'Kasaba sokaklarında', BIG = 'ÇIĞ topu kocaman olunca', HUGE = 'ÇIĞ’ın en büyük kademesinde';
// [name, one funny line, where] in EAT_TYPES order
const INFO = [
  ['Çakıl', 'İlk lokma hep en tatlısı.', SLOPE], ['Çalı', 'Lif açısından çok zengin.', SLOPE], ['Penguen', 'Gönüllü olarak bindiğini söylüyor.', SLOPE],
  ['Tavşan', 'Zıpladı ama yetmedi.', SLOPE], ['Hediye', 'Paketi açmadan yuttun.', SLOPE], ['Trafik Konisi', 'Uyarmıştı.', SLOPE],
  ['İnsan', 'Montu kalın, merak etme.', TOWN], ['Kayakçı', 'Slalomu yarıda kaldı.', SLOPE], ['Kardan Adam', 'Aile birleşimi.', SLOPE],
  ['Kızak', 'Artık o da yuvarlanıyor.', SLOPE], ['Bank', 'Oturacak vakit yok.', TOWN], ['Çit', 'Sınır tanımıyorsun.', TOWN],
  ['Fidan Çam', 'Yılbaşı erken geldi.', SLOPE], ['Kırmızı Araba', 'Park cezasından kurtuldu.', TOWN], ['Mavi Araba', 'Kasko bunu karşılamaz.', TOWN],
  ['Kar Motoru', 'Motor hâlâ çalışıyor.', SLOPE], ['Geyik', 'Boynuzları dışarıda kaldı.', SLOPE], ['Büfe', 'Simit sıcaktı.', TOWN],
  ['Çam', 'İğne yapraklı atıştırmalık.', SLOPE], ['Yavru Yeti', 'Bu işi büyüklerine anlatacak.', SLOPE], ['Kaya', 'Diş doktoruna görün.', SLOPE],
  ['Kulübe', 'Soba hâlâ yanıyor.', SLOPE], ['Otobüs', 'Son durak: karnın.', TOWN], ['Teleferik Direği', 'Yukarı çıkan kalmadı.', SLOPE],
  ['Kamyon', 'Yükü de cabası.', TOWN], ['Dev Çam', 'Bir orman böyle başlar.', SLOPE], ['Otel', 'Oda servisi iptal.', TOWN],
  ['Teleferik İstasyonu', 'Biletler yandı.', BIG], ['Su Kulesi', 'Bir günlük su ihtiyacın.', TOWN], ['Dev Kaya', 'Sindirmesi bahara kalır.', SLOPE],
  ['Ev', 'Ev sahibi de şaşkın.', TOWN], ['Uzun Ev', 'Merdivenler boşa gitti.', TOWN], ['Dükkân', 'Sezon sonu indirimi.', TOWN],
  ['Apartman', 'Aidatı artık sen topla.', TOWN], ['Saat Kulesi', 'Tam vaktinde.', TOWN], ['Ahır', 'İnekler izindeydi.', TOWN],
  ['Gökdelen', 'Asansör beklemedin.', BIG], ['Stadyum', 'Maç ertelendi.', BIG], ['Kale', 'Surlar kâğıttanmış.', BIG],
  ['Gemi', 'Kaptan en son indi.', BIG], ['Uçak', 'Rötar bu sefer senden.', BIG], ['Rüzgâr Türbini', 'İçin serinledi.', BIG],
  ['Radyo Kulesi', 'Yayınımıza ara veriyoruz.', TOWN], ['Dönme Dolap', 'Asıl dönen sensin.', TOWN], ['Roket Rampası', 'Geri sayım yarıda.', BIG],
  ['Yolcu Gemisi', 'Açık büfe dahil.', BIG], ['Buzdağı', 'Görünen kısmı da yedin.', BIG], ['Baraj', 'Su faturası kabardı.', BIG],
  ['Dağ Zirvesi', 'Tırmanmaya gerek kalmadı.', HUGE], ['Gezegen', 'Dünya dışı lezzet.', HUGE], ['Robot', 'Bip bop, yutuldum.', HUGE],
  ['Sandık', 'İçindekiler senin.', SLOPE], ['Altın Sandık', 'Pahalı bir zevk.', SLOPE], ['Polis Arabası', 'Tutuklayamadı.', TOWN],
  ['Taksi', 'Taksimetre hâlâ yazıyor.', TOWN], ['İtfaiye', 'Kar yangını söndürmez.', TOWN], ['Ambulans', 'Siren içeriden geliyor.', TOWN],
  ['Traktör', 'Tarla yarım kaldı.', TOWN], ['Sokak Lambası', 'İçin aydınlandı.', TOWN], ['Fıçı', 'Turşu çıktı.', TOWN],
];
// [id, icon, name, sky, ground]: a found place is a little postcard in its own colours
const PLACES = [
  ['snow', '🏔️', 'Karlı Zirve', '#6db7ff', '#eaf4ff'], ['forest', '🌲', 'Çam Ormanı', '#8fd3ff', '#3c9a5a'], ['greenhill', '🌼', 'Yeşil Tepe', '#9be0ff', '#7ccf4f'], ['kapadokya', '🎈', 'Kapadokya', '#ffb27a', '#d99a62'], ['town', '🏘️', 'Kasaba', '#ffd28a', '#e9eef8'],
  ['desert', '🏜️', 'Çöl Kanyonu', '#ffcf6e', '#d9843a'], ['icecave', '🧊', 'Buz Mağarası', '#3f7fe0', '#9fe6ff'], ['candy', '🍭', 'Şeker Diyarı', '#ffb3e0', '#ff7fbf'], ['sakura', '🌸', 'Sakura Vadisi', '#ffd6ea', '#f49ac2'], ['istanbul', '🌉', 'İstanbul Boğazı', '#ff9d6b', '#2f7dc8'],
  ['neon', '🌃', 'Neon Gece', '#2a1560', '#ff4fd8'], ['moon', '🌙', 'Ay Yüzeyi', '#0f1636', '#a9b4cc'], ['pirate', '🏴‍☠️', 'Korsan Koyu', '#6fd6e8', '#e8c98a'], ['volcano', '🌋', 'Volkan', '#7a2430', '#3b2230'], ['aurora', '🌌', 'Kuzey Işıkları', '#0f2f5c', '#3dd6a8'],
  ['bamboo', '🎋', 'Bambu Ormanı', '#c8f0b0', '#5fae4a'], ['glacier', '❄️', 'Buz Krallığı', '#8fc8ff', '#cfefff'], ['carnival', '🎡', 'Lunapark', '#ffc65c', '#e8503a'],
];
// ids of runner/secretzones.js ZONES (that chunk is not imported here)
const ZONES = [['gercekci', '📷', 'GERÇEKÇİ', '#a9c4d8', '#7d8a92'], ['cizgi', '🖍️', 'ÇİZGİ FİLM', '#ffe14a', '#ff8a3a'], ['murekkep', '✏️', 'ÇÖP ADAM', '#f3f0e6', '#3a3a44'], ['orman', '🍄', 'TUHAF ORMAN', '#7a4fc0', '#3f8a5a'], ['piksel', '👾', 'RETRO PİKSEL', '#3fb7ff', '#4fae3a'], ['neon', '🕹️', 'NEON SYNTHWAVE', '#3a1470', '#ff3fb0'], ['blok', '🧱', 'BLOK DÜNYA', '#8fd0ff', '#6fae3f']];
// each town is shown by its landmark from the same sprite sheet (no extra draw call)
const TOWN_PIC = { alpine: 'house_tall', ski: 'gondola_station', harbour: 'ship', castle: 'castle', downtown: 'skyscraper', metro: 'stadium', colony: 'rocket_pad' };
const TOWNS = { alpine: ['🏡', 'Dağ Köyü', 1], ski: ['🎿', 'Kayak Merkezi', 6], harbour: ['⚓', 'Buz Limanı', 11], castle: ['🏰', 'Kale Kasabası', 16], downtown: ['🏙️', 'Şehir Merkezi', 21], metro: ['🌆', 'Megakent', 31], colony: ['🚀', 'Uzay Kolonisi', 36] };

/** the three pages as plain data (no DOM): items {id, icon?, name, line, where, n, got} */
export function albumPages(meta) {
  const a = meta.album();
  let zones = [];
  try { const z = JSON.parse(localStorage.getItem('patpat.secretZones') || '[]'); if (Array.isArray(z)) zones = z; } catch { /* a broken key is an empty page */ }
  const things = EAT_TYPES.map((id, i) => ({ id, name: INFO[i][0], line: INFO[i][1], where: INFO[i][2], n: a.eat[id] || 0, got: !!a.eat[id] }));
  const places = PLACES.map(([id, icon, name, sky, ground]) => ({ id, icon, name, sky, ground, where: 'Yeti Rush’ta gez', got: meta.cardSeen(id) }))
    .concat(ZONES.map(([id, icon, name, sky, ground]) => ({ id, icon, name, sky, ground, where: 'Rush’taki gizli geçit', got: zones.includes(id), secret: true })));
  const towns = [...new Set(WORLD_TOWN)].map((id) => {
    const t = a.towns[id], [icon, name, mountain] = TOWNS[id];
    return { id, icon, name, pic: TOWN_PIC[id], got: !!t, n: t?.chain || 0, fin: !!t?.fin, where: `DAĞ ${mountain} kasabası` };
  });
  return [['ŞEYLER', things, 'cig'], ['YERLER', places, 'rush'], ['KASABALAR', towns, 'cig']].map(([title, items, mode], i) => {
    const have = items.filter((x) => x.got).length;
    return { page: i + 1, title, items, mode, have, total: items.length, frac: have / items.length };
  });
}

// one render of every prop into one sprite sheet, then the context is gone (shopview.js's renderer pattern)
const TILE = 128, COLS = 8;
function thumbs(lib, stats) {
  const rows = Math.ceil(EAT_TYPES.length / COLS);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); } catch { return null; }
  renderer.setPixelRatio(1);
  renderer.setSize(COLS * TILE, rows * TILE);
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  renderer.info.autoReset = false;
  renderer.setScissorTest(true);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa8c0e8, 2.2));
  const sun = new THREE.DirectionalLight(0xfff0d2, 1.6); sun.position.set(3, 5, 4); scene.add(sun);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const mesh = new THREE.Mesh(undefined, mat);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const box = new THREE.Box3(), c = new THREE.Vector3(), size = new THREE.Vector3(), dir = new THREE.Vector3(0.75, 0.55, 1).normalize();
  const has = new Set();
  EAT_TYPES.forEach((id, i) => {
    const src = lib?.[id]?.geometry;
    if (!src?.attributes?.color) return;
    const g = src.clone();   // (a clone: this renderer's GPU handles must not stick to the game's geometry)
    box.setFromBufferAttribute(g.attributes.position).getCenter(c);
    const r = box.getSize(size).length() / 2 || 1;
    cam.left = cam.bottom = -r * 0.92; cam.right = cam.top = r * 0.92; cam.far = r * 6;
    cam.position.copy(c).addScaledVector(dir, r * 3); cam.lookAt(c); cam.updateProjectionMatrix();
    mesh.geometry = g;
    const x = (i % COLS) * TILE, y = (rows - 1 - Math.floor(i / COLS)) * TILE;
    renderer.setViewport(x, y, TILE, TILE); renderer.setScissor(x, y, TILE, TILE);
    renderer.render(scene, cam);
    g.dispose();
    has.add(i);
  });
  const url = renderer.domElement.toDataURL();
  stats.calls = renderer.info.render.calls;
  mat.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  return { url, has, rows };
}

const CSS = `
.al-root{position:absolute;inset:0;z-index:80;display:flex;flex-direction:column;background:linear-gradient(#4f9dff,#ddf0ff 70%);color:#17345c;pointer-events:auto;text-shadow:none;padding:calc(var(--sat,0px) + 10px) 10px 0;box-sizing:border-box;font-weight:800}
.al-head{display:flex;align-items:center;justify-content:space-between;color:#fff;font-size:24px;font-weight:900;text-shadow:0 2px 0 #17345c}
.al-x{border:0;border-radius:14px;width:44px;height:44px;background:#fff;color:#17345c;font-size:20px;font-weight:900}
.al-tabs{display:flex;gap:6px;margin:8px 0}
.al-tabs button{flex:1;min-width:0;border:2px solid #17345c;border-radius:14px;padding:8px 2px;background:#f6faff;color:#17345c;font-family:inherit;font-size:13px;font-weight:900}
.al-tabs button.on{background:#17345c;color:#fff}
.al-prog{background:#f6faff;border-radius:16px;padding:8px 12px 10px;font-size:13px}
.al-bar{height:8px;border-radius:4px;background:#bfd6f5;margin:6px 0 8px;overflow:hidden}.al-bar i{display:block;height:100%;background:#12a594}
.al-stamps{display:flex;justify-content:space-between}
.al-stamp{width:23%;text-align:center;border:2px dashed #47648f;border-radius:12px;padding:3px 0;font-size:12px;color:#3d5880}
.al-stamp.got{border:2px solid #9a2a12;color:#9a2a12;background:#ffe9d9;transform:rotate(-4deg)}
.al-scroll{flex:1;overflow-y:auto;margin-top:8px;padding-bottom:calc(var(--sab,0px) + 16px);touch-action:pan-y;-webkit-overflow-scrolling:touch}
.al-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.al-card{background:#f6faff;border-radius:16px;padding:8px;text-align:center;box-shadow:0 3px 0 #8fb2e6;min-width:0}
.al-card.no{background:#dbe8fb;box-shadow:none;border:2px dashed #47648f}
.al-pic{width:96px;height:96px;margin:0 auto 4px;background-repeat:no-repeat;display:flex;align-items:center;justify-content:center;font-size:52px}
.al-pic.post{width:auto;border-radius:10px;border:4px solid #fff;box-shadow:0 2px 6px rgba(23,52,92,.35)}
.al-card.no .al-pic{filter:brightness(0);opacity:.28}
.al-name{font-size:14px;font-weight:900;line-height:1.2}
.al-n{display:inline-block;margin-top:3px;background:#17345c;color:#fff;border-radius:9px;padding:1px 8px;font-size:12px}
.al-line{font-size:12px;line-height:1.3;margin-top:3px;color:#2b4670}
.al-go{display:block;width:100%;margin:12px 0 0;border:0;border-radius:18px;padding:13px;background:#ffc84a;color:#17345c;font-family:inherit;font-size:18px;font-weight:900;box-shadow:0 4px 0 #a85a00}`;

const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

export function openAlbum({ root, meta, lib, onClose, onGo } = {}) {
  if (!root || !meta) return null;
  for (const p of albumPages(meta)) meta.claimAlbum(p.page, p.frac);
  const pages = albumPages(meta), paid = meta.album().paid;
  const stats = { calls: 0 };
  const sheet = thumbs(lib, stats);

  const el = h('div', 'al-root');
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Yuttuklarım');
  el.dataset.draws = stats.calls;
  el.appendChild(h('style', '', CSS));
  const head = h('div', 'al-head');
  head.appendChild(h('span', '', 'YUTTUKLARIM'));
  const x = h('button', 'al-x', '✕');
  x.setAttribute('type', 'button'); x.setAttribute('aria-label', 'Kapat');
  x.addEventListener('click', () => onClose?.());
  head.appendChild(x);
  const tabs = h('div', 'al-tabs');
  const prog = h('div', 'al-prog');
  const scroll = h('div', 'al-scroll');
  scroll.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });   // the game blocks document touchmove
  el.appendChild(head); el.appendChild(tabs); el.appendChild(prog); el.appendChild(scroll);

  function card(p, it, i) {
    const c = h('div', 'al-card' + (it.got ? '' : ' no'));
    const pic = h('div', 'al-pic');
    const at = p.page === 1 ? i : EAT_TYPES.indexOf(it.pic);
    if (it.sky && it.got) {
      pic.classList.add('post');
      pic.style.backgroundImage = `radial-gradient(ellipse 75% 46% at 50% 100%, ${it.ground} 98%, transparent), linear-gradient(${it.sky}, #ffffff)`;
    }
    if (sheet?.has.has(at)) {
      const col = at % COLS, row = Math.floor(at / COLS);
      pic.style.backgroundImage = `url(${sheet.url})`;
      pic.style.backgroundSize = `${COLS * 100}% ${sheet.rows * 100}%`;
      pic.style.backgroundPosition = `${(col / (COLS - 1)) * 100}% ${(row / (sheet.rows - 1)) * 100}%`;
    } else pic.textContent = it.icon || '❓';
    c.appendChild(pic);
    c.appendChild(h('div', 'al-name', it.secret && !it.got ? '???' : it.name));
    if (it.got && p.page === 1) { c.appendChild(h('div', 'al-n', '×' + it.n)); c.appendChild(h('div', 'al-line', it.line)); }
    else if (it.got && p.page === 3) {
      c.appendChild(h('div', 'al-n', it.n ? `En iyi zincir ${it.n}` : 'Gezildi'));
      c.appendChild(h('div', 'al-line', it.fin ? 'Büyük final görüldü ✓' : 'Büyük final seni bekliyor'));
    } else if (!it.got) c.appendChild(h('div', 'al-line', it.where));
    return c;
  }

  function show(p) {
    for (const b of tabs.children) b.classList.toggle('on', b.dataset.page === String(p.page));
    prog.textContent = '';
    prog.appendChild(h('div', '', `${p.have}/${p.total} bulundu`));
    const bar = h('div', 'al-bar'), fill = h('i');
    fill.style.width = `${Math.round(p.frac * 100)}%`;
    bar.appendChild(fill); prog.appendChild(bar);
    const stamps = h('div', 'al-stamps');
    for (const pct of [25, 50, 75, 100]) {
      const got = !!paid[`al${p.page}_${pct}`];
      stamps.appendChild(h('div', 'al-stamp' + (got ? ' got' : ''), got ? `%${pct} ✓` : `%${pct} 💎2`));
    }
    prog.appendChild(stamps);
    const grid = h('div', 'al-grid');
    p.items.forEach((it, i) => grid.appendChild(card(p, it, i)));
    scroll.textContent = '';
    scroll.appendChild(grid);
    if (onGo) {
      const go = h('button', 'al-go', 'BULMAYA GİT ▶');
      go.setAttribute('type', 'button');
      go.addEventListener('click', () => onGo(p.mode));
      scroll.appendChild(go);
    }
    scroll.scrollTop = 0;
  }
  for (const p of pages) {
    const b = h('button', '', p.title);
    b.setAttribute('type', 'button'); b.dataset.page = p.page;
    b.addEventListener('click', () => show(p));
    tabs.appendChild(b);
  }
  // HAFTALAR: the weekly towns this device played (weekly.js); no page rewards, the medals pay on the spot
  const wb = h('button', '', 'HAFTALAR');
  wb.setAttribute('type', 'button'); wb.dataset.page = 'w';
  wb.addEventListener('click', () => {
    for (const b of tabs.children) b.classList.toggle('on', b === wb);
    const rows = history(), now = weekKey();
    prog.textContent = '';
    prog.appendChild(h('div', '', rows.length ? `${rows.length} hafta · ${rows.reduce((n, w) => n + w.medal, 0)} madalya · sıralama yalnız senin` : 'Haftanın Kasabası ÇIĞ haritasında: DAĞ 3’ten sonra'));
    const grid = h('div', 'al-grid');
    for (const w of rows) {
      const c = h('div', 'al-card' + (w.medal ? '' : ' no'));
      const pic = h('div', 'al-pic', w.rule.icon);
      c.appendChild(pic);
      c.appendChild(h('div', 'al-name', w.title));
      c.appendChild(h('div', 'al-n', (w.key === now ? 'Bu hafta' : 'Hafta ' + w.week) + ' · %' + w.best));
      c.appendChild(h('div', 'al-line', w.rule.name));
      c.appendChild(h('div', 'al-line', w.medal ? MEDALS.slice(0, w.medal).map((m) => m.icon).join(' ') : 'Madalya yok'));
      grid.appendChild(c);
    }
    scroll.textContent = '';
    scroll.appendChild(grid);
    scroll.scrollTop = 0;
  });
  tabs.appendChild(wb);
  root.appendChild(el);
  show(pages[0]);
  return { close: () => el.remove() };
}
