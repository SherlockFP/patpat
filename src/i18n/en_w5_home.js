// English for HOME: the lobby village's speech, the welcome card, the one next goal, the village sheet and the ÇIĞ card.
export const words = {
  'Kasabayı dümdüz ettin! Bizimkine dokunma, olur mu?': 'You flattened the town! Not ours, though, OK?', 'O ne yıkımdı öyle! Camlar hâlâ sallanıyor.': 'What a smash! The windows are still shaking.', 'Dağın aşağısı seni konuşuyor.': 'The whole valley is talking about you.',
  'Yeni rekor! Sobayı yakın, kutluyoruz!': 'New record! Light the stove, we are celebrating!', 'Yeti bile arkandan el salladı.': 'Even the Yeti waved you off.', 'Bu hızı köyde ilk kez gördük!': 'The village has never seen such speed!',
  'Çığ bu, herkesi yakalar. Bir daha!': 'An avalanche catches everyone. Again!', 'Sıcak çikolata iç, sonra intikam!': 'Hot chocolate first, then revenge!', 'Az kalmıştı! Ben gördüm.': 'So close! I saw it.',
  'Günaydın, kartopu!': 'Good morning, snowball!', 'Bugün kar tam kıvamında.': 'The snow is just right today.', 'Köy sana emanet!': 'Look after the village!', 'Ateşin başı sıcacık.': 'It is so warm by the fire.', 'Yuvarlan da gel!': 'Roll on over!',
  'HOŞ GELDİN!': 'WELCOME!', 'DOLABA GİT!': 'TO THE WARDROBE!', 'KASABAYI EZ!': 'CRUSH THE TOWN!', 'ÇIĞ · DAĞ 1': 'AVALANCHE · MOUNTAIN 1', 'Bir koşu daha!': 'One more run!',
  'Yıldız Fırtınası: 2 kat ödül': 'Star Storm: double rewards', 'ALBÜM': 'ALBUM', '📖 ALBÜM': '📖 ALBUM', 'Yuttukların burada birikir': 'Everything you swallow is kept here', 'Henüz yok': 'Nothing yet',
};
export const patterns = [
  [/^❄️ Kar tanesi hediyesi: \+(\d+)$/, '❄️ Snowflake gift: +$1'],
  [/^🎟️ İlk alışverişte %(\d+) indirim$/, '🎟️ $1% off your first purchase'],
  [/^🔒 Sv (\d+) · kasabayı ez$/, '🔒 Lv $1 · crush the town'],
  [/^Sv (\d+)'de açılır$/, 'Opens at Lv $1'],
  [/^\+([\d.]+) kademe$/, '+$1 tiers'],
  [/^Kasabada: (.*) · Patron 👹$/, 'In town: $1 · Boss 👹'],
  [/^Kasabada: (.*)$/, 'In town: $1'],
  [/^👑 Taç yolu: (\d+\/\d+) · 🟡 Altın Halka ×(\d+)$/, '👑 Crown road: $1 · 🟡 Gold Ring ×$2'],
  [/^👑 Taç yolu: (\d+\/\d+)$/, '👑 Crown road: $1'],
  [/^Bu hafta: #(\d+) · sıradaki (.+) ([\d.,]+) \(senin haftan ([\d.,]+)\)$/, 'This week: #$1 · next $2 $3 (your week $4)'],
];
