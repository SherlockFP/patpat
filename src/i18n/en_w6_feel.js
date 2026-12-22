// English dictionary for the Rush feel package: SPRINT, YOL AYRIMI (route forks), the nearest miss and the route row of the result card.
export const words = {
  'İnternet yok. Bağlanınca tekrar dene': 'No internet. Try again when you are back online',
  'SIRADAKİ GÖREV:': 'NEXT TASK:',
  'DEPAR!': 'SPRINT!', 'KAR x2': 'SNOW x2', 'BOL KAR': 'LOTS OF SNOW', 'MIKNATIS': 'MAGNET', 'KASK': 'HELMET', 'HARF': 'LETTER', 'SAKİN': 'CALM', 'ÇILGIN': 'WILD', 'HİÇ GÖRMEDİN!': 'NEVER SEEN!',
  'YOL AYRIMI': 'FORK IN THE ROAD', 'YOL AYRIMI: sola ya da sağa kaydır, yolunu seç!': 'FORK: swipe left or right, choose your road!',
  'ROTAN': 'YOUR ROUTE', 'REKORUN': 'YOUR RECORD',
};
export const patterns = [
  [/^Rekora ([\d.,]+) m kaldı$/, '$1 m to your record'],
  [/^Sıralamada (#\d+ .+): ([\d.,]+) puan kaldı$/, (_, n, p) => `Ranking ${n}: ${p} points to go`],
  [/^(#\d+ .+): ([\d.,]+) puan kaldı$/, (_, n, p) => `${n}: ${p} points to go`],
  [/^([\d.,]+) puan kaldı$/, '$1 points to go'],
  [/^Kelime: (\d+) harf kaldı$/, 'Word: $1 letters to go'],
  [/^Yeni yol ayrımına ([\d.,]+) m kaldı$/, '$1 m to the next fork in the road'],
];
