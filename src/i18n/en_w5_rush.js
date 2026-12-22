// YETİ RUSH, wave 5: Turkish keys -> English (auto-loaded).
export const words = {
  'Yeti Sırt Çantası': 'Yeti Backpack', 'Yeti Kulaklığı': 'Yeti Earmuffs',
  'Kardan rakipler': 'Snowman rivals', 'Bilgisayar rakipleri': 'Computer rivals',
  'ÜSTÜNE ATLA!': 'JUMP ON HIM!', "YETİ'YE BİNDİN!": 'YETI RIDE!', '↓ YER VURUŞU': '↓ GROUND POUND', 'SKOR x2': 'SCORE x2', '↑ SÜZÜL!': '↑ GLIDE!', 'SÜZÜLÜŞ!': 'BIG GLIDE!',
};
export const patterns = [      // (the village perks count in the Rush now, so they lost their 'ÇIĞ')
  [/^Başlangıç boyu \+%(\d+)$/, 'Start size +$1%'],
  [/^Erime -%(\d+)$/, 'Melt -$1%'],
  [/^Mıknatıs \+([\d,]+) m$/, 'Magnet +$1 m'],
];
