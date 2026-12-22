// English dictionary for package WEEK: the weekly town, its eight rules, the four new town finales and the 100 % moments.
export const words = {
  'HAFTANIN KASABASI': 'TOWN OF THE WEEK',
  'AY HAFTASI': 'MOON WEEK', 'TENTE HAFTASI': 'AWNING WEEK', 'İKİZ HAFTASI': 'TWIN WEEK', 'BUZ HAFTASI': 'ICE WEEK', 'FIRTINA HAFTASI': 'STORM WEEK', 'BOWLİNG HAFTASI': 'BOWLING WEEK', 'ALTIN YAĞMURU': 'GOLD RAIN', 'BARUT HAFTASI': 'FIREWORK WEEK',
  'Top kendi zıplar: inişini yemeğin üstüne ayarla.': 'The ball hops by itself: land it on the food.',
  'Tentelerden sek: aynı hatta üç kez üst üste.': 'Bounce off the awnings: three in a row in one lane.',
  'İkizin karşı tarafta yer: çift halkadan geç.': 'Your twin eats on the other side: pass the double rings.',
  'Yol cam gibi: top kayar, erken dön.': 'The road is glass: the ball slides, turn early.',
  'Rüzgâr 3 saniye iter: ona karşı tut.': 'The wind pushes for 3 seconds: hold against it.',
  'Yokuştan dev toplar geliyor: kaç, küçüğünü yut.': 'Giant balls roll up the slope: dodge them, eat the small ones.',
  'Gökten altın top düşer: işaretli yere yetiş.': 'Golden balls fall from the sky: reach the marked spot.',
  'Kasabada her üç evden biri havai fişekçi: zincir yap!': 'One house in three is a fireworks shop: start a chain!',
  "DAĞ 3'ü bitirince açılır": 'Opens after MOUNTAIN 3',
  'yeni!': 'new!', 'antrenman': 'practice',
  '✨ ALTIN TOP! +8 ❄️': '✨ GOLDEN BALL! +8 ❄️',
  '🏘️ ANTRENMAN (hak bitti)': '🏘️ PRACTICE (no tries left)',
  'Haklar bitti: sırada antrenman': 'No tries left: practice from here',
  'Antrenman: rekora sayılmaz': 'Practice: does not count',
  '↻ ANTRENMAN': '↻ PRACTICE',
  '%60 · BRONZ · 100 ❄️': '60% · BRONZE · 100 ❄️', '%80 · GÜMÜŞ · 200 ❄️ 💎2': '80% · SILVER · 200 ❄️ 💎2', '%95 · ALTIN · 300 ❄️ 💎5': '95% · GOLD · 300 ❄️ 💎5',
  'HAFTALAR': 'WEEKS', 'Bu hafta': 'This week', 'Madalya yok': 'No medal',
  'Haftanın Kasabası ÇIĞ haritasında: DAĞ 3’ten sonra': 'The Town of the Week is on the AVALANCHE map, after MOUNTAIN 3',
  '🔔 DEV ÇAN KOPTU! Yakala!': '🔔 THE GIANT BELL IS LOOSE! Catch it!',
  '🚡 TELEFERİK KOPTU!': '🚡 THE CABLE CAR SNAPPED!',
  '🏰 BURÇLAR DEVRİLİYOR!': '🏰 THE TURRETS ARE FALLING!',
  '🏙️ GÖKDELEN DOMİNOSU!': '🏙️ TOWER DOMINOES!',
  '🔔 ÇANI YUTTUN! +%8': '🔔 YOU ATE THE BELL! +8%',
  '🚡 KABİN YUTTUN!': '🚡 YOU ATE A CABIN!',
  '🏆 KASABA DÜMDÜZ! +25 ❄️': '🏆 TOWN FLATTENED! +25 ❄️',
  '🎯 SON BİNA!': '🎯 LAST BUILDING!',
};
const ADJ = { Deli: 'Wild', Uykulu: 'Sleepy', 'Şen': 'Merry', Yaman: 'Mighty', Tombul: 'Chubby', 'Şaşkın': 'Dizzy', Parlak: 'Shiny', Gizli: 'Hidden', 'Coşkun': 'Roaring', 'Kıvrak': 'Nimble', Sakar: 'Clumsy', 'Cingöz': 'Crafty' };
const PLACE = { Krateri: 'Crater', 'Pazarı': 'Bazaar', 'Aynası': 'Mirror', 'Geçidi': 'Pass', Burnu: 'Point', 'Yokuşu': 'Slope', Tepesi: 'Hill', 'Meydanı': 'Square' };
const WEEK_NAME = new RegExp(`^(${Object.keys(ADJ).join('|')}) (${Object.keys(PLACE).join('|')})( Kasabası)?$`);

export const patterns = [
  [WEEK_NAME, (_, a, p, town) => `${ADJ[a]} ${PLACE[p]}${town ? ' Town' : ''}`],
  [/^((?:🥉|🥈|🥇)+) MADALYA!$/, (_, a) => `${a} MEDAL!`],
  [/^rekor %(\d+)$/, (_, a) => `best ${a}%`],
  [/^(\d)\/3 hak$/, (_, a) => `${a}/3 tries`],
  [/^🏘️ DENEME (\d)\/3$/, (_, a) => `🏘️ TRY ${a}/3`],
  [/^(\d) hak daha var$/, (_, a) => `Tries left: ${a}`],
  [/^🏘️ %(\d+) · rekor %(\d+)$/, (_, a, b) => `🏘️ ${a}% · best ${b}%`],
  [/^↻ TEKRAR \((\d)\)$/, (_, a) => `↻ AGAIN (${a})`],
  [/^(\d+) hafta · (\d+) madalya · sıralama yalnız senin$/, (_, a, b) => `${a} weeks · ${b} medals · your own ranking`],
  [/^Hafta (\d+) · %(\d+)$/, (_, a, b) => `Week ${a} · ${b}%`],
  [/^Bu hafta · %(\d+)$/, (_, a) => `This week · ${a}%`],
];
