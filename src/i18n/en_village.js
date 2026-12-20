// English dictionary for YETİ KÖYÜ (village.js / the village sheet), the BUGÜN card, SEVİYE YOLU, the save transfer and the wave-2 goal chips.
export const words = {
  'KÖY': 'VILLAGE', 'Köy': 'Village', 'Yeti Köyü': 'Yeti Village', 'YETİ KÖYÜ': 'YETI VILLAGE', 'Bugün': 'Today',
  'Köy Konağı': 'Village Hall', 'Fırın': 'Bakery', 'Kızak Atölyesi': 'Sled Workshop', 'Sıcak Çikolata': 'Hot Chocolate', 'Kayak Dükkanı': 'Ski Shop',
  'Buz Hamamı': 'Ice Bath', 'Postane': 'Post Office', 'Gözlemevi': 'Observatory',
  'BİNALAR': 'BUILDINGS', 'KUPA MEYDANI': 'TROPHY PLAZA', 'YARIN YİNE TOPLA': 'COLLECT AGAIN TOMORROW', 'EN ÜST SEVİYE': 'MAX LEVEL',
  'Kar tanesi yetmiyor': 'Not enough snowflakes', 'YERLEŞEN AİLE': 'SETTLER FAMILY', 'Günlük vergi': 'Daily tax', 'Dünya': 'World',
  'Bütün aileler taşındı: evleri seviyenle büyür.': 'Every family has moved in: their houses grow with your level.',
  'Sv': 'Lv', 'Seviye yolu': 'Level road', 'SEVİYE YOLU': 'LEVEL ROAD', 'Tüm yol tamam!': 'The whole road is done!', 'ÖDÜLLERİ AL': 'CLAIM REWARDS',
  'Her koşu XP verir. Her 5 seviyede 💎, her 15 seviyede yeni bir köy arsası.': 'Every run gives XP. Every 5 levels a 💎, every 15 levels a new village plot.',
  'KABUS tacı': 'NIGHTMARE crown', 'Perde tacı': 'Act crown', 'Sıradaki hedef': 'Next goal',
  'ŞANS · KÖY': 'LUCK · VILLAGE', 'Bugün toplandı · yarın yine gel': 'Collected today · come back tomorrow',
  'Her mod sezonu doldurur: Rush eşarpları, ÇIĞ ve MACERA yıldızları, ARENA sıralaması. Sezon bitince yeni tema gelir.':
    'Every mode fills the season: Rush scarves, AVALANCHE and ADVENTURE stars, ARENA places. A new theme comes when it ends.',
  '🏆 KUPA KÖYÜNDE!': '🏆 TROPHY IN YOUR VILLAGE!',
  // save transfer (Settings)
  'KAYIT': 'SAVE', 'KAYDI AKTAR': 'EXPORT SAVE', 'KAYDI YÜKLE': 'IMPORT SAVE', 'YAPIŞTIR': 'PASTE', 'Kayıt kodu': 'Save code',
  'Kayıt kodu kopyalandı': 'Save code copied', 'Kodu seç ve kopyala': 'Select the code and copy it', 'Yeni telefonda AYARLAR > KAYDI YÜKLE': 'On the new phone: SETTINGS > IMPORT SAVE',
  'Kayıt kodunu buraya yapıştır': 'Paste the save code here', 'Bu telefondaki ilerleme silinip koddaki kayıt yüklenecek. Emin misin?': 'The progress on this phone will be replaced by the save in the code. Are you sure?',
  'YÜKLE': 'LOAD', 'VAZGEÇ': 'CANCEL', 'Kod geçersiz': 'Invalid code', 'Kod eksik ya da bozuk kopyalanmış': 'The code was copied incomplete or damaged',
  'Bu bir PATPAT kayıt kodu değil': 'This is not a PATPAT save code', 'Kod sadece sende kalır: hiçbir yere gönderilmez.': 'The code stays with you: it is never sent anywhere.',
};
// (en_menus.js puts these ahead of its own: its broad 'X: Y' catch-alls would swallow them)
export const patterns = [
  [/^Dünya (\d+)$/, 'World $1'], [/^%(\d+)$/, '$1%'],
  [/^BUGÜN (\d+)\/(\d+)$/, 'TODAY $1/$2'], [/^AL (\d+)$/, 'CLAIM $1'],
  [/^SEVİYE (\d+) → (\d+)$/, 'LEVEL $1 → $2'], [/^SEVİYE (\d+) · ([\d.,]+)\/([\d.,]+) XP$/, 'LEVEL $1 · $2/$3 XP'],
  [/^Sıradaki büyük ödül: SEVİYE (\d+) · (.+)$/, 'Next big reward: LEVEL $1 · $2'],
  [/^Seviye atladıkça yeni aileler taşınır\. Sıradaki: SEVİYE (\d+)$/, 'New families move in as you level up. Next: LEVEL $1'],
  [/^YERLEŞENLER (\d+)\/(\d+)$/, 'SETTLERS $1/$2'], [/^TOPLA \+([\d.,]+) ❄️$/, 'COLLECT +$1 ❄️'], [/^Köy vergisi: \+([\d.,]+) ❄️$/, 'Village tax: +$1 ❄️'],
  [/^\+4 ❄️\/gün · yeni görünüm$/, '+4 ❄️/day · new look'], [/^\+4 ❄️\/gün · daha büyük$/, '+4 ❄️/day · bigger'],
  [/^🔒 Açılış: SEVİYE (\d+)$/, '🔒 Opens at LEVEL $1'], [/^Taşındı: SEVİYE (\d+)$/, 'Moved in at LEVEL $1'], [/^Taşınacak: SEVİYE (\d+)$/, 'Moves in at LEVEL $1'],
  [/^DAĞ (\d+) KUPASI$/, 'MOUNTAIN $1 TROPHY'], [/^En iyi yıkım: %(\d+)$/, 'Best destruction: $1%'], [/^DAĞ (\d+) fethedilince kupası meydana gelir$/, 'Conquer MOUNTAIN $1 and its trophy comes to the plaza'],
  [/^SEZON: (.+)$/, (m, n) => 'SEASON: ' + ({ 'KIŞ': 'WINTER', 'BAHAR': 'SPRING', 'ÇÖL': 'DESERT', 'NEON': 'NEON' }[n] || n)], [/^🧣 \+(\d+) SEZON$/, '🧣 +$1 SEASON'],
];
