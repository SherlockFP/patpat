// English for package DRAMA: town chains, finales, boss fights, the near-miss line.
export const words = {
  '⭐ YILDIZA AZ KALDI!': '⭐ A STAR IS CLOSE!',
  '💡 Havai fişekçiyi yık: roketler evleri patlatır!': '💡 Smash the firework stall: rockets blow up houses!',
  '💡 Su deposunu yık: dalga sokağı süpürür!': '💡 Smash the water tank: a wave sweeps the street!',
  '💡 Oyuncakçıyı yık: sana bir güç verir!': '💡 Smash the toy shop: it gives you a power!',
  '💡 Trafoyu yık: elektrik evden eve atlar!': '💡 Smash the power house: the spark jumps house to house!',
  '💡 Değirmeni yık: kanatlar bir sırayı biçer!': '💡 Smash the windmill: its sails mow down a row!',
  '🎡 DEV DOLAP KAÇTI! Yakala!': '🎡 THE BIG WHEEL IS LOOSE! Catch it!',
  '⛵ KALYON KAYIYOR!': '⛵ THE GALLEON IS SLIDING!',
  '🚀 ROKETLE HAVAYA!': '🚀 UP ON A ROCKET!',
  '💥 KASABA ÇÖKÜYOR!': '💥 THE TOWN IS COMING DOWN!',
  '🎡 DOLABI YUTTUN! +%8': '🎡 YOU ATE THE WHEEL! +8%',
  '👹 PATRON KAVGASI!': '👹 BOSS FIGHT!',
  '🔥 ROBOT AŞIRI ISINDI!': '🔥 THE ROBOT OVERHEATED!',
  '🛡 KALKAN! ↑ Kaydır: KAR DARBESİ kırar': '🛡 SHIELD! Swipe ↑: SNOW PULSE breaks it',
  '💥 GOLEMİN KALKANI ÇATLADI!': '💥 THE GOLEM SHIELD CRACKED!',
  '✨ KUSURSUZ KAVGA!': '✨ FLAWLESS FIGHT!',
};
const boss = { 'DEV YETİ': 'GIANT YETI', 'DEV ROBOT': 'GIANT ROBOT', 'BUZ GOLEMİ': 'ICE GOLEM', 'YETİ KRALI': 'YETI KING', 'KIŞ KRALI': 'WINTER KING' };
export const patterns = [
  [/^(👹 |✓ |⛔ )?PATRON: ([\d.,]+) m — sen: ([\d.,]+) m$/, (m, i, a, b) => (i || '') + 'BOSS: ' + a + ' m — you: ' + b + ' m'],
  [/^💫 (.+) SERSEMLEDİ!$/, (m, a) => '💫 ' + (boss[a] || a) + ' IS DIZZY!'],
  [/^▲ ✨ GANİMET (\d+)m( ▶)?$/, '▲ ✨ LOOT $1m$2'],
  [/^◀ ✨ GANİMET (\d+)m( ▶)?$/, '◀ ✨ LOOT $1m$2'],
  [/^🎯 %(\d+) daha yıkarsan \+1 yıldız$/, '🎯 Smash $1% more for +1 star'],
  [/^🎯 Rekora %(\d+) kaldı$/, '🎯 $1% short of your best'],
  [/^🎯 Rekora ([\d.,]+) (ton|bin ton) kaldı$/, (m, a, u) => '🎯 ' + a + (u === 'ton' ? ' t' : 'k t') + ' short of your best'],
  [/^🎯 ([\d.,]+) m daha büyük olsan \+1 yıldız$/, '🎯 $1 m bigger for +1 star'],
  [/^🎯 PATRON için ([\d.,]+) m eksikti$/, '🎯 $1 m short of the boss'],
  [/^🎯 Finişe (\d+) m kalmıştı$/, '🎯 $1 m from the finish'],
];
