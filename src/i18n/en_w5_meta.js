export const words = {
  // rewards, village, crowns
  'Selam': 'Wave', 'Çift Halka': 'Double Ring', 'Kar Tanesi İzi': 'Snowflake Trail', 'Konfeti Patlaması': 'Confetti Stomp', 'Konfeti Çöküşü': 'Confetti Collapse',
  'Mavi Alev': 'Blue Flame', 'Şimşek Zinciri': 'Chain Lightning', 'Buz Yeti': 'Ice Yeti', 'Roket': 'Rocket', 'Yıldız Uçuşu': 'Star Flight', 'Altın Yağmuru': 'Gold Rain',
  'Zafer Zıplaması': 'Victory Hop', 'Elmas Tozu': 'Diamond Dust', 'Kristal': 'Crystals', 'Taç': 'Crown', 'Ay Tozu': 'Moon Dust', 'Henüz yok': 'Nothing yet',
  // first results, weekly list
  'MESAFE REKORU': 'BEST DISTANCE', 'Bilgisayar rakipleri': 'Computer rivals', 'ÖDÜL:': 'REWARD:',
  // crystal shelf and crown balls
  'KRİSTAL RAFI': 'CRYSTAL SHELF', 'Buz Çiçeği': 'Frost Blossom', 'Kehribar': 'Amber', 'Kutup Gecesi': 'Polar Night', 'Kristal Yumak': 'Crystal Burr',
  'Kâbus Tacı': 'Nightmare Crown', 'Perde Ustası': 'Act Master', 'Kutup Işığı İzi': 'Aurora Ribbon', 'Safir İzi': 'Sapphire Trail',
  '👑 Taç ödülü': '👑 Crown reward', '40 KABUS tacı': '40 NIGHTMARE crowns', '10 perde tacı': '10 act crowns',
};
export const patterns = [
  [/^Altın Halka (\d+) · \+(\d+) 💎$/, 'Gold Ring $1 · +$2 💎'],
  [/^Vergi \+(\d+) ❄️\/gün$/, 'Tax +$1 ❄️/day'],
  [/^ÇIĞ başlangıç boyu \+%(\d+)$/, 'Avalanche start size +$1%'],
  [/^Günde 1 bedava kızak \(en çok (\d+)\)$/, '1 free sled a day (max $1)'],
  [/^ÇIĞ erime -%(\d+)$/, 'Avalanche melt -$1%'],
  [/^ÇIĞ mıknatıs \+([\d,]+) m$/, 'Avalanche magnet +$1 m'],
  [/^Koşu sonu kar tanesi \+%(\d+)$/, 'End-of-run snowflakes +$1%'],
  [/^Sandık şansı \+%(\d+)$/, 'Chest luck +$1%'],
  [/^XP \+%(\d+)$/, 'XP +$1%'],
];
