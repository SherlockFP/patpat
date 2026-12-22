// cigplan.js — ÇIĞ DAĞLAR: the 60 finite mountains as pure data.
//
// No DOM, no three.js: only config.js and rng.js, so it can be imported from node. The same n (and the same options)
// always gives the same plan, so a retry is fair and the layout can be inspected: dagPlan(7) -> everything the world
// will place (barrier gates, crate lines, ramps, strips, the boss arena...) and the three star goals.
//
//   dagPlan(n, { daily, seed, dailyNo, assist }) -> Plan   (cached; treat it as read-only)
//   planAt(P, d) / planSlope(P, d)  the radius the plan EXPECTS at distance d (log-linear from r0 to rEnd at the last gate)
//   evalStars(P, stats) -> [bool, bool, bool]      planBrief(n) -> menu card data      validatePlan(P) -> [problems]
//
// Everything that is a number worth tuning is either at the top of this file or in CFG.lvl (config.js).
import { CFG, tierOf, hwFor } from './config.js';
import { makeRng } from './rng.js';
import { getLang } from './i18n.js';
import { OBS_AT, OBS_LEN, obsLen, obsCount, obsItem } from './cigobs.js';
import { regionOf } from './regions.js';

// 60 mountains. save.js CIG_LEVELS must be >= this or the last ones stay locked (main.js clamps to min(DAG_COUNT, CIG_LEVELS)).
export const DAG_COUNT = 60;
export const KABUS_COUNT = 40;   // KABUS (and the players who own it) stays the first 40 mountains however far the range grows

// the first mountain that uses each mechanic (also drives the one-time intro card)
export const MECH_AT = {
  crate: 2, chase: 3, strip: 4, boss: 5, iceWall: 5, chain: 6, crateWall: 6, rival: 7, cannon: 8, gold: 9,
  strong: 11, bridge: 12, ice: 31, wind: 13, fog: 22, rush: 26, treasure: 17, bowling: 18, blitz: 19,
};

export const NAMES = [
  'İlk Çığ', 'Kasa Yolu', 'Kovalamaca', 'Hız Şeridi', "Yeti'nin Kapısı", 'Zincir Kırıcı', 'Rakip Top', 'Top Atarı', 'Altın Avı', 'Robot Şatosu',
  'Demir Kasalar', 'Buz Köprüsü', 'Kasaba Baskını', 'Çığ Fırtınası', 'Buz Golemi', 'Kaygan Yamaç', 'Kristal Vadi', 'Rüzgârlı Zirve', 'Dev Kapılar', 'Yeti Kralı',
  'Beyaz Orman', 'Sisli Geçit', 'Şehir Eteği', 'Çığ Yolu', 'Robot Ordusu', 'İkiz Çığ', 'Kayalık Duvar', 'Gökdelen Vadisi', 'Dağ Devi', 'Kış Kralı',
  'Buzul Kapısı', 'Fırtına Gözü', 'Altın Vadi', 'Kristal Zirve', 'Zirve Bekçisi', 'Kutup Işığı', 'Şimşek Geçidi', 'Hazine Dağı', 'Son Eşik', 'ÇIĞIN EFENDİSİ',
  'Bulut Kapısı', 'Serender Yolu', 'Yayla Hazinesi', 'Kemer Köprü', 'Bulutların Yetisi', 'İlk Basamak', 'Buharlı Yamaç', 'Beyaz Şelale', 'Sıcak Göller', 'Pamuk Golemi',
  'Akıntı Başı', 'İskele Yolu', 'Sis Düdüğü', 'Buz Kanalı', 'Boğazın Bekçisi', 'Son Vagon', 'Telgraf Hattı', 'Kömür Katarı', 'Makas Başı', 'SON İSTASYON',
];
// town names, one row a region (its 5th mountain is the PATRON's: no town); a mountain past the table keeps its own name
const TOWNS = [
  ['Çamlık', 'Kızakçı', 'Karpınar', 'Ağılbaşı'],
  ['Günaydın', 'Horozlu', 'Gölgelik', 'Kızılçatı'],
  ['İskele', 'Halatçı', 'Martılı', 'Fenerburnu'],
  ['Fenerli', 'Tezgâhlı', 'Kestaneci', 'Gecesefası'],
  ['Bacalı', 'Puslu', 'Köprübaşı', 'Kuleli'],
  ['Tuzla', 'Aynalı', 'Flamingo', 'Gölbaşı'],
  ['Billur', 'Sırçalı', 'Kristalli', 'Buzbağ'],
  ['Yıldızlı', 'Kuyruklu', 'Aydede', 'Gözlemevi'],
  ['Serenderli', 'Sisdağı', 'Çayırlı', 'Yaylabaşı'],
  ['Ilıca', 'Pamukova', 'Buhar', 'Akpınar'],
  ['Rıhtım', 'Vapurlu', 'Yalıboyu', 'Buzkapı'],
  ['Garbaşı', 'Raylı', 'Makasçı', 'Telgraf'],
];
// past DAĞ 40 a mountain keeps its own name, seed, region and rule, but is sized and paced like DAĞ e (18 at 41, 26 at 50, 35 at 60): a 67 m ball cannot be won
export const effN = (n) => (n > 40 ? 18 + Math.round((n - 41) * 0.9) : n);

// ŞİMŞEK par (seconds). Fitted to the headless bot (scripts/sim-cig.mjs, noise 0.5 / latency 0.3): it finishes a mountain in about 22 + 0.4 n s,
// so par = 1.55 x that keeps the time star a chase (bot at 0.62-0.78 of par on every n, i.e. >= 22 % to spare for a human). check-levels.mjs re-runs it.
export const ROLL_EVERY = 1.2;   // BOWLİNG: seconds between two rolling balls (cigplus.js _rollers)
// KASABA: every non-boss mountain ends with a town run of TOWN_SECS seconds at the nominal pace (length x TOWN_SECS / tNom); the pars include it
export const TOWN_SECS = 8;
// KASABA themes, one per world ((n-1)/5): the house mix, the OTEL / KULE / KALE models, curb dressing, parked cars and the ground / road tint.
// Lists name procedural props and Kenney models (k_*); world.js keeps the ones the library has (node checks have no Kenney).
const KH = ['k_house_a', 'k_house_b', 'k_house_c', 'k_house_d', 'k_house_e'];
const CARS = ['k_sedan', 'k_taxi', 'car', 'car_blue'];
export const TOWN_THEMES = [
  { id: 'alpine', houses: KH.concat(['house', 'house_tall', 'shop', 'barn', 'cabin']), otel: 'hotel', kule: 'clocktower', kale: 'castle', dress: ['k_fence', 'k_planter'], cars: CARS, ground: 0xe6eefa, road: 0xaec2e2 },
  { id: 'ski', houses: ['cabin', 'house_tall', 'k_house_a', 'k_house_c', 'k_house_f', 'k_house_h', 'k_house_j', 'k_tent'], otel: 'hotel', kule: 'clocktower', kale: 'gondola_station', dress: ['k_fence', 'k_lantern', 'snowmobile'], cars: ['snowmobile', 'k_suv', 'k_van', 'bus'], ground: 0xeaf1fc, road: 0xb6c9ea },
  { id: 'harbour', houses: ['shop', 'house', 'barn', 'kiosk', 'k_house_b', 'k_house_d', 'k_house_g', 'k_house_k'], otel: 'apartment', kule: 'water_tower', kale: 'ship', dress: ['k_barrel', 'k_crate'], cars: ['truck', 'k_delivery', 'k_van'], ground: 0xdfebf8, road: 0x9fb8da },
  { id: 'castle', houses: KH.concat(['house', 'house_tall', 'barn']), otel: 'hotel', kule: 'clocktower', kale: 'castle', dress: ['k_fence', 'k_flag'], cars: ['k_tractor', 'k_pickup', 'car'], ground: 0xe6e8f8, road: 0xaeb6da },
  { id: 'downtown', houses: ['apartment', 'shop', 'house_tall', 'k_house_c', 'k_house_e', 'k_house_i', 'k_house_l'], otel: 'skyscraper', kule: 'radio_tower', kale: 'stadium', dress: ['k_lantern', 'traffic_cone', 'k_planter', 'bench'], cars: CARS, ground: 0xd8e2f4, road: 0x8fa2c8 },
  { id: 'colony', houses: ['apartment', 'skyscraper', 'water_tower', 'house_tall', 'kiosk'], otel: 'apartment', kule: 'radio_tower', kale: 'rocket_pad', dress: ['k_lantern', 'k_hex_block', 'traffic_cone'], cars: ['car_blue', 'bus', 'k_ambulance', 'k_van'], ground: 0xdcdcf6, road: 0x9a98d0 },
  { id: 'kristal', houses: ['house_tall', 'apartment', 'house', 'cabin'], otel: 'apartment', kule: 'radio_tower', kale: 'castle', dress: ['k_lantern', 'k_hex_block'], cars: ['bus', 'k_van', 'car_blue'], ground: 0xd2e6fa, road: 0x86aede },
  { id: 'pazar', houses: ['shop', 'house_tall', 'kiosk', 'k_house_b', 'k_house_e', 'house'], otel: 'hotel', kule: 'clocktower', kale: 'castle', dress: ['k_lantern', 'k_crate'], cars: ['k_van', 'k_delivery', 'k_taxi', 'car'], ground: 0xc6bce4, road: 0x8a6c80 },
  { id: 'tuz', houses: ['cabin', 'barn', 'kiosk', 'k_house_c', 'house'], otel: 'hotel', kule: 'water_tower', kale: 'ship', dress: ['k_crate', 'k_fence'], cars: ['truck', 'k_pickup', 'k_van'], ground: 0xf6dce4, road: 0xc496b0 },
  { id: 'yayla', houses: ['cabin', 'barn', 'house', 'k_house_a', 'k_house_c'], otel: 'hotel', kule: 'clocktower', kale: 'castle', dress: ['k_fence', 'k_planter'], cars: ['k_tractor', 'k_pickup', 'k_van', 'truck'], ground: 0xcfe6cc, road: 0xa8987c },
  { id: 'iskele', houses: ['shop', 'house', 'house_tall', 'apartment', 'kiosk', 'k_house_b', 'k_house_d'], otel: 'apartment', kule: 'water_tower', kale: 'ship', dress: ['k_crate', 'k_barrel', 'k_lantern'], cars: ['k_taxi', 'bus', 'k_van', 'truck'], ground: 0xd6e6f0, road: 0x7f96aa },
  { id: 'istasyon', houses: ['house_tall', 'shop', 'house', 'cabin', 'k_house_b'], otel: 'hotel', kule: 'clocktower', kale: 'gondola_station', dress: ['k_crate', 'k_barrel', 'k_lantern'], cars: ['truck', 'k_van', 'k_taxi', 'bus'], ground: 0xf0e6d0, road: 0x9a8670 },
  { id: 'kaplica', houses: ['house_tall', 'shop', 'house', 'cabin', 'kiosk'], otel: 'hotel', kule: 'radio_tower', kale: 'stadium', dress: ['k_planter', 'k_lantern'], cars: ['bus', 'k_taxi', 'car'], ground: 0xf0ece0, road: 0x8fbab8 },
];
export const townTheme = (n) => TOWN_THEMES.find((t) => t.id === regionOf(n).town) || TOWN_THEMES[0];
const tNomOf = (n) => Math.min(90, Math.round(45 + 1.5 * (n - 1)));
export const blitzPar = (n) => Math.round(1.55 * (22 + 0.4 * Math.min(n, 38)) * (1 + TOWN_SECS / tNomOf(n)));
export const TOWN_NEED = 0.7;
// the town's size ladder in plan balls Rb (the ball radius that smashes each rung): KALE stays just under the size cap (CFG.lvl.capK)
export const TOWN_LAD = { ev: 0.75, otel: 1.1, kule: 1.3, kale: 1.45 };   // star 2: destroy this share of the town (mass swallowed or smashed / mass placed)
const BOSS_K = 0.94;   // PATRON size vs the final-gate pace requirement (+0.02 per chapter of 10 mountains)
// one light modifier per 5 mountains (twist = an existing cigplus/main twist; night = darker fog; coinK = coin reward multiplier)
export const MODS = [
  { id: 'gold', name: 'Altın', icon: '🪙', coinK: 1.5 },
  { id: 'sun', name: 'Güneşli', icon: '☀️', coinK: 1.25 },   // (6-10, the dawn village band)
  { id: 'wind', name: 'Rüzgârlı', icon: '💨', twist: 'wind' },   // (11-15, the canyon)
  { id: 'night', name: 'Gece', icon: '🌙', night: true },   // (16-20, the night city band: the dark mod sits in the dark sky; ice comes with KUTUP GECESİ, 31-35)
  { id: 'fog', name: 'Sisli', icon: '🌫️', twist: 'fog' },
  { id: 'rush', name: 'Hızlı Çığ', icon: '🌨️', twist: 'rush' },
  { id: 'polar', name: 'Kutup Gecesi', icon: '🌌', twist: 'ice', night: true },
  { id: 'gale', name: 'Kasırga', icon: '🌪️', twist: 'wind', night: true },
  { id: 'cloud', name: 'Bulut Altı', icon: '☁️' },
  { id: 'pool', name: 'Sıcak Havuz', icon: '♨️' },
  { id: 'strait', name: 'Buzlu Boğaz', icon: '🌊' },
  { id: 'steppe', name: 'Bozkır', icon: '🚂' },
];
// SET-PIECE MOUNTAINS (replace the chapter modifier on that mountain, and rotate on the daily one):
//   treasure = HAZİNE: a crate-heavy mountain (an extra crate line / wall per stage, 5+ golden crates, snow-rich, star 3 = every gold crate)
//   blitz    = ŞİMŞEK: a timed rush (the avalanche is faster and starts closer, the time star = blitzPar(n), about 30 % under the normal par)
//   bowling  = BOWLİNG: balls roll down the slope ahead of you (plan item 'rollers': white = eat, red = dodge), star 3 = swallow most of the white balls
export const SPECIALS = {
  treasure: { id: 'treasure', name: 'Hazine', icon: '💰', coinK: 2, special: true },
  blitz: { id: 'blitz', name: 'Şimşek', icon: '⚡', coinK: 1.4, special: true },
  bowling: { id: 'bowling', name: 'Bowling', icon: '🎳', coinK: 1.3, special: true },
};
export const SPECIAL_AT = { 17: 'treasure', 24: 'treasure', 33: 'treasure', 38: 'treasure', 19: 'blitz', 23: 'blitz', 29: 'blitz', 37: 'blitz', 18: 'bowling', 27: 'bowling', 32: 'bowling', 36: 'bowling', 43: 'treasure', 57: 'treasure' };
const DAILY_SPECIAL = ['treasure', 'blitz', 'bowling', null, null, null];   // daily seed % 6: one day in three is a set piece
export const BOSS_IDS = { 5: 'yeti', 10: 'robot', 15: 'golem', 20: 'yeti', 25: 'robot', 30: 'golem', 35: 'yeti', 40: 'robot', 45: 'yeti', 50: 'golem', 55: 'robot', 60: 'yeti' };

// one-time intro cards (shown BEFORE the mountain starts, never during play)
export const INTRO = {
  1: { icon: '🏘️', text: 'Büyük gel, çok yık! Kasabadaki her bina bir boy ister: ye, büyü, kapıları kır.', mech: 'gate' },
  2: { icon: '📦', text: 'Kasalara çarp: içinden kar fışkırır. Hepsi senin!', mech: 'crate' },
  3: { icon: '🌨️', text: 'Çığ arkandan geliyor. Ne kadar öndeysen kasabada o kadar vaktin olur.', mech: 'chase' },
  4: { icon: '⚡', text: 'Hız şeridinden geç: hızlanırsın ve kapıya daha sert çarparsın.', mech: 'strip' },
  5: { icon: '👹', text: 'PATRON yolu kapatıyor: ondan büyük gel ve onu yut. Küçüksen çarpıp parçalanırsın!', mech: 'boss' },
  6: { icon: '☀️', text: regionOf(6).how, mech: 'shade' },   // (each region's first mountain announces its rule)
  7: { icon: '⚪', text: 'Rakip kartopu: ondan büyüksen yut, küçüksen kaç.', mech: 'rival' },
  8: { icon: '🎯', text: 'Top atarı: beyaz topları yut, kırmızılardan kaç.', mech: 'cannon' },
  9: { icon: '🌟', text: 'Altın kasa riskli yerlerde saklanır. Üçüncü yıldız için hepsini kır.', mech: 'gold' },
  11: { icon: '💨', text: regionOf(11).how, mech: 'gust' },
  12: { terrain: 'plateau', icon: '🧊', text: 'Buz köprüsü kestirmedir ama çok büyüksen çöker. Boyuna güven.', mech: 'bridge' },
  13: { icon: '🔩', text: 'Demir kasa: yeterince büyük değilsen geri seker.', mech: 'strong' },
  14: { icon: '🔗', text: 'Arka arkaya kır, zincir kur: çarpan büyür, kar erimez.', mech: 'chain' },
  16: { icon: '⛺', text: 'TENTE: tenteler yaydır. Aynı hatta kal, üst üste sıçra!', mech: 'awn' },
  17: { icon: '💰', text: 'HAZİNE DAĞI: her yer kasa! Altın kasaları kır, kar ve altın kazan.', mech: 'treasure' },
  18: { icon: '🎳', text: 'BOWLİNG DAĞI: yokuştan toplar yuvarlanıyor! Beyazları yut, kırmızılardan kaç.', mech: 'bowling' },
  19: { icon: '⚡', text: 'ŞİMŞEK ÇIĞ: çığ çok hızlı, süre yıldızı sıkı. Durma, kapıları hemen kır!', mech: 'blitz' },
  21: { icon: '🌫️', text: regionOf(21).how, mech: 'mist' },
  26: { icon: '🪞', text: 'AYNA GÖLÜ: ikizin karşı tarafta yuvarlanır ve senin için yer. Çift halkadan geç!', mech: 'twin' },
  31: { terrain: 'bowl', icon: '⛸️', text: 'Buzlu yol: top kayar, erken dön.', mech: 'ice' },
  36: { icon: '🌙', text: regionOf(36).how, mech: 'lowg' },
  41: { icon: '☁️', text: 'BULUT ALTI: bulut yolun bir yanını örter. İçinde yemek iki kat büyütür!', mech: 'cloud' },
  46: { icon: '♨️', text: 'SICAK HAVUZ: havuzda küçülürsün ama hızlanır, çok puan alırsın.', mech: 'pool' },
  51: { icon: '🌊', text: 'AKINTI: oklu şeritler seni ve yemeği yana sürükler. İçinde bekle, yemek sana gelsin!', mech: 'current' },
  56: { icon: '🚂', text: 'BOZKIR EKSPRESİ: treni son vagondan başlayıp lokomotife kadar ye!', mech: 'train' },
  60: { icon: '🏆', text: 'SON İSTASYON: en uzun tren, en büyük PATRON. Sıradağların finali!', mech: 'train' },
};

// third-star kind for the hand-made mountains
const STAR3 = {
  1: 'nobounce', 2: 'crates', 3: 'throne', 4: 'secret', 5: 'nohit', 6: 'chain', 7: 'rival', 8: 'nohit', 9: 'gold', 10: 'time',
  11: 'crates', 12: 'chain', 14: 'statues', 16: 'secret', 21: 'statues', 22: 'secret', 26: 'statues', 31: 'secret', 34: 'throne', 39: 'statues',
};

// Reserve the main attraction BEFORE packing the optional scenery. In a crowded
// stage the old soft-drop list could remove the very thing the player came for.
// Statue runs alternate sides. Allow more turning distance at the higher speeds.
const LANDMARKS = {
  3: { stage: 1, kind: 'throne' }, 4: { stage: 0, kind: 'secret' },
  8: { stage: 0, kind: 'cannon' }, 12: { stage: 2, kind: 'bridge' },
  14: { stage: 2, kind: 'statues', count: 2, len: 90 },
  16: { terrain: 'drop', stage: 1, kind: 'secret' }, 21: { stage: 2, kind: 'statues', count: 3, len: 158 },
  22: { stage: 1, kind: 'secret' }, 26: { stage: 3, kind: 'statues', count: 3, len: 192 },
  31: { stage: 1, kind: 'secret' }, 34: { stage: 2, kind: 'throne' },
  39: { stage: 6, kind: 'statues', count: 3, len: 256 },
};

// metres of track a part needs (everything the part places stays inside [start, start + len])
const RES = { crateLine: 44, crateWall: 64, iceWall: 48, ramp: 95, mush: 90, army: 60, town: 90, golden: 50, patch: 100, rival: 70, cannon: 90, bridge: 130, fork: 124, pickup: 14, strip: 14, puddle: 12, salt: 16, gate: 84, arena: 170, statues: 66, secret: 92, domino: 40, throne: 58 };
const GAP = 25;
const OBS_SOFT = ['mush', 'army', 'statues', 'domino', 'throne', 'secret', 'patch', 'golden', 'ramp', 'cannon'];   // parts a crowded stage drops before a hazard
// ramp launches: the upward speed is scaled by this, so a jump lasts about a third less (2 / 3 of the old airtime) and lands sooner
export const RAMP_AIR_K = 0.67;

// hand-made stage lists for the first ten mountains (CL crate line, CW crate wall, IW ice wall, RMP ramp, MSH mushrooms,
// ARM army, TWN town, GLD golden snowball, RIV rival, CAN cannon, ARENA boss arena; * = holds the golden crates)
const KIND_OF = { CL: 'crateLine', CW: 'crateWall', IW: 'iceWall', RMP: 'ramp', MSH: 'mush', ARM: 'army', TWN: 'town', GLD: 'golden', RIV: 'rival', CAN: 'cannon', ARENA: 'arena', PAT: 'patch' };
const HAND = {
  1: [['TWN'], ['RMP', 'GLD']],
  2: [['CL', 'MSH'], ['CL', 'TWN']],
  3: [['CL', 'ARM'], ['GLD', 'CL']],
  4: [['CL'], ['ARM', 'CL']],
  5: [['CL', 'IW', 'ARM'], ['ARENA']],
  6: [['CW', 'MSH'], ['IW', 'TWN', 'CL']],
  7: [['CL', 'RIV'], ['CW', 'ARM', 'GLD'], ['IW', 'CL', 'RMP']],
  8: [[], ['CW', 'MSH', 'CAN'], ['ARM', 'CL', 'IW']],
  9: [['CL', 'GLD', 'CAN'], ['CW*', 'ARM', 'RMP'], ['IW', 'CL*', 'TWN']],
  10: [['CL', 'CAN'], ['CW', 'ARM', 'MSH'], ['ARENA']],
};

// weighted pool for the generated mountains (11+): [kind, weight, firstN, maxPerStage, maxPerLevel]
const POOL = [
  ['ramp', 2, 2, 9, 9], ['mush', 2, 2, 9, 9], ['town', 1, 1, 1, 1], ['golden', 2, 3, 1, 9], ['patch', 1, 3, 9, 9], ['army', 3, 3, 1, 9],
  ['iceWall', 2, 5, 9, 9], ['rival', 2, 7, 1, 1], ['cannon', 3, 8, 99, 99], ['bridge', 2, 12, 1, 1],
];

// SIGNATURES (generated mountains 11-40): every mountain delivers what its name promises. poolW overrides the POOL weights (0 = never),
// crate = the stage openers it cycles, obs = the hazard kinds it may roll (the kind a mountain introduces always stays), featured = a part
// every stage gets, keep = pool kinds the packer never drops, terrain = its signature landform (terrain list), look = the world's dressing (world.js: forest / rocks / city / ice / gold / army), towns = mid towns allowed.
// At most MAX_KINDS content kinds per mountain (openers + pool) plus the featured one, so each one reads as one idea.
export const MAX_KINDS = 5;
export const SIG = {
  11: { crate: ['crateWall'], poolW: { golden: 3, army: 2, ramp: 1 }, obs: ['rock', 'wall', 'logs'], look: 'gold' },   // Demir Kasalar: iron crate walls
  12: { crate: ['iceWall', 'crateLine'], poolW: { patch: 2, ramp: 2 }, obs: ['lake', 'crev', 'rock'], look: 'ice' },   // Buz Köprüsü
  13: { crate: ['crateLine'], poolW: { town: 8, army: 2, mush: 1 }, towns: 2, obs: ['fence', 'wall', 'icicle'], look: 'city' },   // Kasaba Baskını: two mid towns
  14: { crate: ['crateLine', 'crateWall'], poolW: { ramp: 3, mush: 2 }, obs: ['rock', 'logs', 'groomer'] },   // Çığ Fırtınası
  15: { crate: ['iceWall'], poolW: { army: 3, cannon: 2 }, obs: ['icicle', 'crev'], look: 'ice' },   // Buz Golemi
  16: { crate: ['crateLine'], poolW: { patch: 3, ramp: 3 }, obs: ['lake', 'groomer', 'rock'], look: 'ice' },   // Kaygan Yamaç
  17: { crate: ['crateLine', 'crateWall'], poolW: { golden: 4, mush: 1 }, obs: ['rock', 'icicle'], look: 'gold' },   // Kristal Vadi (HAZİNE)
  18: { crate: ['crateLine'], poolW: { ramp: 3, mush: 2 }, obs: ['fence', 'icicle', 'groomer'] },   // Rüzgârlı Zirve (BOWLİNG)
  19: { crate: ['iceWall', 'crateWall'], poolW: { army: 2, ramp: 1 }, obs: ['wall', 'fence'] },   // Dev Kapılar (ŞİMŞEK)
  20: { crate: ['crateWall'], poolW: { army: 4, cannon: 2 }, obs: ['rock', 'logs'], look: 'army' },   // Yeti Kralı
  21: { terrain: 'bowl', crate: ['crateLine'], poolW: { mush: 3, patch: 1 }, featured: 'domino', obs: ['logs', 'icicle', 'rock'], look: 'forest' },   // Beyaz Orman: pine dominoes in a dense forest
  22: { crate: ['crateLine', 'iceWall'], poolW: { patch: 3, ramp: 1 }, obs: ['crev', 'fence', 'lake'] },   // Sisli Geçit
  23: { crate: ['crateLine'], poolW: { town: 6, army: 2 }, obs: ['fence', 'wall'], look: 'city' },   // Şehir Eteği (ŞİMŞEK)
  24: { crate: ['crateLine', 'crateWall'], poolW: { golden: 3, ramp: 2 }, obs: ['rock', 'groomer', 'lake'], look: 'gold' },   // Çığ Yolu (HAZİNE)
  25: { crate: ['crateWall'], poolW: { cannon: 4, golden: 1 }, featured: 'army', keep: ['cannon'], obs: ['wall', 'rock'], look: 'army' },   // Robot Ordusu: an army every stage, cannons
  26: { crate: ['crateLine'], poolW: { rival: 4, ramp: 2, mush: 1 }, obs: ['groomer', 'fence', 'crev'] },   // İkiz Çığ
  27: { terrain: 'canyon', crate: ['iceWall'], poolW: { ramp: 2, patch: 1 }, obs: ['rock', 'wall', 'crev'], look: 'rocks' },   // Kayalık Duvar: rock, wall and crevasse only
  28: { crate: ['crateLine', 'crateWall'], poolW: { town: 6, army: 1 }, towns: 2, obs: ['fence', 'wall', 'groomer'], look: 'city' },   // Gökdelen Vadisi: a city carpet under skyscrapers
  29: { terrain: 'drop', crate: ['crateLine'], poolW: { ramp: 4, mush: 1 }, obs: ['rock', 'icicle', 'crev'], look: 'rocks' },   // Dağ Devi (ŞİMŞEK)
  30: { crate: ['iceWall', 'crateWall'], poolW: { cannon: 3, army: 2 }, obs: ['icicle', 'lake'], look: 'ice' },   // Kış Kralı
  31: { crate: ['iceWall'], poolW: { bridge: 3, patch: 2 }, obs: ['lake', 'crev', 'icicle'], look: 'ice' },   // Buzul Kapısı
  32: { crate: ['crateLine'], poolW: { ramp: 3, mush: 2 }, obs: ['fence', 'logs', 'groomer'] },   // Fırtına Gözü (BOWLİNG)
  33: { crate: ['crateLine', 'crateWall'], poolW: { golden: 5, mush: 1 }, obs: ['logs', 'fence'], look: 'gold' },   // Altın Vadi (HAZİNE)
  34: { terrain: 'plateau', crate: ['iceWall', 'crateLine'], poolW: { golden: 2, patch: 2 }, obs: ['icicle', 'crev', 'lake'], look: 'ice' },   // Kristal Zirve
  35: { crate: ['crateWall'], poolW: { army: 4, cannon: 3 }, obs: ['logs', 'rock', 'icicle'], look: 'army' },   // Zirve Bekçisi
  36: { crate: ['crateLine'], poolW: { patch: 3, ramp: 2 }, obs: ['lake', 'fence'], look: 'ice' },   // Kutup Işığı (BOWLİNG)
  37: { terrain: 'canyon', crate: ['crateLine'], poolW: { ramp: 4, army: 1 }, obs: ['groomer', 'fence', 'wall'] },   // Şimşek Geçidi (ŞİMŞEK)
  38: { crate: ['crateWall', 'crateLine'], poolW: { golden: 5, ramp: 1 }, obs: ['rock', 'logs'], look: 'gold' },   // Hazine Dağı (HAZİNE)
  39: { crate: ['crateLine', 'crateWall', 'iceWall'], poolW: { army: 2, ramp: 2 }, obs: ['rock', 'wall', 'crev', 'groomer'], look: 'city' },   // Son Eşik
  40: { crate: ['crateWall', 'iceWall'], poolW: { army: 4, cannon: 3 }, obs: ['wall', 'rock', 'icicle'], look: 'army' },   // ÇIĞIN EFENDİSİ
  41: { crate: ['crateLine'], poolW: { ramp: 2, mush: 2, golden: 1 }, obs: ['rock', 'fence', 'logs'], look: 'forest' },   // Bulut Kapısı
  42: { crate: ['crateLine', 'crateWall'], poolW: { town: 4, mush: 2 }, obs: ['fence', 'logs'], look: 'forest' },   // Serender Yolu
  43: { crate: ['crateLine', 'crateWall'], poolW: { golden: 4, ramp: 1 }, obs: ['rock', 'logs'], look: 'gold' },   // Yayla Hazinesi (HAZİNE)
  44: { terrain: 'bowl', crate: ['crateLine'], poolW: { bridge: 2, patch: 2, ramp: 1 }, obs: ['rock', 'wall', 'crev'], look: 'rocks' },   // Kemer Köprü
  45: { crate: ['crateWall'], poolW: { army: 3, cannon: 2 }, obs: ['rock', 'logs', 'fence'], look: 'forest' },   // Bulutların Yetisi
  46: { crate: ['crateLine'], poolW: { mush: 2, golden: 2, ramp: 1 }, obs: ['rock', 'fence'] },   // İlk Basamak
  47: { crate: ['crateLine', 'iceWall'], poolW: { patch: 2, ramp: 2 }, obs: ['crev', 'rock', 'lake'], look: 'rocks' },   // Buharlı Yamaç
  48: { crate: ['iceWall', 'crateLine'], poolW: { ramp: 3, golden: 1 }, obs: ['icicle', 'rock'], look: 'ice' },   // Beyaz Şelale
  49: { crate: ['crateWall', 'crateLine'], poolW: { town: 4, army: 1 }, obs: ['lake', 'fence', 'groomer'] },   // Sıcak Göller
  50: { crate: ['crateWall', 'iceWall'], poolW: { army: 4, cannon: 2 }, obs: ['rock', 'wall', 'icicle'], look: 'army' },   // Pamuk Golemi
  51: { crate: ['crateLine'], poolW: { patch: 2, ramp: 2, mush: 1 }, obs: ['rock', 'fence', 'crev'], look: 'ice' },   // Akıntı Başı
  52: { crate: ['crateLine', 'crateWall'], poolW: { town: 4, ramp: 1 }, obs: ['fence', 'wall', 'logs'], look: 'city' },   // İskele Yolu
  53: { crate: ['iceWall', 'crateLine'], poolW: { patch: 3, golden: 1 }, obs: ['lake', 'icicle', 'rock'], look: 'ice' },   // Sis Düdüğü
  54: { terrain: 'canyon', crate: ['iceWall'], poolW: { bridge: 3, ramp: 2 }, obs: ['crev', 'lake', 'wall'], look: 'ice' },   // Buz Kanalı
  55: { crate: ['crateWall'], poolW: { army: 3, cannon: 2 }, obs: ['rock', 'icicle', 'logs'], look: 'army' },   // Boğazın Bekçisi
  56: { crate: ['crateLine'], poolW: { golden: 2, ramp: 2, mush: 1 }, obs: ['rock', 'logs'] },   // Son Vagon
  57: { crate: ['crateLine', 'crateWall'], poolW: { golden: 4, ramp: 1 }, obs: ['fence', 'rock'], look: 'gold' },   // Telgraf Hattı (HAZİNE)
  58: { crate: ['crateLine', 'crateWall'], poolW: { army: 2, town: 2 }, obs: ['groomer', 'logs', 'wall'] },   // Kömür Katarı
  59: { terrain: 'plateau', crate: ['crateWall', 'crateLine'], poolW: { ramp: 3, patch: 1 }, obs: ['crev', 'fence', 'rock'], look: 'rocks' },   // Makas Başı
  60: { crate: ['crateWall', 'iceWall'], poolW: { army: 4, golden: 2 }, obs: ['rock', 'wall', 'icicle'], look: 'army' },   // SON İSTASYON
};

const round10 = (v) => Math.round(v / 10) * 10;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// radius of a plain crate on a mountain whose plan radius is pr (capped: crates stay crates, the ball sweeps them anyway)
export const crateRadius = (pr) => clamp(0.55 * pr, 0.3, Math.max(3.4, 0.5 * pr));   // (capped near 3.4 m until the plan ball passes ~8 m: then a crate grows with it, so late crates are not specks)
export function fmtD(d) {
  if (d >= 10) return String(Math.round(d));
  const r = (Math.round(d * 10) / 10).toFixed(1).replace(/\.0$/, '');
  return getLang() === 'en' ? r : r.replace('.', ',');   // (decimal comma in Turkish, point in English)
}

// ÇIĞ SONSUZ as a journey: every ENDLESS_BAND m of rolling (counted from the start the player earned) is the next sky band, with a milestone gate + chest
export const ENDLESS_BAND = 1000;
export const ENDLESS_BANDS = [{ id: 'dawn', name: 'Şafak Köyü' }, { id: 'canyon', name: 'Kanyon' }, { id: 'nightcity', name: 'Gece Şehri' }, { id: 'volcano', name: 'Yanardağ Külü' }, { id: 'sakura', name: 'Sakura' }, { id: 'neon', name: 'Neon' }, { id: 'space', name: 'Uzay' }];
// the endless start radius a player has earned: half the r0 of the highest band (5 mountains) they cleared, so a cleared player skips the penguin phase
export function cigEndlessStartR(save) {
  const c = (save && typeof save.cigCleared === 'function' ? save.cigCleared() : 0) | 0;
  return c < 1 ? CFG.startR : Math.max(CFG.startR, 0.5 * dagPlan(5 * Math.floor((Math.min(c, 40) - 1) / 5) + 1).r0);   // (capped at 40: the bands after it are sized smaller, effN)
}

// ------------------------------------------------------------------------------------------------ plan helpers
// the radius the plan expects at distance d: log-linear from r0 (start) to rEnd (final gate)
export function planAt(P, d) {
  const t = clamp(d / P.dF, 0, 1);
  return P.r0 * Math.pow(P.rEnd / P.r0, t);
}
// d ln(r) / d d
export function planSlope(P, d) {
  return d < P.dF ? Math.log(P.rEnd / P.r0) / P.dF : 0;
}
// track half width at d, from the precomputed transitions (the world uses the same list)
export function planHw(P, d) {
  let hw = P.hw0;
  const T = P.widths;
  for (let i = 0; i < T.length; i++) {
    const t = T[i];
    if (d <= t.d0) break;
    if (d >= t.d1) hw = t.to;
    else { const u = (d - t.d0) / (t.d1 - t.d0); hw = t.from + (t.to - t.from) * u * u * (3 - 2 * u); break; }
  }
  return hw;
}

// TERRAIN (no uphill but a bowl's way out, <= 0.25 over the grade): the plan's landforms as a height offset on the slope (world.baseY). drop: the ground falls h over [d0, d1] (steep at the lip, the
// ball flies off it: cigplus), plateau: a near-flat shelf (rises h against the grade), bowl: a dip of h and back, canyon: walls close in (P.widths),
// town: the slope eases to almost level over a metres (k = what it takes off the grade), the hill behind the finish rises mh
// (its own function: terrainAt runs hundreds of times a frame and must stay small enough to be inlined, or every call allocates its result)
function townRise(t, d) {
  const x = Math.min(d, t.d1) - t.d0, m = clamp((d - t.m0) / t.ml, 0, 1);
  return t.k * (x < t.a ? x * x / (2 * t.a) : x - t.a / 2) + t.mh * m * m * (3 - 2 * m);
}
export function terrainAt(P, d) {
  const T = P.terrain;
  let y = 0;
  for (let i = 0; i < T.length; i++) {
    const t = T[i];
    if (d <= t.d0) break;
    if (t.type === 'town') { y += townRise(t, d); continue; }
    const u = d >= t.d1 ? 1 : (d - t.d0) / (t.d1 - t.d0);
    if (t.type === 'drop') y -= t.h * (1 - (1 - u) * (1 - u));
    else if (t.type === 'plateau') y += t.h * u * u * (3 - 2 * u);
    else if (t.type === 'bowl') { const s = Math.sin(Math.PI * u); y -= t.h * s * s; }
  }
  return y;
}

// ------------------------------------------------------------------------------------------------ the generator
const cache = new Map();

export function dagPlan(n, opts = {}) {
  n = clamp(Math.round(Number.isFinite(n) ? n : 1), 1, DAG_COUNT);
  const daily = !!opts.daily;
  const assist = opts.assist ? 1 : 0;
  const key = `${n}|${daily ? opts.seed >>> 0 : ''}|${assist}|${opts.kabus && !daily ? 'k' : ''}`;
  let P = cache.get(key);
  if (!P) {
    P = build(n, daily, assist, opts);
    if (cache.size > 160) cache.clear();   // (every mountain, plain and assisted, fits)
    cache.set(key, P);
  }
  return P;
}

// KABUS (after town 40): the same 40 mountains replayed with a seeded mutator (a modifier twist, double coins), tighter gates and chase,
// a higher town share for star 2 and a 4th star, the crown (P.crown, evalCrown: 3 stars and not a single hit), saved by meta.addKabusCrown
export const KABUS_TOWN_NEED = 0.85;
const KABUS_MODS = ['wind', 'fog', 'rush', 'night', 'polar', 'gale'];
export const kabusPlan = (n) => dagPlan(n, { kabus: true });
export const evalCrown = (P, st) => !!(P.crown && evalStars(P, st).every(Boolean) && (st.hits | 0) === 0);

function build(n, daily, assist, opts) {
  const L = CFG.lvl;
  const e = effN(n);
  const kabus = !daily && !!opts.kabus;
  const seed = daily ? (opts.seed >>> 0) || 1 : ((Math.imul(n, 2654435761) ^ (kabus ? 0x6b4b5553 : 0x9e3779b9)) >>> 0);
  const rng = makeRng(seed);
  const boss = !daily && n % 5 === 0;
  const bossArena = boss && L.bossArena;
  const bossId = boss ? BOSS_IDS[n] || 'yeti' : null;
  const bigBoss = boss && n % 10 === 0;   // PATRON SEVİYESİ: every 10th mountain is a grand boss (bigger reward)
  const sp = SPECIALS[daily ? DAILY_SPECIAL[(seed >>> 0) % DAILY_SPECIAL.length] : SPECIAL_AT[n]] || null;
  const kmod = kabus ? MODS.find((m) => m.id === KABUS_MODS[seed % KABUS_MODS.length]) : null;
  const mod0 = sp && !boss ? sp : daily ? null : kmod || MODS[Math.floor((n - 1) / 5)] || null;
  const treasure = !!mod0 && mod0.id === 'treasure', blitz = !!mod0 && mod0.id === 'blitz', bowling = !!mod0 && mod0.id === 'bowling';
  const mod = mod0 && boss && mod0.twist && mod0.id !== 'rush' ? null : mod0;   // (boss mountains stay a clean size duel)
  const S = 2 + Math.floor(e / 7);
  // BOWLİNG: one ball every ROLL_EVERY s while you are inside the stretch; the reserved length is ~70 % of what the ball covers meanwhile (speed ~ 28 + 3.2 n m/s, fitted to the bot; the last balls may roll past the stretch)
  const rollN = 4 + (e >= 20 ? 1 : 0) + (e >= 30 ? 1 : 0), rollLen = Math.min(320, Math.max(150, Math.round(0.7 * rollN * ROLL_EVERY * (28 + 3.2 * e))));
  const ters = !daily && !boss && n >= 7 && n <= 40 && n % 7 === 0;   // TERS ÇIĞ: the avalanche runs ahead, you chase it
  const tNom = Math.min(90, Math.round(45 + 1.5 * (e - 1)) + (boss ? 8 : 0));
  const townSecs = boss ? 0 : n >= 3 && !blitz ? 14 : n <= 2 ? 11 : TOWN_SECS;   // (boss mountains end with the PATRON, not a town; DAĞ 3+ get a longer town, the lead on the avalanche decides how much of it you get: cigplus G.townT)
  // par = ~1.3 x the bot's finish time (noise 0.5 / latency 0.3 wins in about 28 + 0.55 n s, flat ~45 s from DAĞ 31 up): the bot lands at 0.7-0.87 of par
  const par = blitz ? blitzPar(n) : Math.round(1.3 * Math.min(45, 28 + 0.55 * e) * (kabus ? 0.92 : 1));
  const speedK = L.speedK0 + L.speedKStep * (e - 1);
  // (DAG 31+: slower size growth; the world's props / tiers were only ever tuned up to DAG 30's ~33 m radius)
  const rEnd = 1.8 * Math.pow(1.105, Math.min(e, 30) - 1) * (1 + 0.035 * Math.max(0, e - 30));
  const r0 = n <= 4 ? CFG.startR : Math.max(CFG.startR, rEnd / 3.2);
  const rCap = (n <= 5 ? L.capKEarly : L.capK) * rEnd;   // (DAĞ 1-5 teach: growing feels free)
  const base = round10(L.lenK * tNom * speedK * (18 + 6 * Math.sqrt(Math.sqrt(r0 * rEnd))));
  const Ut = rEnd * (e <= 5 ? 1.5 : blitz ? 1.15 : e <= 15 ? 1.2 : 1.4);
  // (DAĞ 1-11: at most 95 ball radii long, a long street of small houses was specks on a rug; DAĞ 29+: at least 24, a blitz 19: room for rows of towers)
  const townLen = !townSecs ? 0 : round10(clamp(townSecs * base / tNom, e >= 29 ? (blitz ? 19 : 24) * rEnd : 0, e <= 11 ? 95 * rEnd : 1e9));
  const length = base + townLen;
  const dF = base - L.finalPad;
  // (DAĞ 36+: +0.02 a mountain past the 1.2 cap, the bot cleared DAĞ 38 / 40 gates at 1.44-1.51x; KABUS already has its +0.05)
  const gateK = (n === 1 ? 0.72 : n === 3 && !daily && !kabus ? 1.1 : n === 4 && !daily && !kabus ? 1 : n < 6 ? 0.78 + 0.0028 * (n - 2) : Math.min(1.2, 1.0 + 0.006 * (e - 6)) + (kabus ? 0 : 0.02 * Math.max(0, e - 35))) - (assist ? 0.04 : 0) + (kabus ? 0.05 : 0) + (!daily && !kabus && regionOf(n).rule === 'twin' ? 0.11 : 0);   // (the twin eats for you: its gates ask for more)
  const star2K = 1 + 0.005 * (e - 1);
  const hw0 = hwFor(r0);

  const P = {
    n, e, id: (kabus ? 'kabus' : 'dag') + n, label: daily ? 'GÜNÜN DAĞI' : (kabus ? 'KABUS ' : 'DAĞ ') + n, name: daily ? 'Günün Dağı' : NAMES[n - 1], seed, daily, kabus,
    ters, boss, bossId, bigBoss, mod, coinK: (mod && mod.coinK ? mod.coinK : 1) * (kabus ? 2 : 1), bossHits: boss ? 6 + Math.floor(e / 5) : 0,
    speedK, tNom, par, r0, rEnd, rCap, tierStart: tierOf(r0), tierCap: tierOf(rEnd), hw0, length, dF, S,
    gateK, star2K, r2: star2K * rEnd, feedMul: n <= 2 ? 1.3 : 1, meltMul: n <= 2 ? 0.7 : n <= 5 ? 0.85 : 1, assist,
    gates: [], finale: null, town: null, townLen, items: [], widths: [], terrain: [], chase: null, twist: null, mech: [], intro: null,
    crates: { total: 0, gold: 0, target3: 0 }, stars: [],
  };
  if (daily && opts.dailyNo) P.label = 'GÜNÜN DAĞI #' + opts.dailyNo;

  // ---- barrier gates (the last one is the final: wall / big gate / locked boss gate)
  for (let i = 0; i < S; i++) {
    const last = i === S - 1;
    const d = last ? dF : Math.round(L.firstGate + (dF - L.firstGate) * Math.pow((i + 1) / S, L.gateExp));
    const need = gateK * planAt(P, d);
    let kind = 'gate', skin = 'ice';
    if (last) {
      kind = bossArena ? 'boss' : 'final';
      skin = boss ? 'big' : (n % 2 ? 'wall' : 'big');
    }
    // (boss gate without an arena: a plain big gate, a bit easier than the plan)
    const minR = ters ? 0.3 * need : boss && !bossArena && last ? 0.86 * rEnd : need;
    P.gates.push({ i, d, minR, kind, skin });
  }
  const fg = P.gates[S - 1];
  P.finale = { kind: bossArena ? 'boss' : (n % 2 ? 'wall' : 'gate'), d: dF, minR: fg.minR };
  // KASABA (PLAN_V3 5): after the final gate the course runs through the mountain's town; R = the size that broke the gate (TERS: the plan ball, its gate is only 0.3 of that), min = the final gate's size, every building is at most 1.3 R (smashable even by a ball that cracked the gate)
  if (townLen) P.town = { d0: dF + 24, d1: length - 8, R: ters ? Math.max(fg.minR, 0.72 * rEnd) : fg.minR, min: fg.minR, need: kabus ? KABUS_TOWN_NEED : TOWN_NEED, name: daily ? 'Günün Kasabası' : (TOWNS[Math.floor((n - 1) / 5)]?.[(n - 1) % 5] || NAMES[n - 1]) + ' Kasabası' };
  // BÜYÜK GEL, ÇOK YIK: the town is a size ladder sized from the plan's end ball Rb (world.placeFinaleTown); each landmark is the ball radius that smashes it (building radius = need x smashRatio)
  if (P.town) {
    P.town.theme = townTheme(n);
    P.town.Ut = Ut;   // the ball that usually arrives: the scale of the valley, its terraces and the skyline, and of the town until the real ball is close
    P.town.Umax = rEnd * (n <= 5 ? 2 : blitz ? 1.25 : 1.55);   // the biggest ball the town grows with
    P.town.pace = blitz || ters ? 1 : +clamp(townLen / (n <= 2 ? 11 : 12) / (base / tNom), 0.55, 1).toFixed(3);   // share of the normal speed inside the town (cigplus targetSpeed): time to see it fall
  }
  if (P.boss) P.village = { theme: townTheme(n), name: 'PATRON köyü' };   // 8-10 houses round the arena: every mountain ends with something to smash (world.placeBossVillage)
  if (P.town) { const Rb = P.town.Rb = rEnd * (n <= 2 ? 0.85 : 1); P.town.lmk = [{ icon: '🏠', name: 'EV', r: TOWN_LAD.ev * Rb }, { icon: '🏨', name: 'OTEL', r: TOWN_LAD.otel * Rb }, { icon: '🕰️', name: 'KULE', r: TOWN_LAD.kule * Rb }].concat(n >= 3 ? [{ icon: '🏰', name: 'KALE', r: TOWN_LAD.kale * Rb }] : []); }
  // PATRON: a fixed size (radius) from the plan. Ball >= it at contact: swallow it; smaller: crash. It is also the finish barrier's
  // requirement (the boss IS the barrier), so the HUD chip shows it. Fair: a bit under a normal final gate at that distance.
  P.bossNeedR = boss ? Math.round((BOSS_K + 0.02 * Math.floor((e - 1) / 10)) * fg.minR * 20) / 20 : 0;
  if (n === 5 && bossArena && !daily && !kabus) { P.bossNeedR = Math.round(1.72 * rEnd * 20) / 20; P.r2 = 1.1 * P.bossNeedR; }   // (the first PATRON: straight-line food ends ~4.3 m radius, a steering ball reaches the cap ~5.9)
  if (bossArena) fg.minR = P.finale.minR = P.bossNeedR;
  P.bossR = P.bossNeedR || 1.7 * rEnd + 1;   // the boss model is exactly the size you need

  // ---- pace: chase, twist, mechanics, intro
  if (ters) P.chase = { ters: true, t0: 3, gap0: 55, k: 0.82, clamp: 1 };
  else if (n >= 3) {
    let k = Math.min(0.78, 0.42 + 0.012 * (e - 3)), gap0 = Math.max(70, 120 - 1.5 * (e - 3)) + (n === 4 || n === 5 ? 15 : 0);   // (DAĞ 3-5: a ball that only rolls still reaches its town ~55-75 m ahead; DAĞ 3 gets there by pace, its idle gap was 95)
    if (e >= 26) { k += 0.04; gap0 -= 10; }
    if (assist) gap0 += 20;
    if (kabus) { k = Math.min(0.9, k + 0.04); gap0 -= 10; }
    if (blitz) { k = Math.min(0.9, k + 0.1); gap0 = Math.max(60, gap0 - 15); }
    const gapEnd = blitz ? 0 : e >= 26 ? 52 : e >= 10 ? 60 : 70;   // pressure gap: the wall closes in to ~gapEnd m by the town and stays in view (not in blitz: its k is already 0.9, the extra pull made the bot lose dag37)
    // pace (not blitz): the wall runs at pace x the PLAN ball's speed (cigplus _chase); a real ball rolls 1.1-1.45x faster (idle .. greedy, sim), so a ball that only rolls loses ~50 m of its lead by the town, a hungry one keeps it
    P.chase = { t0: 6, gap0, gapEnd, k, clamp: 1.35, pace: n <= 5 ? 1.15 + 0.025 * n + (n === 3 ? 0.14 : 0) : n <= 15 ? Math.min(1.4, 1.1 + 0.02 * e) : 1.15 };   // (DAĞ 16+: a smaller gap0, more hazards and no free second chance already press; 1.45 there lost the perfect bot one late hit)
  }
  // modifier twist: not on boss mountains (they stay a clean size duel) except the existing late-game rush
  P.twist = mod && mod.twist && !boss ? mod.twist : e >= 26 ? 'rush' : null;
  // the region's one rule (cigrules.js). Daily mountains are plain: their seeds stay as they were
  P.rule = daily ? null : regionOf(n).rule;
  P.gust = P.rule === 'gust' || (!daily && n === 18);
  P.ribbon = !daily && n === 36;
  P.gravK = P.rule === 'lowg' ? 1 / 1.6 : 1;   // air time x1.6
  for (const m in MECH_AT) if (MECH_AT[m] <= n) P.mech.push(m);
  if (!daily && !kabus) P.intro = INTRO[n] || null;

  // ---- track width: every stage the slope widens to what the plan's ball needs, finished 30 m before the gate
  {
    let from = hw0, tier = tierOf(r0);
    for (let i = 0; i < S; i++) {
      const gd = P.gates[i].d;
      const planR = planAt(P, gd);
      const to = hwFor(planR);
      const d0 = i === 0 ? 80 : P.gates[i - 1].d + 24;
      const blend = Math.min(Math.max(60, 6 * planR), gd - 30 - d0);
      if (to > from * 1.02 && blend > 20) {
        const t = tierOf(planR);
        P.widths.push({ d0, d1: d0 + blend, from, to, tier: t, scale: Math.max([1, 1.3, 1.75, 2.3, 3][Math.min(t, 4)], planR / 3.3) });
        from = to; tier = t;
      }
    }
    P.tierEnd = tier;
    // the town's own valley: the ball straight down the street clips houses on both sides and the outer columns are a swerve away.
    // DAĞ 30+: past the final gate it opens 1.5x for the megacity (a ~60 m ball on a 4-ball-wide chute saw only two rock walls)
    const lw = P.widths[P.widths.length - 1] || { to: hw0, tier, scale: 1 };
    if (townLen && e >= 30) P.widths.push({ d0: dF + 4, d1: dF + 4 + Math.max(60, Math.min(160, townLen * 0.2)), from: lw.to, to: Math.round(1.5 * lw.to), tier: lw.tier, scale: lw.scale });
    else if (townLen) P.widths.push({ d0: dF + 4, d1: dF + 44, from: lw.to, to: +Math.max(9.5, 4.9 * Ut).toFixed(1), tier: lw.tier, scale: lw.scale });
  }
  makeTerrain(P, n, seed, daily, boss);
  // the valley floor: the slope levels out in front of the town (the rows stack up the screen instead of dropping away) and ends in a hill with the monument
  if (townLen) P.terrain.push({ type: 'town', d0: dF - 55, d1: length + 7 * Ut, h: 0, a: Math.max(60, 3 * Ut), k: 0.23, m0: length + 0.6 * Ut, ml: 2.6 * Ut, mh: 1.7 * Ut });

  // ---- stage content
  const power = makePowerBag(n, rng);
  const regions = [];
  for (let i = 0; i < S; i++) {
    const a = i === 0 ? 120 : P.gates[i - 1].d + 40;
    const b = P.gates[i].d - L.gatePre - 30;
    regions.push([a, b]);
  }
  const items = [];
  const hand = !daily ? HAND[n] : null;
  const sig = P.sig = !daily ? SIG[n] || null : null, kindsUsed = new Set();   // (MAX_KINDS: openers + pool kinds of this mountain)
  let townsPlaced = 0;
  const landmark = !daily && LANDMARKS[n];
  let rivalPlaced = false, townPlaced = false, bridgePlaced = landmark?.kind === 'bridge';
  let lastKind = '';
  let crateCycle = (n + 1) % 3;
  // ÇIĞ ENGELLERİ (cigobs.js): obsCount(n) hazards share the stages by length and are packed like any other part (so they always fit); own random
  // stream. DAĞ 2-3 teach with one or two; the DAĞ where a kind first appears starts with it; the same kind never follows itself.
  const orng = makeRng((seed ^ 0x0b57ac1e) >>> 0), obsAll = Object.keys(OBS_AT).filter((k) => OBS_AT[k] <= n), obsFresh = obsAll.find((k) => OBS_AT[k] === n);
  const obsAvail = sig && sig.obs ? obsAll.filter((k) => sig.obs.includes(k) || k === obsFresh) : obsAll;   // (a signature keeps the hazards on theme)
  const obsStage = regions.map(() => 0);
  {
    const cnt = obsCount(e), live = regions.map((r, i) => (bossArena && i === S - 1 ? 0 : Math.max(0, r[1] - r[0]))), tot = live.reduce((a, v) => a + v, 0) || 1;
    let acc = 0, given = 0;
    live.forEach((v, i) => { acc += v; const upto = Math.round((cnt * acc) / tot); obsStage[i] = upto - given; given = upto; });
  }
  let obsBag = [], obsLast = '', obsMade = 0;
  const obsKind = () => {
    if (!obsMade++ && obsFresh) return (obsLast = obsFresh);
    if (!obsBag.length) { obsBag = obsAvail.slice(); for (let q = obsBag.length - 1; q > 0; q--) { const j = (orng.next() * (q + 1)) | 0; [obsBag[q], obsBag[j]] = [obsBag[j], obsBag[q]]; } }
    // a kind never follows itself, and a hazard with a set safe side (wall gap / crack / fence) never follows a groomer: the groomer's free side is luck
    const bad = (k) => k === obsLast || (obsLast === 'groomer' && (k === 'wall' || k === 'crev' || k === 'fence'));
    let qi = obsBag.length - 1;
    if (bad(obsBag[qi])) qi = Math.max(0, obsBag.findIndex((k) => !bad(k)));
    return (obsLast = obsBag.splice(qi, 1)[0]);
  };
  // steering hazards (an 'obst' or an ice wall) stay >= 1.5 s apart at the speed the mountain is rolled at (cigobs.js obsLen: 22 + 3.4 n m/s), and so does a shrink pad before an ice wall
  const hzGap = 1.5 * (22 + 3.4 * e), hzOff = (p) => (p.kind === 'obst' ? 14 : p.kind === 'iceWall' ? 10 : -1);   // (where in its slot the hazard sits: obsItem's at, the ice wall's at). A lake's rock waits at its slot end (cigobs.js), met still sliding off the ice: the next hazard is spaced from there + 0.4 s
  let lastHz = -1e9;
  for (let i = 0; i < S; i++) {
    const [a, b] = regions[i];
    const arenaStage = bossArena && i === S - 1;
    let parts = [];
    if (arenaStage) {
      parts.push({ kind: 'arena', len: 100, start: dF - 170, boss: bossId });
    } else if (hand && hand[i]) {
      for (const tok of hand[i]) {
        const gold = tok.endsWith('*');
        const kind = KIND_OF[gold ? tok.slice(0, -1) : tok];
        if (kind === 'arena') continue;
        parts.push({ kind, len: RES[kind], gold: gold ? 1 : 0 });
        if (kind === 'rival') rivalPlaced = true;
        if (kind === 'town') townPlaced = true;
      }
    } else {
      const k = e < 7 ? 2 : e < 20 ? 3 : 4;
      if (n >= 2) {
        let kind = 'crateLine';
        if (sig && sig.crate) { kind = sig.crate[crateCycle % sig.crate.length]; crateCycle++; }
        else if (n >= 6) { kind = ['crateLine', 'crateWall', 'iceWall'][crateCycle % 3]; crateCycle++; }
        kindsUsed.add(kind);
        parts.push({ kind, len: RES[kind], gold: 0 });
        lastKind = kind;
        if (treasure) { const k2 = kind === 'crateWall' ? 'crateLine' : 'crateWall'; parts.push({ kind: k2, len: RES[k2], gold: 0 }); lastKind = k2; kindsUsed.add(k2); }
      }
      const used = {};
      const wOf = (e) => (sig && sig.poolW ? sig.poolW[e[0]] || 0 : e[1]);   // (a signature names its pool: anything it leaves out is never rolled)
      while (parts.length < k) {
        let ok = POOL.filter((e) => e[2] <= n && wOf(e) > 0 && e[0] !== lastKind && (used[e[0]] || 0) < e[3]
          && !(e[0] === 'rival' && rivalPlaced) && !(e[0] === 'town' && townPlaced) && !(e[0] === 'bridge' && (bridgePlaced || i % 2 === 1))
          && !(e[0] === 'cannon' && (used.cannon || 0) >= (n >= 16 ? 2 : 1)));
        if (kindsUsed.size >= MAX_KINDS) ok = ok.filter((e) => kindsUsed.has(e[0]));
        if (!ok.length) break;
        let tot = 0;
        for (const e of ok) tot += wOf(e);
        let roll = rng.next() * tot, pick = ok[ok.length - 1];
        for (const e of ok) { roll -= wOf(e); if (roll <= 0) { pick = e; break; } }
        const kind = pick[0];
        used[kind] = (used[kind] || 0) + 1;
        lastKind = kind;
        kindsUsed.add(kind);
        if (kind === 'rival') rivalPlaced = true;
        if (kind === 'town' && ++townsPlaced >= ((sig && sig.towns) || 1)) townPlaced = true;
        if (kind === 'bridge') bridgePlaced = true;
        parts.push({ kind, len: RES[kind], gold: 0, featured: !!(sig && sig.keep && sig.keep.includes(kind)) || undefined });
      }
    }
    // DOMİNO ÇAM: one pine row per mountain from DAĞ 2 (a signature's featured part: one every stage, never dropped by the packer)
    if (!arenaStage && n >= 2 && i === Math.min(2, S - 1) && !(sig && sig.featured === 'domino')) parts.unshift({ kind: 'domino', len: RES.domino });
    if (!arenaStage && sig && sig.featured) parts.unshift({ kind: sig.featured, len: RES[sig.featured], featured: true });
    if (!arenaStage && !daily && n >= 3 && landmark?.kind !== 'statues' && i === Math.min(1, S - 1)) parts.unshift({ kind: 'statues', len: RES.statues });
    // KARDAN ADAM TAHTI: a toppled-snowman tower in a side area (from DAĞ 3, never boss / TERS mountains)
    if (!arenaStage && !daily && !boss && !ters && n >= 3 && landmark?.kind !== 'throne' && i === Math.min(2, S - 1)) parts.unshift({ kind: 'throne', len: RES.throne });
    // GİZLİ KAR TÜNELİ: a cracked ice wall at the slope edge (about one per mountain, from DAĞ 4)
    if (!arenaStage && n >= 4 && landmark?.kind !== 'secret' && i === Math.min(1, S - 1)) parts.unshift({ kind: 'secret', len: RES.secret });
    if (landmark && landmark.stage === i) {
      const { kind, count, len } = landmark;
      const part = { kind, len: len || RES[kind], featured: true };
      if (count) part.count = count;
      if (kind === 'statues' || kind === 'bridge') {
        // A steering challenge gets its own run-out after the stage hazards.
        parts = parts.filter((p) => p.kind === 'crateLine' || p.kind === 'crateWall');
        parts.push(part);
      } else if (n === 4) parts.push(part);
      else parts.unshift(part);
    }
    // BOWLİNG: a rolling-balls stretch in every stage after the first (first in the list = the last one the packer drops)
    if (!arenaStage && bowling && i >= 1) parts.unshift({ kind: 'rollers', len: rollLen, count: rollN, gold: 0 });
    for (let q = 0; q < obsStage[i]; q++) { const k = obsKind(); parts.splice(Math.min(parts.length, 1 + 2 * q), 0, { kind: 'obst', k, len: obsLen(k, e) }); }
    // an ice wall goes behind the stage's hazards, not in front of one: a hazard's slot ends in a run-out, the ice wall's does not (no 1.5 s to steer).
    // (the mountain's first part stays first: a hazard never opens the course)
    for (let q = i ? 0 : 1, lo = parts.map((p) => p.kind).lastIndexOf('obst'); q < lo; q++) if (parts[q].kind === 'iceWall') { parts.splice(lo, 0, parts.splice(q, 1)[0]); q--; lo--; }
    if (!arenaStage) {
      // a power-up after the first part, an extra strip in the middle of later stages
      if (n >= 2 && parts.length) parts.splice(Math.min(1, parts.length), 0, { kind: 'pickup', len: RES.pickup, power: power() });
      if (n >= 9 && parts.length > 2) parts.splice(Math.ceil(parts.length / 2), 0, { kind: 'strip', len: RES.strip, extra: 1 });
      // pack them one after the other inside [a, b]; what does not fit is dropped (power-up / strip first, then from the end)
      // lay the parts out from a + lead with `gap` between them; m: a steering hazard is pushed to >= hzGap after the previous one (this stage's or an earlier one's)
      const lay = (lead, gap, m, put) => { let cur = a + lead, last = lastHz; for (const p of parts) { const o = hzOff(p); if (o >= 0 && m) cur = Math.max(cur, last + hzGap - o); if (put) p.start = Math.round(cur); if (o >= 0) last = cur + (p.k === 'lake' ? OBS_LEN.lake + hzGap / 4 : o); cur += p.len + gap; } return { end: cur - gap, last }; };
      const total = () => parts.reduce((s, p) => s + p.len, 0) + GAP * (parts.length - 1);
      while (parts.length > 1 && total() > b - a) {
        let idx = -1;
        for (let q = parts.length - 1; q >= 0; q--) if (parts[q].kind === 'pickup' || parts[q].kind === 'strip') { idx = q; break; }
        if (idx < 0) for (let q = parts.length - 1; q >= 0; q--) if (!parts[q].featured && OBS_SOFT.includes(parts[q].kind)) { idx = q; break; }   // (the hazards come before the nice-to-have parts, never before crates / bowling balls / gates)
        if (idx < 0 && parts.some((p) => p.featured)) idx = parts.findIndex((p) => !p.featured && p.kind !== 'obst');
        if (idx < 0) for (let q = parts.length - 1; q >= 0; q--) if (parts[q].kind === 'obst') { idx = q; break; }
        if (idx < 0) for (let q = parts.length - 1; q >= 0; q--) if (parts[q].kind !== 'fork') { idx = q; break; }
        if (idx < 0) idx = parts.length - 1;
        parts.splice(idx, 1);
      }
      // the spacing never costs a part (the per-mountain budgets; dropping power-ups for it cost the bot its shields): a stage too full for it is packed plainly
      const m = lay(0, GAP, 1).end <= b ? 1 : 0;
      const slack = Math.max(0, b - a - parts.reduce((s, p) => s + p.len, 0));
      let gap = slack / (parts.length + 1), lo = 0;   // the widest even gap that still fits with the hazard pushes (bisection; 0 fits: checked above)
      for (let q = 0; q < 24 && lay(gap, gap, m).end > b - gap; q++) { const g = (lo + gap) / 2; if (lay(g, g, m).end <= b - g) lo = g; else gap = g; }
      if (lay(gap, gap, m).end > b - gap) gap = lo;
      lastHz = lay(gap, gap, m, true).last;
    }
    for (const p of parts) { p.stage = i; if (p.kind === 'obst') Object.assign(p, obsItem(p.k, p.start, orng, e)); items.push(p); }
  }

  // YOL AYRIMI (DAG 3+, once per mountain): one route fork at 40-60% of the course, in the first free slot
  if (n >= 3 && !daily && !boss) {
    const fl = RES.fork, mid = dF * 0.5;
    const SOFT1 = ['pickup', 'strip', 'crateLine'], SOFT2 = [...SOFT1, 'crateWall', 'iceWall', 'army', 'statues', 'domino', 'secret', 'throne', 'mush', 'cannon'];
    const free = (s0, pad, gm, soft) => s0 > 130 && s0 + fl < dF - 60
      && !items.some((p) => (p.featured || !soft || !soft.includes(p.kind)) && s0 < p.start + p.len + pad && p.start < s0 + fl + pad)
      && !P.gates.some((g) => s0 < g.d + 30 && g.d - gm < s0 + fl);
    let at = -1;
    const tiers = [[14, L.gatePre + 40, 0.1], [8, L.gatePre + 20, 0.3], [4, 24, 0.3], [2, 12, 0.45]];
    for (const [pad, gm, span] of tiers) {
      for (let o = 0; o <= span * dF && at < 0; o += 5) {
        const c1 = Math.round(mid - fl / 2 - o), c2 = Math.round(mid - fl / 2 + o);
        if (free(c1, pad, gm, false)) at = c1; else if (free(c2, pad, gm, false)) at = c2;
      }
      if (at >= 0) break;
    }
    let soft = null;
    for (const sf of [SOFT1, SOFT2]) {
      for (let o = 0; o <= 0.45 * dF && at < 0; o += 5) {
        const c1 = Math.round(mid - fl / 2 - o), c2 = Math.round(mid - fl / 2 + o);
        if (free(c1, 2, 12, sf)) at = c1; else if (free(c2, 2, 12, sf)) at = c2;
      }
      if (at >= 0) { soft = sf; break; }
    }
    if (at >= 0 && soft) {
      for (let q = items.length - 1; q >= 0; q--) {
        const p = items[q];
        if (soft.includes(p.kind) && at < p.start + p.len + 2 && p.start < at + fl + 2) items.splice(q, 1);
      }
    }
    if (at >= 0) {
      let st = 0;
      for (const g of P.gates) if (g.d < at) st = g.i + 1;
      items.push({ kind: 'fork', len: fl, start: at, stage: Math.min(st, S - 1) });
    }
  }

  // golden crates: spread over the crate parts (hand-made lists already mark theirs)
  const gc = Math.max(treasure ? 5 : 0, n < 9 ? 0 : n < 17 ? 2 : n < 25 ? 3 : 4);
  P.crates.gold = 0;
  const crateParts = items.filter((p) => p.kind === 'crateLine' || p.kind === 'crateWall');
  if (gc && !items.some((p) => p.gold)) {
    for (let g = 0; g < gc && crateParts.length; g++) crateParts[Math.floor(((g + 0.5) * crateParts.length) / gc) % crateParts.length].gold += 1;
  }

  // part parameters that only the plan may decide (counts, positions, strengths) so that crates.total is exact
  for (const p of items) {
    const mid = p.start + 20;
    const pr = planAt(P, mid);
    const hw = planHw(P, mid);
    if (p.kind === 'crateLine') {
      p.n = n >= 10 || n <= 5 ? 9 : 7;
      p.phase = rng.range(0, 6.28);
      P.crates.total += p.n;
      P.crates.gold += Math.min(p.gold, p.n);
    } else if (p.kind === 'crateWall') {
      const free = 3.2 * pr + 2;
      const pitch = Math.max(2.4, 2.3 * crateRadius(pr));
      p.rows = 3;
      p.cols = clamp(Math.floor((2 * hw - free - 2) / pitch), 2, 5);
      p.side = rng.sign();
      p.iron = n >= 11 ? 3 : 0;
      P.crates.total += p.rows * p.cols;
      P.crates.gold += Math.min(p.gold, p.rows * p.cols);
    } else if (p.kind === 'fork') {
      p.side = rng.sign();
      P.crates.total += 6;
      P.crates.gold += 4;
    } else if (p.kind === 'iceWall') {
      p.cover = rng.range(0.6, 0.75);
      p.side = rng.sign();
      p.minR = 0.62 * pr;
    } else if (p.kind === 'statues') {
      p.count = p.count || (n < 6 ? 3 : n < 15 ? 4 : 5);
      p.side = rng.sign();
      P.hasStatues = p.count;
    } else if (p.kind === 'throne') {
      p.side = rng.sign();
      P.hasThrone = 1;
    } else if (p.kind === 'secret') {
      p.side = rng.sign();
      P.hasSecret = 1;
    } else if (p.kind === 'mush') {
      p.count = rng.chance(0.5) ? 3 : 2;
    } else if (p.kind === 'cannon') {
      p.side = rng.sign();
    } else if (p.kind === 'bridge') {
      p.side = -1;
      p.maxR = 1.05 * planAt(P, p.start + 60);
    } else if (p.kind === 'pickup') {
      p.xf = rng.range(-0.75, 0.75);
    } else if (p.kind === 'strip') {
      p.xf = rng.range(-0.6, 0.6);
    } else if (p.kind === 'army') {
      p.at = p.start + 12;
    } else if (p.kind === 'rollers') {
      // BOWLİNG: the balls are plan data (a fair retry): white, red, white, red ... alternating sides; k = radius / the ball's radius at spawn
      p.rolls = [];
      P.rollWhites = P.rollWhites | 0;
      let side = rng.sign();
      for (let q = 0; q < p.count; q++) {
        side = -side;
        const big = q % 2 === 1;
        if (!big) P.rollWhites++;
        p.rolls.push({ xf: +(side * rng.range(0.3, 0.7)).toFixed(2), big, k: +(big ? rng.range(1.35, 1.7) : rng.range(0.5, 0.65)).toFixed(2) });
      }
    }
    p.at = p.at ?? p.start + 10;
  }
  P.crates.target3 = n === 2 ? 8 : Math.ceil(0.7 * P.crates.total);

  // gates (with their feeding trails, hit strips) and the finish line
  for (const g of P.gates) {
    const last = g.i === S - 1;
    items.push({
      kind: 'gate', start: g.d - L.gatePre, len: RES.gate, at: g.d, gd: g.d, minR: g.minR, skin: g.skin, i: g.i,
      final: last, locked: last && bossArena, stage: g.i,
    });
    if (n >= 4) items.push({ kind: 'strip', start: g.d - 52, len: 4, at: g.d - 52, xf: rng.range(-0.6, 0.6), pre: 1, stage: g.i });
  }
  // ---- extras (not daily): speed strips (boosters), warm puddles and salt strips (light shrink pads), dropped into free slots
  if (!daily) {
    const freeSlot = (len, pad) => {   // (pad: a shrink pad, never in the 1.5 s run-up to an ice wall: shrunk, it would not break it)
      const lo = 130, hi = dF - 40 - len;
      for (let k = 0; k < 60 && hi > lo; k++) {
        const s0 = Math.round(rng.range(lo, hi));
        if (!items.some((p) => (s0 < p.start + p.len + 10 && p.start < s0 + len + 10) || (pad && p.kind === 'iceWall' && p.at >= s0 + 10 && p.at < s0 + 10 + hzGap))) return s0;
      }
      return -1;
    };
    const extras = [
      ['strip', n >= 3 ? 3 + Math.min(3, Math.floor(n / 6)) : 0],
      ['puddle', n >= 3 && !boss ? (n < 6 ? 1 : n < 12 ? 2 : 3) : 0],
      ['salt', n >= 5 && !boss ? (n < 12 ? 1 : 2) : 0],
    ];
    for (const [kind, count] of extras) {
      for (let c = 0; c < count; c++) {
        const len = RES[kind], start = freeSlot(len, kind !== 'strip');
        if (start < 0) break;
        const stage = Math.min(S - 1, P.gates.filter((g) => g.d < start).length);
        items.push({ kind, start, len, at: start + 10, xf: rng.range(-0.55, 0.55), stage });
      }
    }
  }
  // Powers used to be packed last and were cut from most mountains. Offer
  // one deliberate left/right choice before the first gate, then a different
  // pair after a mid-course gate on longer runs. Keep daily seeds untouched.
  if (!daily && n >= 2) {
    const pairs = [['magnet', 'shield'], ['giant', 'magnet'], ['shield', 'giant']];
    if (n >= 8) pairs.push(['freeze', 'magnet']);
    if (n >= 15) pairs.push(['rainbow', 'giant'], ['shield', 'rainbow']);
    const offer = (p, index) => {
      const pair = pairs[(n - 2 + index) % pairs.length];
      const side = ((seed >>> 8) + index) & 1;
      p.power = pair[side]; p.altPower = pair[1 - side];
      p.xf = -0.5;
    };
    const add = (start, stage) => {
      const p = { kind: 'pickup', start, at: start + 8, len: RES.pickup, stage, overlay: true };
      items.push(p);
      return p;
    };
    offer(items.find((p) => p.kind === 'pickup' && p.stage === 0) || add(100, 0), 0);
    if (n >= 12) {
      const stage = Math.floor(S / 2);
      const start = P.gates[stage - 1].d + 18;
      if (!items.some((p) => p.start < start + RES.pickup && p.start + p.len > start)) offer(add(start, stage), 1);
    }
  }
  items.push({ kind: 'finish', start: dF + 14, len: 4, at: length, stage: S - 1 });
  if (P.town) items.push({ kind: 'townrun', start: P.town.d0, len: P.town.d1 - P.town.d0, at: P.town.d0, stage: S - 1 });
  items.sort((x, y) => x.start - y.start || (x.kind === 'gate' ? 1 : 0) - (y.kind === 'gate' ? 1 : 0));
  P.items = items;

  // ---- stars
  P.stars = makeStars(P, n, daily, boss, items);
  if (kabus) P.crown = { star: 4, kind: 'crown', text: 'KABUS TACI: 3 yıldız, hiç vurulmadan' };
  Object.freeze(P);
  return P;
}

// landforms (DAĞ 5+): a drop before some gates (airtime into the hit), and 1-2 of plateau / bowl / canyon inside the stages, the signature's first.
// Own random stream, so the rest of the plan does not move. A canyon narrows the slope to 0.7 for 80-150 m (two P.widths transitions).
function makeTerrain(P, n, seed, daily, boss) {
  if (n < 5) return;   // (DAĞ 1-4 teach on the plain chute: a shelf there costs a beginner the lead on the avalanche)
  const R = makeRng((seed ^ 0x7e44a1) >>> 0), T = [], sig = !daily && SIG[n], L = CFG.lvl;
  const free = (a, b) => !T.some((t) => a < t.d1 + 30 && t.d0 < b + 30) && !P.widths.some((w) => a < w.d1 + 10 && w.d0 < b + 10);
  if (P.rule === 'pool') {   // PAMUK TERASLAR: the slope is stairs, every lip a small launch (cigrules draws the rims and lays the pools)
    for (let d0 = 190; d0 < P.dF - 90; d0 += 120) {
      if (P.gates.some((g) => d0 > g.d - 60 && d0 < g.d + 40)) continue;
      T.push({ type: 'drop', d0, d1: d0 + 10, h: +clamp(0.7 * planAt(P, d0), 1.2, 9).toFixed(2), lip: 1 });
    }
    P.terrain = T;
    return;
  }
  // drops: the last 100..60 m before a gate (between the stage's content and the gate's approach), on every other gate from DAĞ 5
  for (const g of P.gates) {
    if (g.kind === 'boss' || (n < 5 && g.i) || (g.i + n) % 2 || (P.mod && P.mod.id === 'bowling')) continue;   // (BOWLİNG: the balls roll the plain slope)
    const d0 = g.d - L.gatePre - 30, d1 = d0 + 40, h = clamp(1.6 * planAt(P, d0), 5, 40);
    if (d0 > 150 && free(d0, d1)) T.push({ type: 'drop', d0, d1, h: +h.toFixed(2) });
  }
  const calm = P.mod && P.mod.special, kinds = calm ? ['plateau'] : ['plateau', 'bowl', 'canyon'], want = [];   // (set pieces stay on open ground: rolling balls or a blitz clock in a canyon is a coin flip)
  if (sig && sig.terrain && !calm) want.push(sig.terrain);
  if (sig && sig.terrain === 'drop') want.length = 0;
  for (let k = 0; k < (n >= 12 ? 2 : n >= 8 ? 1 : 0); k++) want.push(kinds[R.int(0, kinds.length - 1)]);
  for (const type of want) {
    if (type === 'drop') continue;
    const len = type === 'canyon' ? R.int(80, 150) : type === 'bowl' ? R.int(60, 100) : R.int(80, 140);
    for (let tries = 0; tries < 20; tries++) {
      const g = P.gates[R.int(0, P.S - 1)], a = g.i ? P.gates[g.i - 1].d + 50 : 160, b = g.d - L.gatePre - 40 - len;
      if (b <= a || (boss && g.i === P.S - 1)) continue;
      const d0 = Math.round(R.range(a, b)), d1 = d0 + len, pr = planAt(P, d0);
      if (!free(d0, d1)) continue;
      if (type === 'canyon') {
        const hw = planHw(P, d0), nw = 0.7 * hw, wi = P.widths.findIndex((w) => w.d0 > d1), prev = P.widths.filter((w) => w.d1 <= d0).pop(), sc = prev ? prev.scale : 1, tr = prev ? prev.tier : P.tierStart;
        const pair = [{ d0, d1: d0 + 24, from: hw, to: nw, tier: tr, scale: sc, canyon: 1 }, { d0: d1 - 24, d1, from: nw, to: hw, tier: tr, scale: sc, canyon: 1 }];
        P.widths.splice(wi < 0 ? P.widths.length : wi, 0, ...pair);
        T.push({ type, d0, d1, h: 0 });
      } else T.push({ type, d0, d1, h: +(type === 'plateau' ? 0.6 * CFG.grade * len : Math.min(clamp(1.2 * pr, 3, 30), 0.17 * len)).toFixed(2) });
      break;
    }
  }
  T.sort((x, y) => x.d0 - y.d0);
  P.terrain = T;
}

// bag of power-up kinds (no repeats in a row)
function makePowerBag(n, rng) {
  const kinds = ['magnet', 'giant', 'shield'];
  if (n >= 8) kinds.push('freeze');
  if (n >= 15) kinds.push('rainbow');
  let bag = [];
  let last = '';
  return () => {
    if (!bag.length) {
      bag = kinds.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = (rng.next() * (i + 1)) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; }
      if (bag[bag.length - 1] === last && bag.length > 1) { const t = bag[0]; bag[0] = bag[bag.length - 1]; bag[bag.length - 1] = t; }
    }
    last = bag.pop();
    return last;
  };
}

function makeStars(P, n, daily, boss, items) {
  const st = [{ star: 1, kind: 'finish', text: 'Dağı bitir' }];
  if (P.town) st.push({ star: 2, kind: 'town', pct: P.town.need, text: `Kasabanın %${Math.round(100 * P.town.need)} kadarını yık` });
  else st.push({ star: 2, kind: 'size', r: P.r2, text: `Bitişte ${fmtD(2 * P.r2)} m boyuta ulaş` });
  let kind;
  const hasRival = items.some((p) => p.kind === 'rival');
  if (P.mod && P.mod.id === 'blitz') kind = 'time';
  else if (P.mod && P.mod.id === 'bowling') kind = 'rolls';
  else if (P.mod && P.mod.id === 'treasure' && P.crates.gold > 0) kind = 'gold';
  else if (!daily && P.rule === 'train') kind = 'express';   // (BOZKIR: the third star is the engine)
  else if (!daily && STAR3[n]) kind = STAR3[n];
  else if (boss) kind = n % 10 === 5 ? 'nohit' : 'time';
  else {
    const pool = ['nobounce', 'time', 'chain', 'nohit'];
    if (P.crates.gold > 0) pool.push('gold');
    if (P.crates.total >= 4) pool.push('crates');
    if (hasRival) pool.push('rival');
    if (P.hasStatues) pool.push('statues');
    if (P.hasSecret) pool.push('secret');
    if (P.hasThrone) pool.push('throne');
    kind = pool[(5 * n + Math.floor(n / 3)) % pool.length];
  }
  // (kinds that need a part this mountain does not have fall back to something that always works)
  if (kind === 'gold' && P.crates.gold < 1) kind = 'nobounce';
  if (kind === 'crates' && P.crates.total < 4) kind = 'nobounce';
  if (kind === 'chain' && !items.some((p) => p.kind === 'crateLine' || p.kind === 'crateWall' || p.kind === 'fork')) kind = 'nobounce';
  if (kind === 'rival' && !hasRival) kind = 'nohit';
  if (kind === 'statues' && !P.hasStatues) kind = 'nobounce';
  if (kind === 'throne' && !P.hasThrone) kind = 'nohit';
  if (kind === 'secret' && !P.hasSecret) kind = 'nobounce';
  if (kind === 'rolls' && !P.rollWhites) kind = 'nohit';
  const s3 = { star: 3, kind };
  switch (kind) {
    case 'nobounce': s3.text = 'Kapıdan hiç geri sekme'; break;
    case 'nohit': s3.text = 'Hiç kar kaybetme'; break;
    case 'time': s3.t = P.par; s3.text = `${P.par} saniyede bitir`; break;
    case 'chain': s3.mul = n < 9 ? 3 : n < 20 ? 4 : 5; s3.text = `KIRMA ZİNCİRİ x${s3.mul} yap`; break;
    case 'crates': s3.count = Math.min(P.crates.total, P.crates.target3); s3.text = `${s3.count} kasa kır`; break;
    case 'gold': s3.count = P.crates.gold; s3.text = `Tüm altın kasaları kır (${s3.count})`; break;
    case 'rival': s3.text = 'Rakip kartopunu yut'; break;
    case 'throne': s3.text = 'KARDAN ADAM TAHTINI yık'; break;
    case 'secret': s3.text = 'GİZLİ YOLU bul'; break;
    case 'express': s3.text = 'EKSPRESİ kır: lokomotife kadar ye'; break;
    case 'rolls': s3.count = Math.max(2, Math.floor((n < 24 ? 0.4 : 0.5) * P.rollWhites)); s3.text = `Yuvarlanan ${s3.count} topu yut`; break;   // (0.5 late: the ball rides closer to the plan now and catches fewer rollers)
    case 'statues': s3.count = P.hasStatues; s3.text = `HEYKEL SERİSİ: ${s3.count} heykelin hepsini yık`; break;
    default: s3.text = 'Dağı bitir';
  }
  st.push(s3);
  return st;
}

// stats = { finished, finalR, townPct (0..1), bounces, hits, crates, gold, maxMul, time, rivalEaten, statues, throne, secret, rolls }
export function evalStars(P, st) {
  const fin = !!(st && st.finished);
  const b1 = fin;
  const b2 = fin && (P.town ? st.townPct >= P.town.need - 1e-6 : st.finalR >= P.r2 - 1e-6);
  const s3 = P.stars[2];
  let b3 = false;
  if (fin) {
    switch (s3.kind) {
      case 'nobounce': b3 = (st.bounces | 0) === 0; break;
      case 'nohit': b3 = (st.hits | 0) === 0; break;
      case 'time': b3 = st.time <= s3.t; break;
      case 'chain': b3 = (st.maxMul | 0) >= s3.mul; break;
      case 'crates': b3 = (st.crates | 0) >= s3.count; break;
      case 'gold': b3 = (st.gold | 0) >= s3.count; break;
      case 'rival': b3 = (st.rivalEaten | 0) > 0; break;
      case 'statues': b3 = (st.statues | 0) >= s3.count; break;
      case 'throne': b3 = (st.throne | 0) >= 1; break;
      case 'secret': b3 = (st.secret | 0) >= 1; break;
      case 'express': b3 = (st.express | 0) >= 1; break;
      case 'rolls': b3 = (st.rolls | 0) >= s3.count; break;
      default: b3 = true;
    }
  }
  return [b1, b2, b3];
}

export function planBrief(n, opts) {
  const P = dagPlan(n, opts);
  return {
    n: P.n, id: P.id, label: P.label, name: P.name, boss: P.boss, bossId: P.bossId, S: P.S, length: P.length,
    tierFrom: CFG.tierNames[P.tierStart], tierTo: CFG.tierNames[P.tierCap],
    goals: P.stars.map((s) => s.text), intro: P.intro, town: P.town ? { name: P.town.name, size: 2 * P.town.R } : null,
  };
}

// consistency checks (dev / debug): returns a list of problems, empty when the plan is sound
export function validatePlan(P) {
  const bad = [];
  let prev = 0, prevMin = 0;
  for (const g of P.gates) {
    if (g.d <= prev) bad.push('gates not increasing');
    if (g.minR < prevMin - 1e-9) bad.push('minR decreasing');
    prev = g.d; prevMin = g.minR;
  }
  if (P.gates[P.S - 1].d !== P.length - P.townLen - CFG.lvl.finalPad) bad.push('final gate is not at length-townLen-36');
  if (P.town && !(P.town.d0 > P.dF && P.town.d1 > P.town.d0 + 40 && P.town.d1 < P.length)) bad.push('town outside the course');
  let end = 0, forkEnd = 0;
  for (const it of P.items) {
    // (a route fork may run into the 70 m approach of the gate after it: the gate's feeding trail is thin there by design)
    const lim = it.kind === 'gate' ? end : Math.max(end, forkEnd);
    if (it.start < lim - 0.5 && it.kind !== 'strip' && it.kind !== 'finish') bad.push(`overlap at ${it.kind}@${it.start} (prev end ${Math.round(lim)})`);
    if (it.kind === 'fork') forkEnd = Math.max(forkEnd, it.start + it.len);
    else if (it.kind !== 'strip') end = Math.max(end, it.start + (it.kind === 'finish' ? 0 : it.len));
    if (it.start < 100 || it.start > P.length) bad.push(`${it.kind} out of range @${it.start}`);
  }
  for (let i = 1; i < P.items.length; i++) if (P.items[i].start < P.items[i - 1].start) bad.push('items not sorted');
  return bad;
}
