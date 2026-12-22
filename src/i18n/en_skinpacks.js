// English for the set skins (shelves, how to earn them) and the reworded record / secret goals.
export const words = {
  'SOKAK LEZZETİ': 'STREET FOOD', 'OYUNCAK KUTUSU': 'TOY BOX', 'EV HALİ': 'HOME LIFE', 'GÖKYÜZÜ': 'SKY', 'YOL ARKADAŞLARI': 'COMPANIONS', 'HAVA DURUMU': 'WEATHER', 'MASAL': 'FAIRY TALE', 'MAKİNELER': 'MACHINES',
  'SEVİYE YOLU': 'LEVEL ROAD', 'KÖYÜ IŞIT': 'LIGHT THE VILLAGE', 'DİĞER TOPLAR': 'OTHER BALLS', 'GİT ▶': 'GO ▶', 'KİLİTLİ': 'LOCKED', 'Bu topta şapka görünmez': 'No hat on this one',
  // street food
  'Midye Dolma': 'Stuffed Mussel', 'Kumpir': 'Loaded Potato', 'Üç Top Dondurma': 'Triple Scoop', 'İnce Belli Çay': 'Tulip Glass Tea', 'Turşu Kavanozu': 'Pickle Jar', 'Kızgın Kestane': 'Roast Chestnut', 'Gezen Tezgâh': 'Roaming Stall',
  // toy box
  'Topaç': 'Spinning Top', 'Yaylı Kutu': 'Pop-up Box', 'Banyo Ördeği': 'Bath Duck', 'Dev Misket': 'Giant Marble', 'İç İçe Bebek': 'Nesting Doll', 'Uçurtma': 'Kite', 'Oyuncakçı Yeti': 'Toymaker Yeti',
  'Korsan Koyu posta kartını bul': 'Find the Pirate Cove postcard', 'İstanbul Boğazı posta kartını bul': 'Find the Bosphorus postcard', 'Şeker Diyarı posta kartını bul': 'Find the Candy Land postcard',
  'Kasaba posta kartını bul': 'Find the Town postcard', 'Kapadokya posta kartını bul': 'Find the Cappadocia postcard', 'Volkan posta kartını bul': 'Find the Volcano postcard',
  // goals whose rule changed
  'Yeti Rush: 3 ayrı günde rekor kır. [özel]': 'Yeti Rush: break your record on 3 different days. [special]', 'Yeti Rush: 5 ayrı günde rekor kır. [özel]': 'Yeti Rush: break your record on 5 different days. [special]',
  'Yeti Rush: 7 ayrı günde rekor kır. [özel]': 'Yeti Rush: break your record on 7 different days. [special]', 'Yeti Rush: 14 ayrı günde rekor kır. [özel]': 'Yeti Rush: break your record on 14 different days. [special]',
  'En az 9 sır buldun!': 'You found at least 9 secrets!', '9 sır bul.': 'Find 9 secrets.',
};
export const patterns = [
  [/^Seviye (\d+) ol$/, 'Reach level $1'],
  [/^(\d+) dağı bitir$/, 'Finish $1 mountains'],
  [/^Arenada (\d+) kütleye ulaş$/, 'Reach mass $1 in the Arena'],
  [/^Macerada (\d+)\. perdeyi bitir$/, 'Finish act $1 in Adventure'],
  [/^(\d+) KÂBUS tacı kazan$/, 'Win $1 NIGHTMARE crowns'],
  [/^Rush'ta (\d+) gizli geçit bul$/, 'Find $1 hidden passages in the Rush'],
  [/^(\d+) sır keşfet$/, 'Discover $1 secrets'],
  [/^Setin diğer (\d+) parçasını topla$/, 'Collect the other $1 pieces of the set'],
  [/^Yeti Köyü: (.+) Sv (\d+)$/, (m, house, lv) => 'Yeti Village: ' + ({ 'Konak': 'Hall', 'Fırın': 'Bakery', 'Kızak Atölyesi': 'Sled Shop', 'Çikolata Evi': 'Chocolate House', 'Kayak Okulu': 'Ski School', 'Hamam': 'Bath House', 'Postane': 'Post Office', 'Gözlemevi': 'Observatory' }[house] || house) + ' Lv ' + lv],
];
