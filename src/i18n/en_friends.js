// Arena: search, friends by nickname (src/agar/agar.js)
export const words = {
  '⚡ OYUNCU ARA': '⚡ FIND PLAYERS', 'OYUNCU ARANIYOR': 'FINDING PLAYERS', 'Oyuncu aranıyor...': 'Looking for players...', '🤖 BOTLARLA BAŞLA': '🤖 START WITH BOTS',
  '👫 ARKADAŞLA OYNA': '👫 PLAY WITH A FRIEND', 'ARKADAŞLA OYNA': 'PLAY WITH A FRIEND', '👫 BİRLİKTE OYNA': '👫 PLAY TOGETHER',
  'Senin adın': 'Your name', 'Arkadaşının adı': "Your friend's name", 'Arkadaşının adını yaz.': "Type your friend's name.", 'Bu senin adın. Arkadaşının adını yaz.': "That is your name. Type your friend's name.",
  "Arkadaşın da Arena'yı açıp senin adını yazsın: aynı odada buluşursunuz.": 'Your friend opens the Arena and types your name: you meet in the same room.',
  'Oda şu an açılamadı, birkaç saniye sonra tekrar dene.': 'The room could not open. Try again in a few seconds.',
  'ARKADAŞIN ÇAĞIRIYOR': 'A FRIEND IS CALLING', 'ŞİMDİ DEĞİL': 'NOT NOW', 'Oyuncu bekleniyor · gelince aynı maçta olacaksınız': 'Waiting for a player · they will join this match',
  'Arkadaşının adı (birden çoksa virgülle)': "Your friend's name (several: use commas)", 'Adlarınızı bilen başkaları da bu odaya girebilir.': 'Anyone else who knows your names can enter this room too.',
  'Bağlantı doğrudan kurulur; diğer oyuncular IP adresini görebilir.': 'The connection is direct; other players can see your IP address.',
  'TEKRAR OYNA': 'PLAY AGAIN', '✔ HAZIR': '✔ READY', 'TAKIM': 'TEAM', '🤝 Mod: TAKIM': '🤝 Mode: TEAM', '⚔️ Mod: HERKES TEK': '⚔️ Mode: FREE FOR ALL',
  '⌂ YİNE DE ÇIK': '⌂ LEAVE ANYWAY', 'Odayı sen kurdun: çıkarsan oda başka oyuncuya geçer': 'You host this room: if you leave, it moves to another player',
  'Fareyle yön ver · küçüğü ye, büyükten kaç': 'Steer with the mouse · eat the small, flee the big',
};
export const patterns = [
  [/^Oda kodu: ([A-Z0-9]{5})$/, 'Room code: $1'], [/^Yeni maç (\d+) sn sonra$/, 'Next match in $1 s'],
  [/^(.+) aranıyor\.\.\.$/, (m, n) => 'Looking for ' + n + '...'], [/^Oyuncu aranıyor\.\.\. 🟢 (\d+) çevrimiçi$/, 'Looking for players... 🟢 $1 online'],
  [/^(.+) bekleniyor · o gelene kadar botlarla ısın$/, (m, n) => 'Waiting for ' + n + ' · warm up with the bots'],
];
