// The 8 skin sets (6 + a showpiece each): catalogue rows only (they ride in the entry chunk). The builders are the lazy src/skinpacks/<set>.js chunks.
// A set stays out of the game until its pack exists: flip `built` (the one flag per set).
//   earn { t, n | k }: card (Rush postcard k) | level | village (slot k at level n) | cig (mountains cleared) | arena (best mass) | act (boss) | lantern | kabus (crowns) | set (all 6); also: a second condition
export const SKIN_SETS = [
  { id: 'sokak', name: 'SOKAK LEZZETİ', mode: 'YETİ RUSH', built: true },
  { id: 'oyuncak', name: 'OYUNCAK KUTUSU', mode: 'SEVİYE YOLU', built: true },
  { id: 'ev', name: 'EV HALİ', mode: 'KÖY', built: false },
  { id: 'gok', name: 'GÖKYÜZÜ', mode: 'ÇIĞ', built: false },
  { id: 'hayvan', name: 'YOL ARKADAŞLARI', mode: 'ARENA', built: false },
  { id: 'hava', name: 'HAVA DURUMU', mode: 'MACERA', built: false },
  { id: 'masal', name: 'MASAL', mode: 'KÖYÜ IŞIT', built: false },
  { id: 'makine', name: 'MAKİNELER', mode: 'KÂBUS', built: false },
];

const card = (k) => ({ t: 'card', k }), level = (n) => ({ t: 'level', n }), house = (k) => ({ t: 'village', k, n: 3 });
const cig = (n) => ({ t: 'cig', n }), arena = (n) => ({ t: 'arena', n }), act = (n) => ({ t: 'act', n }), lamp = (n) => ({ t: 'lantern', n }), kabus = (n) => ({ t: 'kabus', n });
// id, name, rarity, earn, preview a / b / c
const SETS = {
  sokak: [['midye', 'Midye Dolma', 'rare', card('pirate'), '#39466b', '#1c2233', '#f0c47a'], ['kumpir', 'Kumpir', 'rare', card('istanbul'), '#8a5a32', '#c9d2de', '#ffd766'],
    ['dondurma', 'Üç Top Dondurma', 'epic', card('candy'), '#a9d18e', '#c2355a', '#d99a4e'], ['cay_bardagi', 'İnce Belli Çay', 'legendary', card('town'), '#e2662a', '#b5371a', '#ffffff'],
    ['tursu', 'Turşu Kavanozu', 'rare', card('kapadokya'), '#d4f0b0', '#5f8f2f', '#d8343a'], ['kestane', 'Kızgın Kestane', 'epic', card('volcano'), '#8c4a22', '#5a2a14', '#ffd98a'],
    ['tezgah', 'Gezen Tezgâh', 'mythic']],
  oyuncak: [['topac', 'Topaç', 'rare', level(5), '#e53935', '#2f6fd6', '#fff1cf'], ['yayli_kutu', 'Yaylı Kutu', 'epic', level(20), '#ff5c8a', '#3a8cff', '#ffd23a'],
    ['ordek', 'Banyo Ördeği', 'epic', level(35), '#ffd23f', '#ff8a2a', '#4fc3f7'], ['misket', 'Dev Misket', 'rare', level(50), '#9fe8ff', '#00bcd4', '#ff5a8a'],
    ['ic_ice', 'İç İçe Bebek', 'legendary', level(65), '#d8343a', '#2e7d5b', '#ffffff'], ['uctu_uctu', 'Uçurtma', 'epic', level(80), '#ff6b4a', '#4f9dff', '#ffd23a'],
    ['oyuncakci', 'Oyuncakçı Yeti', 'mythic']],
  ev: [['yumak', 'Kaçak Yumak', 'rare', house(4), '#ff6b4a', '#ffd0c0'], ['caydanlik', 'Çifte Demlik', 'legendary', house(3), '#d8343a', '#ffffff'], ['camasir', 'Çamaşır Günü', 'epic', house(5), '#9fd8ff', '#ffffff'],
    ['terlik', 'Uçan Terlik', 'epic', house(0), '#ff9fd0', '#7a2a5a'], ['duduklu', 'Düdüklü', 'rare', house(1), '#c9d2de', '#5a6678'], ['posta', 'Kayıp Mektuplar', 'rare', house(6), '#fff3c8', '#d8402a'],
    ['sicak_yuva', 'Sıcak Yuva', 'mythic']],
  gok: [['halkali', 'Halkalı Dev', 'rare', cig(5), '#f2b632', '#8a5a2a'], ['kesif_araci', 'Kızıl Gezgin', 'epic', cig(10), '#d8502a', '#7a2a1a'], ['kuyruklu_yildiz', 'Kuyruklu Yıldız', 'epic', cig(15), '#bfe9ff', '#2f66ff'],
    ['tutulma', 'Tutulma', 'legendary', cig(20), '#ffb000', '#101c4a'], ['goktasi', 'Göktaşı Sürüsü', 'rare', cig(30), '#8a7a6a', '#3a3340'], ['ay_evresi', 'Ayın Halleri', 'legendary', cig(40), '#e8e8f0', '#5a5a70'],
    ['minik_evren', 'Minik Evren', 'mythic']],
  hayvan: [['kaplumbaga', 'Takla Kaplumbağa', 'rare', arena(75), '#4fae4a', '#8a5a2a'], ['salyangoz', 'Salyangoz Ekspres', 'rare', arena(150), '#ffb26b', '#7a4a2a'], ['balon_baligi', 'Balon Balığı', 'epic', arena(300), '#ffd23f', '#2a62c8'],
    ['atesbocegi', 'Ateşböceği Kavanozu', 'epic', arena(500), '#d4ff7a', '#1a3a2a'], ['baykus', 'Gece Bekçisi', 'legendary', arena(800), '#8a5a32', '#ffd23a'], ['tirtil', 'Tırtıldan Kelebeğe', 'legendary', arena(1500), '#7dff4a', '#ff5ca8'],
    ['dost_konvoyu', 'Dost Konvoyu', 'mythic']],
  hava: [['firtina_bulutu', 'Huysuz Bulut', 'rare', act(1), '#c8d2e0', '#5a6478'], ['gokkusagi_yagmuru', 'Güneşli Yağmur', 'epic', act(3), '#ff4d4d', '#7a5cff'], ['buz_sarkiti', 'Sarkıt Topu', 'rare', act(7), '#e6fbff', '#5ac8ff'],
    ['sis_feneri', 'Sis Feneri', 'epic', act(8), '#ffc84a', '#8a93a8'], ['kutup_isigi', 'Kutup Işığı', 'legendary', act(9), '#3dffb0', '#101c4a'], ['hortum', 'Cep Hortumu', 'legendary', act(10), '#9fb8d8', '#3a4a6a'],
    ['dort_mevsim', 'Dört Mevsim', 'mythic']],
  masal: [['dogan_kazan', 'Doğuran Kazan', 'epic', lamp(15), '#c86a2a', '#3a2a20'], ['tepegoz', 'Tepegöz', 'epic', lamp(30), '#8a9a6a', '#3a4a2a'], ['golge_feneri', 'Gölge Feneri', 'legendary', lamp(45), '#ffd98a', '#4a2a1a'],
    ['ucan_hali', 'Uçan Kilim', 'legendary', lamp(60), '#c1272d', '#1f2f66'], ['yada_tasi', 'Yada Taşı', 'legendary', lamp(75), '#5ac8ff', '#1a3a5a'], ['senlik_atesi', 'Şenlik Ateşi', 'mythic', lamp(90), '#ffb000', '#ff3a10'],
    ['yeti_masali', 'Masal Kitabı', 'mythic', { t: 'set', also: lamp(100) }]],
  makine: [['saat', 'Kurmalı Saat', 'legendary', kabus(1), '#ffd23a', '#7a4a00'], ['pusula', 'Kâşif Pusulası', 'rare', kabus(5), '#d89a1a', '#fff3c8'], ['gramofon', 'Gramofon', 'epic', kabus(10), '#d8940c', '#5a2a14'],
    ['dolmus', 'Dolmuş', 'epic', kabus(15), '#ffd23a', '#2a6fb8'], ['dalgic', 'Dalgıç Başlığı', 'epic', kabus(20), '#d89a1a', '#1fb5b0'], ['lokomotif', 'Buharlı Loko', 'legendary', kabus(30), '#d8343a', '#2a2a36'],
    ['kabus_makinesi', 'Rüya Makinesi', 'mythic', { t: 'set', also: kabus(40) }]],
};
export const SET_ROWS = Object.entries(SETS).flatMap(([set, rows]) => rows.map(([id, name, rarity, earn = { t: 'set' }, a, b, c]) => (
  { id, name, rarity, set, price: 0, new: true, unlock: { earn }, preview: { a: a || rows[0][4], b: b || rows[0][5], c, pattern: 'solid', glow: rarity === 'mythic' } })));
export const BUILT_ROWS = SET_ROWS.filter((r) => SKIN_SETS.find((s) => s.id === r.set).built);
