// English strings of the ARENA wave 5 package (snowfield, rivals, KASABA İNDİ, result). Turkish is the source.
export const words = {
  'KASABA İNDİ!': 'A TOWN HAS LANDED!',
  'Binaları yık, peletleri kap': 'Knock buildings down, grab the pellets',
  'Balon kasaba getiriyor! Oku takip et': 'A balloon is bringing a town! Follow the arrow',
  'Balon kasabayı topluyor': 'The balloon is taking the town back',
  'HAVAİ FİŞEK!': 'FIREWORKS!',
  'SAAT KULESİ DEVRİLDİ!': 'CLOCK TOWER DOWN!',
  'KASABA': 'TOWN',
  'Detaylar ▾': 'Details ▾',
  'Detaylar ▴': 'Details ▴',
  'Şampiyon! Tacını koru 👑': 'Champion! Defend your crown 👑',
  'Kürsüdesin! Şimdi birinci ol': 'On the podium! Now take first',
};
export const patterns = [
  [/^(\d+) bina$/, '$1 buildings'],
  [/^İlk 3'e (\d+) kütle kalmıştı!$/, 'Only $1 mass short of the top 3!'],
];
