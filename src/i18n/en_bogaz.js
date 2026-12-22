// English for DONMUŞ BOĞAZ and BOZKIR EKSPRESİ (mountains 51-60: regions.js, cigplan.js, cigrules.js, cigtrain.js)
export const words = {
  'Akıntı Başı': 'Head of the Current', 'İskele Yolu': 'Pier Road', 'Sis Düdüğü': 'Foghorn', 'Buz Kanalı': 'Ice Channel', 'Boğazın Bekçisi': 'Keeper of the Strait',
  'Son Vagon': 'Last Wagon', 'Telgraf Hattı': 'Telegraph Line', 'Kömür Katarı': 'Coal Convoy', 'Makas Başı': 'The Junction', 'SON İSTASYON': 'LAST STATION',
  'Buzlu Boğaz': 'Icy Strait', 'Bozkır': 'Steppe',
  'AKINTI: oklu şeritler seni ve yemeği yana sürükler. İçinde bekle, yemek sana gelsin!': 'CURRENT: the arrow bands drag you and the food sideways. Wait inside and the food comes to you!',
  'BOZKIR EKSPRESİ: treni son vagondan başlayıp lokomotife kadar ye!': 'STEPPE EXPRESS: eat the train from the last wagon up to the engine!',
  'SON İSTASYON: en uzun tren, en büyük PATRON. Sıradağların finali!': 'LAST STATION: the longest train, the biggest BOSS. The finale of the whole range!',
  'Boğaz dondu ama akıntı durmadı.': 'The strait froze but the current did not.', 'Akıntı seni ve yemeği yana sürükler. Büyük gel, sıkışmış vapuru kurtar.': 'The current drags you and the food sideways. Arrive big and free the trapped ferry.',
  'Ekspres hiç durmaz. Arkadan başla, lokomotife kadar.': 'The express never stops. Start at the back and work up to the engine.', 'Yanındaki treni son vagondan başlayıp lokomotife kadar ye.': 'Eat the train beside you from the last wagon to the engine.',
  '🌊 AKINTI: oklar seni ve yemeği sürükler!': '🌊 CURRENT: the arrows drag you and the food!', '🌊 AKINTIDASIN': '🌊 IN THE CURRENT', '⛸️ BUZ YOL: top kayar, erken dön!': '⛸️ ICE ROAD: the ball slides, turn early!', '🌫️ SİS: kapı etiketine bak!': '🌫️ MIST: watch the gate label!',
  '⛴️ VAPUR BUZA SIKIŞMIŞ: halkadan geç!': '⛴️ FERRY STUCK IN THE ICE: roll through the ring!', 'BUZ KIRILDI! VAPUR YÜZÜYOR': 'ICE BROKEN! THE FERRY SAILS', 'VAPUR SELAMI!': 'FERRY SALUTE!',
  '🚂 EKSPRES! SON VAGONDAN BAŞLA, LOKOMOTİFE KADAR YE!': '🚂 EXPRESS! START AT THE LAST WAGON, EAT UP TO THE ENGINE!',
  '🏆 EKSPRES KIRILDI! SIRADAĞLAR SENİN!': '🏆 EXPRESS BROKEN! THE RANGE IS YOURS!', '🏆 EKSPRES KIRILDI!': '🏆 EXPRESS BROKEN!',
  'EKSPRESİ kır: lokomotife kadar ye': 'Break the EXPRESS: eat up to the engine',
  'İskele Mahallesi': 'Pier Quarter', 'İstasyon': 'Station',
};
const CARGO = { 'KÖMÜR: HIZ!': 'COAL: SPEED!', 'YATAKLI VAGON: KALKAN!': 'SLEEPER CAR: SHIELD!', 'HEDİYE VAGONU: BOL KAR!': 'GIFT WAGON: LOTS OF SNOW!', 'ODUN: KOMBO!': 'WOOD: COMBO!', 'SARNIÇ: eridin ama DEV PUAN!': 'TANKER: you shrank, HUGE SCORE!' };
export const patterns = [
  [/^(\d+)\/(\d+) · (KÖMÜR: HIZ!|YATAKLI VAGON: KALKAN!|HEDİYE VAGONU: BOL KAR!|ODUN: KOMBO!|SARNIÇ: eridin ama DEV PUAN!)$/, (m, a, b, c) => `${a}/${b} · ${CARGO[c]}`],
  [/^🚂 BÜYÜ! Bu vagon için ⚪ (\d+) m gerek$/, '🚂 GROW! This wagon needs ⚪ $1 m'],
];
