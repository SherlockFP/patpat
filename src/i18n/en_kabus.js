// English dictionary: package J (KABUS entry on the ÇIĞ screen, BÖLÜM N'DEN BAŞLA, the lazy wardrobe).
export const words = {
  'KABUS MODU': 'NIGHTMARE MODE', 'DAĞLARA DÖN': 'BACK TO MOUNTAINS', 'Normal dağlar': 'Normal mountains', 'KABUS ▶': 'NIGHTMARE ▶',
  'SONRAKİ KABUS ▶': 'NEXT NIGHTMARE ▶', '👑 TAÇ YOK': '👑 NO CROWN', 'Dolap yüklenemedi': "Couldn't load the wardrobe", 'Bölümden başla': 'Start from chapter',
};
export const patterns = [
  [/^👑 (\d+)\/(\d+) · daha zor, 2x ❄️$/, '👑 $1/$2 · harder, 2x ❄️'],
  [/^KABUS (\d+) TAMAM!$/, 'NIGHTMARE $1 DONE!'],
  [/^KABUS (\d+) · PATRON · (\d+) ETAP$/, 'NIGHTMARE $1 · BOSS · $2 STAGES'], [/^KABUS (\d+) · (\d+) ETAP$/, 'NIGHTMARE $1 · $2 STAGES'],
  [/^KABUS (\d+) · (.+)$/, 'NIGHTMARE $1 · $2'],
  [/^👑 KABUS TACI: 3 yıldız, hiç vurulmadan$/, '👑 NIGHTMARE CROWN: 3 stars without a single hit'],
];
