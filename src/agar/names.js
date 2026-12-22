// KARTOPU ARENA - bot names: original snowman-style nicknames (never imitation user names; the HUD marks bots with a robot icon). Pure, no dependencies.
const A = ['Buz', 'Ayaz', 'Tipi', 'Pofu', 'Minik', 'Koca', 'Karlı', 'Poyraz', 'Kışlık', 'Lapa', 'Çığ', 'Şaşkın', 'Havuç', 'Atkılı', 'Bereli', 'Tombul'];
const B = ['Burun', 'Baba', 'Teyze', 'Usta', 'Bey', 'Dede', 'Kafa', 'Göz', 'Efe', 'Nine', 'Çavuş', 'Göbek', 'Yanak', 'Can', 'Toparlak', 'Düğme'];
/** the three APEX bots (agar.js): fixed names, colours and a crown of their own */
export const RIVALS = { 17: { name: 'Buz Kral', col: 0x5b7cff, k: 1 }, 36: { name: 'Tipi Hanım', col: 0xe060e0, k: 0.8 }, 37: { name: 'Ayaz Paşa', col: 0xffa52e, k: 0.62 } };

export function generateNames(count, avoid) {
  const used = new Set(Object.values(RIVALS).map((r) => r.name.toLowerCase()));
  if (avoid) for (const a of avoid) used.add(String(a).toLowerCase());
  const out = [];
  const pick = (a) => a[(Math.random() * a.length) | 0];
  let guard = 0;
  while (out.length < count && guard++ < count * 60) {
    const s = pick(A) + ' ' + pick(B), k = s.toLowerCase();
    if (s.length > 12 || used.has(k)) continue;
    used.add(k);
    out.push(s);
  }
  while (out.length < count) out.push('Kartopu ' + (100 + out.length));
  return out;
}

/** short, lowercase chat lines for bots (online rooms with people only) */
export const BOT_CHAT = ['gg', 'selam', 'naber', 'kacin buyuk geliyor', 'ne ara buyudun', 'ayyy yutuldum', 'kim yuttu beni', 'bu harita cok buyuk',
  'buzda kaydim ya', 'firtina geliyor dikkat', 'takim kuralim mi', 'iyi oyundu', 'bi dakka', 'yardim', 'hahaha', 'oha', 'nasil o kadar buyudun', 'ice girmeyin kayiyorsunuz',
  'hello', 'lol', 'nice one', 'gg wp', 'run', 'rip', 'ok', 'tamam', 'sakin ol', 'bol yem var burada', 'altin kar tanesi gordum'];
