// KARTOPU ARENA maps (src/agar/maps.js): names, hints and the map choice.
export const words = {
  'KLASİK': 'CLASSIC', 'GECE ÇARŞISI': 'NIGHT BAZAAR', 'BOĞAZ': 'THE STRAIT', 'KAR KÜRESİ': 'SNOW GLOBE',
  'GÜNÜN HARİTASI': 'MAP OF THE DAY',
  'Dar sokakta büyükler sıkışır, tentenin altında saklanırsın!': 'Big balls jam in narrow alleys. Hide under an awning!',
  'Akıntı taşır, köprüden geç, vapura dikkat!': 'The current carries you. Take a bridge, watch for the ferry!',
  'Küre eğilir ve sallanır: sıkı tutun!': 'The globe tilts and shakes: hold on!',
  'VAPUR GELİYOR!': 'FERRY COMING!', 'KÜRE SALLANIYOR!': 'THE GLOBE IS SHAKING!',
};
export const patterns = [
  [/^Sv (\d+)$/, 'Lv $1'],
  [/^(CLASSIC|NIGHT BAZAAR|THE STRAIT|SNOW GLOBE) · Sv (\d+)$/, '$1 · Lv $2'],
];
