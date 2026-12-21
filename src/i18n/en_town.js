// English for the KASABA themes and the boss village (cigplan.js TOWN_THEMES, world.js placeBossVillage), the late size ladder
// (config.js LADDER / tierNames / LABEL giants), the ÇIĞ SONSUZ bands (cigplan ENDLESS_BANDS) and KABUS (cigplan kabusPlan).
export const words = {
  'Dağ Köyü': 'Mountain Village', 'Kayak Merkezi': 'Ski Resort', 'Buz Limanı': 'Ice Harbour', 'Kale Kasabası': 'Castle Town',
  'Şehir Merkezi': 'Downtown', 'Uzay Kolonisi': 'Space Colony', 'Megakent': 'Megacity', 'PATRON köyü': 'BOSS village', '🏚️ PATRON köyü': '🏚️ BOSS village',
  // ---- the size ladder past the town
  'YOLCU GEMİSİ': 'CRUISE SHIP', 'BUZDAĞI': 'ICEBERG', 'BARAJ': 'DAM', 'DAĞ': 'MOUNTAIN', 'BULUT ADASI': 'CLOUD ISLAND', 'ADA': 'ISLAND',
  'KITA YUTUCU': 'CONTINENT EATER', 'GÖK YUTUCU': 'SKY EATER', 'GALAKSİ': 'GALAXY',
  // ---- endless bands
  'Şafak Köyü': 'Dawn Village', 'Kanyon': 'Canyon', 'Gece Şehri': 'Night City', 'Yanardağ Külü': 'Volcanic Ash', 'Sakura': 'Sakura', 'Neon': 'Neon', 'Uzay': 'Space',
  // ---- KABUS
  'KABUS TACI: 3 yıldız, hiç vurulmadan': 'NIGHTMARE CROWN: 3 stars without a single hit', '👑 KABUS TACI!': '👑 NIGHTMARE CROWN!', 'KABUS': 'NIGHTMARE',
};
export const patterns = [
  [/^KABUS (\d+)$/, 'NIGHTMARE $1'],
  [/^🏔️ BÖLGE (\d+) · (.+)$/, '🏔️ ZONE $1 · $2'],
  [/^(FİNAL|BİTİŞ) · (.+)$/, (m, a, b) => (a === 'FİNAL' ? 'FINAL' : 'FINISH') + ' · ' + b],   // (the level HUD joins the stage word and the target: main.js updateLevelHud)
];
