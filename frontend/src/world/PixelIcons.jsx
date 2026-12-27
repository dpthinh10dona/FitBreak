const INK = '#120b07';
const INK_COOL = '#18101c';

function pxRects(rows, palette) {
  const rects = [];
  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') {
        x += 1;
        continue;
      }
      const fill = palette[ch];
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w += 1;
      if (fill) {
        rects.push(<rect key={y * 64 + x} x={x} y={y} width={w} height={1} fill={fill} />);
      }
      x += w;
    }
  }
  return rects;
}

const icons = {
  // Steaming hearth soup pot (Kitchen / Hana)
  pot: (
    <>
      <rect x="5" y="1" width="1" height="2" fill="#fff4d6" />
      <rect x="6" y="2" width="1" height="1" fill="#ffe0a3" />
      <rect x="9" y="1" width="1" height="2" fill="#fff4d6" />
      <rect x="10" y="0" width="1" height="1" fill="#fff4d6" />
      <rect x="6" y="4" width="4" height="1" fill={INK} />
      <rect x="7" y="4" width="2" height="1" fill="#e6a95a" />
      <rect x="3" y="5" width="10" height="2" fill={INK} />
      <rect x="4" y="5" width="8" height="1" fill="#f3be72" />
      <rect x="3" y="6" width="10" height="1" fill="#c97b3b" />
      <rect x="1" y="7" width="2" height="2" fill={INK} />
      <rect x="2" y="8" width="1" height="1" fill="#b86932" />
      <rect x="13" y="7" width="2" height="2" fill={INK} />
      <rect x="13" y="8" width="1" height="1" fill="#b86932" />
      <rect x="2" y="7" width="12" height="6" fill={INK} />
      <rect x="3" y="13" width="10" height="2" fill={INK} />
      <rect x="3" y="8" width="10" height="5" fill="#9c482d" />
      <rect x="4" y="13" width="8" height="1" fill="#6b2b1d" />
      <rect x="3" y="8" width="10" height="1" fill="#d97b43" />
      <rect x="4" y="9" width="2" height="3" fill="#e89a56" />
      <rect x="4" y="9" width="1" height="2" fill="#ffd99e" />
      <rect x="10" y="9" width="2" height="4" fill="#702f20" />
      <rect x="4" y="14" width="2" height="1" fill="#3a1912" />
      <rect x="10" y="14" width="2" height="1" fill="#3a1912" />
    </>
  ),

  // Healing emerald heart with cross (Clinic / Lyra)
  heart: (
    <>
      <rect x="3" y="2" width="4" height="1" fill={INK} />
      <rect x="9" y="2" width="4" height="1" fill={INK} />
      <rect x="2" y="3" width="12" height="1" fill={INK} />
      <rect x="1" y="4" width="14" height="5" fill={INK} />
      <rect x="2" y="9" width="12" height="2" fill={INK} />
      <rect x="3" y="11" width="10" height="1" fill={INK} />
      <rect x="4" y="12" width="8" height="1" fill={INK} />
      <rect x="5" y="13" width="6" height="1" fill={INK} />
      <rect x="6" y="14" width="4" height="1" fill={INK} />
      <rect x="7" y="15" width="2" height="1" fill={INK} />
      <rect x="3" y="3" width="4" height="2" fill="#5ce1b8" />
      <rect x="9" y="3" width="4" height="2" fill="#36b58f" />
      <rect x="2" y="4" width="12" height="5" fill="#2ea884" />
      <rect x="3" y="9" width="10" height="2" fill="#228568" />
      <rect x="4" y="11" width="8" height="1" fill="#1a6952" />
      <rect x="5" y="12" width="6" height="1" fill="#1a6952" />
      <rect x="6" y="13" width="4" height="1" fill="#134f3e" />
      <rect x="7" y="14" width="2" height="1" fill="#134f3e" />
      <rect x="3" y="4" width="3" height="2" fill="#a8ffe0" />
      <rect x="3" y="6" width="1" height="1" fill="#7ff2ca" />
      <rect x="7" y="5" width="2" height="6" fill="#fff9e6" />
      <rect x="5" y="7" width="6" height="2" fill="#fff9e6" />
      <rect x="7" y="10" width="2" height="1" fill="#d9f5e6" />
    </>
  ),

  // Adventurer leather satchel (Bag / Keeper)
  bag: (
    <>
      <rect x="5" y="1" width="6" height="2" fill={INK} />
      <rect x="6" y="2" width="4" height="1" fill="#b87639" />
      <rect x="3" y="3" width="10" height="1" fill={INK} />
      <rect x="2" y="4" width="12" height="10" fill={INK} />
      <rect x="3" y="14" width="10" height="1" fill={INK} />
      <rect x="3" y="8" width="10" height="5" fill="#9c5a2c" />
      <rect x="3" y="12" width="10" height="1" fill="#6b3719" />
      <rect x="4" y="8" width="2" height="5" fill="#6e3a1c" />
      <rect x="10" y="8" width="2" height="5" fill="#6e3a1c" />
      <rect x="3" y="4" width="10" height="4" fill="#d48a46" />
      <rect x="3" y="4" width="10" height="1" fill="#f0b672" />
      <rect x="3" y="7" width="10" height="1" fill="#522914" />
      <rect x="4" y="8" width="8" height="1" fill="#824520" />
      <rect x="6" y="7" width="4" height="3" fill={INK} />
      <rect x="7" y="7" width="2" height="3" fill="#ffcf5c" />
      <rect x="7" y="7" width="2" height="1" fill="#fff0ad" />
    </>
  ),

  // Parchment quest scroll with wax seal (Quests / Journal)
  scroll: (
    <>
      <rect x="2" y="1" width="12" height="3" fill={INK} />
      <rect x="3" y="2" width="10" height="1" fill="#e6b05c" />
      <rect x="2" y="2" width="1" height="1" fill="#8f5127" />
      <rect x="13" y="2" width="1" height="1" fill="#8f5127" />
      <rect x="3" y="4" width="10" height="9" fill={INK} />
      <rect x="4" y="4" width="8" height="8" fill="#f5deb3" />
      <rect x="4" y="4" width="8" height="1" fill="#fff3d6" />
      <rect x="11" y="4" width="1" height="8" fill="#cfa870" />
      <rect x="5" y="6" width="5" height="1" fill="#6b4423" />
      <rect x="5" y="8" width="6" height="1" fill="#6b4423" />
      <rect x="5" y="10" width="3" height="1" fill="#8c6239" />
      <rect x="9" y="9" width="3" height="3" fill="#d93b3b" />
      <rect x="9" y="9" width="2" height="2" fill="#ff665c" />
      <rect x="10" y="12" width="1" height="1" fill="#a82626" />
      <rect x="2" y="12" width="12" height="3" fill={INK} />
      <rect x="3" y="13" width="10" height="1" fill="#c98e40" />
      <rect x="2" y="13" width="1" height="1" fill="#703d1d" />
      <rect x="13" y="13" width="1" height="1" fill="#703d1d" />
    </>
  ),

  // Folded fantasy map with red X (Map)
  map: (
    <>
      <rect x="1" y="3" width="5" height="10" fill={INK} />
      <rect x="5" y="2" width="6" height="10" fill={INK} />
      <rect x="10" y="3" width="5" height="10" fill={INK} />
      <rect x="1" y="12" width="5" height="2" fill={INK} />
      <rect x="5" y="11" width="6" height="2" fill={INK} />
      <rect x="10" y="12" width="5" height="2" fill={INK} />
      <rect x="2" y="4" width="3" height="8" fill="#ebd29e" />
      <rect x="2" y="5" width="2" height="3" fill="#62a858" />
      <rect x="3" y="9" width="2" height="2" fill="#4f99b8" />
      <rect x="6" y="3" width="4" height="8" fill="#d4b57e" />
      <rect x="6" y="4" width="2" height="2" fill="#52914b" />
      <rect x="7" y="7" width="3" height="2" fill="#4585a3" />
      <rect x="8" y="4" width="1" height="1" fill="#825329" />
      <rect x="6" y="9" width="1" height="1" fill="#825329" />
      <rect x="11" y="4" width="3" height="8" fill="#f5e3ba" />
      <rect x="11" y="4" width="3" height="1" fill="#fff4d6" />
      <rect x="11" y="6" width="1" height="1" fill="#d9382e" />
      <rect x="13" y="6" width="1" height="1" fill="#d9382e" />
      <rect x="12" y="7" width="1" height="1" fill="#ff5e4d" />
      <rect x="11" y="8" width="1" height="1" fill="#d9382e" />
      <rect x="13" y="8" width="1" height="1" fill="#d9382e" />
      <rect x="5" y="4" width="1" height="7" fill="#a88754" />
      <rect x="10" y="4" width="1" height="7" fill="#a88754" />
    </>
  ),

  // Riveted antique brass gear (Menu / Settings)
  gear: (
    <>
      <rect x="6" y="1" width="4" height="2" fill={INK} />
      <rect x="6" y="13" width="4" height="2" fill={INK} />
      <rect x="1" y="6" width="2" height="4" fill={INK} />
      <rect x="13" y="6" width="2" height="4" fill={INK} />
      <rect x="3" y="3" width="2" height="2" fill={INK} />
      <rect x="11" y="3" width="2" height="2" fill={INK} />
      <rect x="3" y="11" width="2" height="2" fill={INK} />
      <rect x="11" y="11" width="2" height="2" fill={INK} />
      <rect x="4" y="3" width="8" height="10" fill={INK} />
      <rect x="3" y="4" width="10" height="8" fill={INK} />
      <rect x="7" y="2" width="2" height="2" fill="#ffd980" />
      <rect x="7" y="12" width="2" height="2" fill="#b3742e" />
      <rect x="2" y="7" width="2" height="2" fill="#e6a952" />
      <rect x="12" y="7" width="2" height="2" fill="#b3742e" />
      <rect x="4" y="4" width="1" height="1" fill="#ffe8ad" />
      <rect x="11" y="4" width="1" height="1" fill="#d99a45" />
      <rect x="4" y="11" width="1" height="1" fill="#c98838" />
      <rect x="11" y="11" width="1" height="1" fill="#996023" />
      <rect x="4" y="4" width="8" height="8" fill="#e0a54d" />
      <rect x="5" y="4" width="6" height="1" fill="#fff0ba" />
      <rect x="4" y="5" width="1" height="4" fill="#ffda85" />
      <rect x="5" y="11" width="6" height="1" fill="#9e6224" />
      <rect x="11" y="7" width="1" height="4" fill="#a86b2a" />
      <rect x="6" y="6" width="4" height="4" fill={INK} />
      <rect x="7" y="7" width="2" height="2" fill="#3a281d" />
    </>
  ),

  // Sound on
  sound: (
    <>
      <rect x="2" y="5" width="4" height="6" fill={INK} />
      <rect x="5" y="4" width="2" height="8" fill={INK} />
      <rect x="7" y="2" width="2" height="12" fill={INK} />
      <rect x="3" y="6" width="3" height="4" fill="#f5dfb3" />
      <rect x="6" y="5" width="1" height="6" fill="#e6b05c" />
      <rect x="7" y="3" width="1" height="10" fill="#ffdc82" />
      <rect x="7" y="3" width="1" height="2" fill="#fff5cc" />
      <rect x="10" y="5" width="1" height="1" fill="#ffe28a" />
      <rect x="11" y="6" width="1" height="4" fill="#ffe28a" />
      <rect x="10" y="10" width="1" height="1" fill="#ffe28a" />
      <rect x="12" y="3" width="1" height="2" fill="#82e8c0" />
      <rect x="13" y="5" width="1" height="6" fill="#82e8c0" />
      <rect x="12" y="11" width="1" height="2" fill="#82e8c0" />
    </>
  ),

  // Sound muted
  mute: (
    <>
      <rect x="2" y="5" width="4" height="6" fill={INK} />
      <rect x="5" y="4" width="2" height="8" fill={INK} />
      <rect x="7" y="2" width="2" height="12" fill={INK} />
      <rect x="3" y="6" width="3" height="4" fill="#a89985" />
      <rect x="6" y="5" width="1" height="6" fill="#8f7e6a" />
      <rect x="7" y="3" width="1" height="10" fill="#c2b097" />
      <rect x="10" y="5" width="1" height="1" fill="#ff7366" />
      <rect x="14" y="5" width="1" height="1" fill="#ff7366" />
      <rect x="11" y="6" width="1" height="1" fill="#ff7366" />
      <rect x="13" y="6" width="1" height="1" fill="#ff7366" />
      <rect x="12" y="7" width="1" height="2" fill="#ff4f40" />
      <rect x="11" y="9" width="1" height="1" fill="#d9382e" />
      <rect x="13" y="9" width="1" height="1" fill="#d9382e" />
      <rect x="10" y="10" width="1" height="1" fill="#d9382e" />
      <rect x="14" y="10" width="1" height="1" fill="#d9382e" />
    </>
  ),

  // Guide question mark (?)
  help: (
    <>
      <rect x="4" y="1" width="8" height="2" fill={INK} />
      <rect x="3" y="2" width="10" height="4" fill={INK} />
      <rect x="7" y="6" width="5" height="2" fill={INK} />
      <rect x="6" y="7" width="4" height="4" fill={INK} />
      <rect x="6" y="11" width="4" height="4" fill={INK} />
      <rect x="5" y="2" width="6" height="1" fill="#fff2ba" />
      <rect x="4" y="3" width="2" height="2" fill="#ffd97a" />
      <rect x="9" y="3" width="3" height="2" fill="#ffcf5c" />
      <rect x="8" y="5" width="3" height="2" fill="#f0b043" />
      <rect x="7" y="7" width="2" height="3" fill="#e6a037" />
      <rect x="7" y="12" width="2" height="2" fill="#ffd97a" />
      <rect x="7" y="12" width="2" height="1" fill="#fff2ba" />
    </>
  ),

  // Village brass lantern
  lantern: (
    <>
      <rect x="6" y="1" width="4" height="2" fill={INK} />
      <rect x="7" y="2" width="2" height="1" fill="#f0b85a" />
      <rect x="4" y="3" width="8" height="2" fill={INK} />
      <rect x="3" y="5" width="10" height="7" fill={INK} />
      <rect x="4" y="12" width="8" height="2" fill={INK} />
      <rect x="5" y="3" width="6" height="1" fill="#d99a45" />
      <rect x="4" y="5" width="8" height="7" fill="#c95b26" />
      <rect x="5" y="6" width="6" height="5" fill="#ffdf7d" />
      <rect x="6" y="7" width="4" height="3" fill="#fff8d6" />
      <rect x="5" y="12" width="6" height="1" fill="#8f5127" />
      <rect x="5" y="13" width="6" height="1" fill="#5e3219" />
    </>
  ),

  // Cut oak timber log with grain rings
  wood: pxRects([
    '................',
    '................',
    '................',
    '....KKKKKKKKK...',
    '..KKLLLLLLLKKK..',
    '.KLLMMMMMMMKRK..',
    '.KMMBBBBBBBKGRK.',
    '.KBBBBBBBBBKGRK.',
    '.KDDDBBBBBBKGRK.',
    '.KDDSSDDDDDKGRK.',
    '..KKSSSSSSSKRK..',
    '....KKKKKKKKK...',
    '................',
    '................',
    '................',
    '................',
  ], {
    K: INK,
    L: '#cf8b49',
    M: '#ab6833',
    B: '#874c23',
    D: '#633517',
    S: '#47240f',
    R: '#efd19c',
    G: '#a87039',
  }),

  // Gleaming stamped gold coin
  coin: pxRects([
    '................',
    '.....KKKKKK.....',
    '...KKYYYYYYKK...',
    '..KYYHHHHHHGGK..',
    '.KYYHHYYYYYYGGK.',
    '.KYHYYBBBBYYGGK.',
    '.KYYYBHHHHBYYGK.',
    '.KYYYBYYYYBYYGK.',
    '.KYYYBYYYYBYYGK.',
    '.KYYYBDDDDBYYGK.',
    '.KGGYYBBBBYYDDK.',
    '.KGGYYYYYYYYDDK.',
    '..KGGDDDDDDDDK..',
    '...KKDDDDDDKK...',
    '.....KKKKKK.....',
    '................',
  ], {
    K: INK,
    H: '#fff7cc',
    Y: '#ffd966',
    G: '#e6a637',
    B: '#b87420',
    D: '#8c5215',
  }),

  // Crisp lightning energy bolt
  energy: pxRects([
    '................',
    '.......KKKKKK...',
    '......KHHHHYK...',
    '.....KHHYYYYK...',
    '....KHHYYYYK....',
    '...KHHYYYYKKKKK.',
    '..KYYYYYYYYYYGK.',
    '..KGGGGYYHHYGGK.',
    '...KKKKKYYYYGK..',
    '......KYYHYYK...',
    '.....KYYYYGGK...',
    '....KYYGGGGK....',
    '...KYYGGKKK.....',
    '...KGGKK........',
    '...KKK..........',
    '................',
  ], {
    K: INK,
    H: '#fff9cc',
    Y: '#ffe45e',
    G: '#f0a629',
  }),

  // Forged steel sword with brass guard
  sword: pxRects([
    '............KKK.',
    '...........KWWK.',
    '..........KWWBK.',
    '.........KWWBBK.',
    '........KWWBBK..',
    '.......KWWBBK...',
    '..KK..KWWBBK....',
    '..KYKKWWBBK.....',
    '...KYYWBBK......',
    '....KYYYK.......',
    '...KLKYYK.......',
    '..KLKLK.KK......',
    '.KKLK...........',
    '.KGLK...........',
    '..KK............',
    '................',
  ], {
    K: INK_COOL,
    W: '#e8f7ff',
    B: '#93bed6',
    Y: '#ffd86b',
    G: '#f5b942',
    L: '#8f5127',
  }),

  // Heraldic azure-and-gold kite shield
  shield: pxRects([
    '................',
    '..KKKKKKKKKKKK..',
    '.KHHYYYYYYYYGGK.',
    '.KYBBYYYYYYBBGK.',
    '.KYBBBYGGYBBBGK.',
    '.KYBYYYYYYYYBGK.',
    '.KYBYYWWWWYYBGK.',
    '.KYDBBYGGYBBDDK.',
    '..KYDBYYYYBDDK..',
    '..KYDDBYYBDDDK..',
    '...KDDYYYYDDK...',
    '...KDDDYYDDDK...',
    '....KDDDDDDK....',
    '.....KKDDKK.....',
    '.......KK.......',
    '................',
  ], {
    K: INK_COOL,
    H: '#fff3ba',
    Y: '#ffd966',
    G: '#d49435',
    W: '#eefaff',
    B: '#5193c9',
    D: '#2e5d8c',
  }),

  // Brass-bound oak treasure chest
  chest: pxRects([
    '................',
    '................',
    '................',
    '...KKKKKKKKKK...',
    '..KYYLLLLLLYYK..',
    '.KYLLLLLLLLLLYK.',
    '.KYLMMMMMMMMMLK.',
    '.KYYYYYHHYYYYYK.',
    '.KYYYYYGGYYYYYK.',
    '.KBDMMBBBBMMDBK.',
    '.KBDMMBBBBMMDBK.',
    '.KBDDDDDDDDDDBK.',
    '.KYYYYYYYYYYYYK.',
    '..KKKKKKKKKKKK..',
    '................',
    '................',
  ], {
    K: INK,
    H: '#fff3bd',
    Y: '#e8b34f',
    G: '#b87b23',
    L: '#d98943',
    M: '#a85b28',
    B: '#7a3f1d',
    D: '#4f2711',
  }),

  // Glowing 4-point quest star with crisp outline
  star: pxRects([
    '.......KK.......',
    '......KHHK......',
    '......KHHK......',
    '.....KYYYYK.....',
    '.....KYYYYK.....',
    '...KKYWWWWYKK...',
    '.KKYYYWWWWYYYKK.',
    'KHHHYYWWWWYYGGGK',
    'KHHHYYWWWWYYGGGK',
    '.KKYYYGGGGYYYKK.',
    '...KKYGGGGYKK...',
    '.....KGGGGK.....',
    '.....KDDDDK.....',
    '......KDDK......',
    '......KDDK......',
    '.......KK.......',
  ], {
    K: INK,
    W: '#fffdf0',
    H: '#fff2a6',
    Y: '#ffd859',
    G: '#e6a02e',
    D: '#b86f1c',
  }),

  // Gilded leather tome / codex
  book: pxRects([
    '................',
    '..KKKKKKKKKKKK..',
    '.KPPPPPPPPPPPK..',
    '.KPDPLLLLLLLLPK.',
    '.KPDPLYYYYYYLPK.',
    '.KPDPLLLLLLLLPK.',
    '.KPDPLYYWWYYLPK.',
    '.KPDPLLLLLLLLPK.',
    '.KPDPLYYYYYYLPK.',
    '.KPDPDDDDDDDDPK.',
    '.KPPKKKKKKKKKKK.',
    '.KPWWWWWWWWWWPK.',
    '.KPSSSWWWWWWWPK.',
    '..KKKKKKKKKKKK..',
    '................',
    '................',
  ], {
    K: INK_COOL,
    L: '#8a59b8',
    P: '#5e3882',
    D: '#3d2257',
    Y: '#ffd973',
    W: '#f7ead2',
    S: '#cfb893',
  }),

  // Flickering hearth flame with stepped ink outline
  flame: pxRects([
    '.......KK.......',
    '......KRRK......',
    '.....KROORK.....',
    '....KROOORKK....',
    '....KOOYORKRK...',
    '...KOOYYOORORK..',
    '...KOYWYYYOORK..',
    '..KOOYWYYYYOOK..',
    '..KOOYWWYYYOOK..',
    '..KROYWWYYYRORK.',
    '..KROYWWYYYRORK.',
    '...KROYYYYRORK..',
    '...KRROYYRRORK..',
    '....KKRRRRRKK...',
    '......KKKKK.....',
    '................',
  ], {
    K: INK,
    W: '#fffad1',
    Y: '#ffcf40',
    O: '#ff7b29',
    R: '#c92e1c',
  }),

  // --- New 16x16 JRPG UI & Navigation Icons ---

  // Cozy village cottage with glowing amber window
  house: pxRects([
    '...........KK...',
    '..........KSSK..',
    '.......KKKKCCK..',
    '......KRRRRCCK..',
    '.....KRRRRRRCK..',
    '....KRRLLLLRRCK.',
    '...KRLLRRRRRLRK.',
    '..KRRRRRRRRRRRRK',
    '.KKKKDDDDDDDDKKK',
    '...KWWYYYYWWWK..',
    '...KWWYOOWYWWK..',
    '...KWWYYYYWWWK..',
    '...KWWKMMKWWWK..',
    '...KWWKMGKWWWK..',
    '..KKKKKKKKKKKKKK',
    '................',
  ], {
    K: INK,
    S: '#e6ded3',
    C: '#8c6956',
    L: '#e8784d',
    R: '#b8422b',
    D: '#702418',
    W: '#f0d8ab',
    Y: '#ffdf78',
    O: '#fff6cc',
    M: '#8f5127',
    G: '#ffd96b',
  }),

  // Antique brass skeleton key
  key: pxRects([
    '................',
    '................',
    '................',
    '..KKKKK.........',
    '.KHHYYYKK.......',
    '.KYK..KGGK......',
    '.KYK..KGGKKKKKKK',
    '.KYK..KGGYYYYYYK',
    '.KYYKKYGGGGGKGGK',
    '..KGGGGKK..KGKKG',
    '...KKKK....KK..K',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], {
    K: INK,
    H: '#fff5c2',
    Y: '#ffd966',
    G: '#c9882c',
  }),

  // Crisp pixel eye (reveal password)
  eye: pxRects([
    '................',
    '................',
    '................',
    '.....KKKKKK.....',
    '...KKWWWWWWKK...',
    '..KWWBBKKBBWWK..',
    '.KWWBBHKKKBBWWK.',
    '.KWWBBKKKKBBWWK.',
    '.KWWSSKDDKSSWWK.',
    '..KWWSSDDSSWWK..',
    '...KKSSSSSSKK...',
    '.....KKKKKK.....',
    '................',
    '................',
    '................',
    '................',
  ], {
    K: INK_COOL,
    W: '#fff8eb',
    S: '#d4c3ab',
    B: '#48b89b',
    H: '#ffffff',
    D: '#246e5c',
  }),

  // Crisp pixel eye crossed out (hide password)
  eyeOff: pxRects([
    '................',
    '.............KK.',
    '............KRCK',
    '.....KKKKKKKRCK.',
    '...KKWWWWWKRCK..',
    '..KWWBBKKKRCK...',
    '.KWWBBHKRRCKWWK.',
    '.KWWBBKRCKKBWWK.',
    '.KWWSSRCKSSSWWK.',
    '..KWWRCKSSSSWWK.',
    '...KRCKSSSSKK...',
    '..KRCKKKKKK.....',
    '.KRCK...........',
    '.KK.............',
    '................',
    '................',
  ], {
    K: INK_COOL,
    W: '#e8dcc8',
    S: '#b5a289',
    B: '#388773',
    H: '#e6f5ef',
    R: '#ff6e5e',
    C: '#c9362b',
  }),

  // Crisp companion paw print
  paw: pxRects([
    '................',
    '....KK....KK....',
    '...KLLK..KLLK...',
    '...KMDK..KMDK...',
    '.KK.KK....KK.KK.',
    'KLLK.KKKKKK.KLLK',
    'KMDKKLLLLLLKKMDK',
    '.KK.KLLMMLLK.KK.',
    '...KLLMMMMLLK...',
    '...KMMMMMMMMK...',
    '...KMMDDDDMMK...',
    '....KDDDDDDK....',
    '.....KKKKKK.....',
    '................',
    '................',
    '................',
  ], {
    K: INK,
    L: '#f7c999',
    M: '#db935e',
    D: '#9c5c36',
  }),

  // Two villager silhouettes (guild / players)
  users: pxRects([
    '................',
    '....KKKK..KKK...',
    '...KFFFFKKFFFK..',
    '...KFFSKKKFSFK..',
    '...KSSSSKKSSSK..',
    '....KKKKKKKKK...',
    '..KKTTTTKKKKGG..',
    '.KTTBBBBKKGGDDK.',
    '.KTBHHHHBKGDDDK.',
    '.KTBBBBBBKGDDDK.',
    '.KTBBBBBBKGDDDK.',
    '.KTBBDDDBKDDDDK.',
    '.KKKKKKKKKKKKKK.',
    '................',
    '................',
    '................',
  ], {
    K: INK_COOL,
    F: '#ffe0bd',
    S: '#e0a97b',
    T: '#6be3c0',
    B: '#399e87',
    H: '#ffe282',
    G: '#d9a452',
    D: '#8f5f28',
  }),

  // Gleaming gold championship trophy
  trophy: pxRects([
    '................',
    '..KKKKKKKKKKKK..',
    '.KKHHYYYYYYGGKK.',
    'KYKHHYYRRYYGGKDK',
    'KYKHHYYYYYYGGKDK',
    '.KKHHYYYYYYGGKK.',
    '..KKYYGGGGGGKK..',
    '...KKGGGGGGKK...',
    '.....KKGGKK.....',
    '......KGGK......',
    '.....KYYYYK.....',
    '....KHHYYYYK....',
    '...KMMMMMMMMK...',
    '...KDDDDDDDDK...',
    '...KKKKKKKKKK...',
    '................',
  ], {
    K: INK,
    H: '#fff6c2',
    Y: '#ffd966',
    G: '#d69531',
    R: '#e8453a',
    M: '#9c5c2d',
    D: '#613316',
  }),

  // Crisp beveled emerald check mark
  check: pxRects([
    '................',
    '................',
    '............KK..',
    '...........KHHK.',
    '..........KHHGK.',
    '.........KHHGGK.',
    '..KK....KHHGGK..',
    '.KHHK..KHHGGK...',
    '.KGGKKKHHGGK....',
    '..KGGHHHGGK.....',
    '...KGGGGGKK.....',
    '....KGGDDK......',
    '.....KDDK.......',
    '......KK........',
    '................',
    '................',
  ], {
    K: INK,
    H: '#a6ffdb',
    G: '#35c78f',
    D: '#1d7a58',
  }),

  // Crisp beveled crimson cross mark
  cross: pxRects([
    '................',
    '................',
    '..KK........KK..',
    '.KHHK......KHHK.',
    '.KRRHK....KHRRK.',
    '..KRRHK..KHRRK..',
    '...KRRHKKHRRK...',
    '....KRRRRRRK....',
    '....KRRDDRRK....',
    '...KRRDKKDRRK...',
    '..KRRDK..KDRRK..',
    '.KRRDK....KDRRK.',
    '.KDDK......KDDK.',
    '..KK........KK..',
    '................',
    '................',
  ], {
    K: INK,
    H: '#ffa199',
    R: '#e8483c',
    D: '#9c241c',
  }),

  // Beveled brass arrow right
  arrowRight: pxRects([
    '................',
    '................',
    '........KK......',
    '........KHK.....',
    '........KHHK....',
    '..KKKKKKKHYHK...',
    '.KHHHHHHHHYYHK..',
    '.KYYYYYYYYYYGGK.',
    '.KGGGGGGGGGGDDK.',
    '..KKKKKKKGDDDK..',
    '........KGDDK...',
    '........KDDK....',
    '........KK......',
    '................',
    '................',
    '................',
  ], {
    K: INK,
    H: '#fff4bd',
    Y: '#ffd966',
    G: '#d69531',
    D: '#945e1c',
  }),

  // Beveled brass arrow left
  arrowLeft: pxRects([
    '................',
    '................',
    '......KK........',
    '.....KHK........',
    '....KHHK........',
    '...KHYHKKKKKKK..',
    '..KHYYHHHHHHHHK.',
    '.KGGYYYYYYYYYYK.',
    '.KDDGGGGGGGGGGK.',
    '..KDDDGKKKKKKK..',
    '...KDDGK........',
    '....KDDK........',
    '.....KK.........',
    '................',
    '................',
    '................',
  ], {
    K: INK,
    H: '#fff4bd',
    Y: '#ffd966',
    G: '#d69531',
    D: '#945e1c',
  }),

  // Crisp circular reload arrows
  refresh: pxRects([
    '................',
    '......KKKKK.....',
    '....KKTTTTTKK...',
    '...KTTK...KTKKK.',
    '..KTTK.....KTTTK',
    '..KTK.......KTTK',
    '..KK...KK...KKKK',
    '......KYYK......',
    'KKKK...KK...KK..',
    'KGGK.......KGK..',
    'KGGGKK...KKGGK..',
    '.KKKGGGGGGGGK...',
    '....KKDDDDKK....',
    '......KKKK......',
    '................',
    '................',
  ], {
    K: INK_COOL,
    T: '#73edd0',
    G: '#38a891',
    D: '#206b5c',
    Y: '#ffe282',
  }),

  // Crisp 4-color pixel G emblem inside ivory badge
  google: pxRects([
    '.....KKKKKK.....',
    '...KKWWWWWWKK...',
    '..KWWWRRRRWWWK..',
    '.KWWWRRRRRRWWWK.',
    '.KWWYYWWWRRWWWK.',
    '.KWWYYWWWWWWWWK.',
    '.KWWYYWWBBBBBWK.',
    '.KWWYYWWBBBBBWK.',
    '.KWWYYWWWWBBBWK.',
    '.KWWGGWWBBBBWWK.',
    '.KWWGGGGGGGBWWK.',
    '.KWWWGGGGGGWWWK.',
    '..KWWWGGGGWWWK..',
    '...KKWWWWWWKK...',
    '.....KKKKKK.....',
    '................',
  ], {
    K: INK_COOL,
    W: '#fffaf0',
    R: '#e8453c',
    Y: '#fbbc05',
    G: '#34a853',
    B: '#4285f4',
  }),

  // Brass pocket compass with crimson north needle
  compass: pxRects([
    '......KKKK......',
    '.....KHHYYK.....',
    '...KKYYYYYYKK...',
    '..KYYWWWWWWGGK..',
    '.KYYWWWKWWWWGGK.',
    '.KYWWWRRRWWWGGK.',
    '.KYWWRRHRRWWGGK.',
    '.KYWWKKKKKWWGGK.',
    '.KYWWBBLBBWWGGK.',
    '.KYWWWBBBWWWGGK.',
    '.KGGWWWKWWWWDDK.',
    '..KGGWWWWWWDDK..',
    '...KKDDDDDDKK...',
    '.....KKKKKK.....',
    '................',
    '................',
  ], {
    K: INK,
    H: '#fff5c2',
    Y: '#ffd966',
    G: '#d69531',
    D: '#8f5a1d',
    W: '#f7ead2',
    R: '#e8453a',
    B: '#4a7fa3',
    L: '#9bc4e0',
  }),

  // Cluster of crisp 4-point discovery sparkles
  sparkles: pxRects([
    '................',
    '......K.........',
    '.....KHK....K...',
    '....KHYHK..KMK..',
    '..KKHYWYHKKMWMK.',
    '...KHYWYHK..KMK.',
    '....KHYHK....K..',
    '.....KHK........',
    '......K...KK....',
    '..K......KHHK...',
    '.KMK....KHYWYK..',
    '..K......KHHK...',
    '..........KK....',
    '................',
    '................',
    '................',
  ], {
    K: INK_COOL,
    W: '#ffffff',
    H: '#fff4b8',
    Y: '#ffd859',
    M: '#91ffd7',
  }),

  // Crisp pixel directional pad (touch controls)
  dpad: pxRects([
    '................',
    '.....KKKKKK.....',
    '....KLLLLLLK....',
    '....KLSHHSLK....',
    '....KLLLLLLK....',
    '.KKKKSSSSSSKKKK.',
    'KLLLLSGGGGSLLLLK',
    'KLSHHSGYBGSHHSLK',
    'KLSDDSGBDGSDDSLK',
    'KDDDDSGGGGSDDDDK',
    '.KKKKSSSSSSKKKK.',
    '....KDDDDDDK....',
    '....KDSHHSDSK...',
    '....KDDDDDDK....',
    '.....KKKKKK.....',
    '................',
  ], {
    K: INK,
    L: '#594235',
    S: '#3d2c23',
    D: '#261a14',
    H: '#ffd973',
    G: '#c99750',
    Y: '#fff4c2',
    B: '#8a5d29',
  }),

  // Warm golden sun disc with crisp pixel rays (Sunny weather)
  sun: pxRects([
    '.......YY.......',
    '.......HH.......',
    '..YY..KKKK..YY..',
    '...YKKHHHHKKY...',
    '....KHHYYYYK....',
    '...KHHYYYYYYK...',
    '..KHHYYYYYYGGK..',
    'YHKHYYYYYYYGGKGY',
    'YGKYYYYYYYGGGKGY',
    '..KYYYYGGGGDDK..',
    '...KYYGGGGDDK...',
    '....KGGGGDDK....',
    '...GKKDDDDKKG...',
    '..GG..KKKK..GG..',
    '.......GG.......',
    '.......DD.......',
  ], {
    K: INK,
    H: '#fff6c2',
    Y: '#ffd959',
    G: '#f0a629',
    D: '#c7741a',
  }),

  // 5-petal pink cherry blossom with warm gold center (Blossom weather)
  blossom: pxRects([
    '......KKKK......',
    '.....KHHPPK.....',
    '.....KPPPPK.....',
    '.KKK.KPPMPK.KKK.',
    'KHHKKKPMMPKKKPPK',
    'KHPPPKPYYPKPPPMK',
    'KPPPPPYYYYPPPPPK',
    '.KPMMPYGGYPMPPK.',
    '..KKKPPGGPPKKK..',
    '..KHHPPKKPPMMK..',
    '.KPPPPK..KPPPMK.',
    '.KPMPMK..KPMPMK.',
    '..KMMK....KMMK..',
    '...KK......KK...',
    '................',
    '................',
  ], {
    K: INK_COOL,
    H: '#fff0f6',
    P: '#ffb3cf',
    M: '#e878a5',
    Y: '#ffe478',
    G: '#e09b2d',
  }),

  // Soft slate raincloud with angled cyan raindrops (Rain weather)
  rain: pxRects([
    '................',
    '......KKKKK.....',
    '....KKWWWWWK....',
    '...KWWLLLLWWKK..',
    '..KWWLLLLLLWWWK.',
    '.KWWLLLLLSSSSWK.',
    '.KWSSSSLLSSSSDK.',
    '.KSSDDDDDDDDDDK.',
    '..KKKKKKKKKKKK..',
    '................',
    '....R...R...R...',
    '...B...B...B....',
    '................',
    '...R...R...R....',
    '..B...B...B.....',
    '................',
  ], {
    K: INK_COOL,
    W: '#e6eff7',
    L: '#9fb4c7',
    S: '#6f879e',
    D: '#4b6075',
    R: '#94f2ff',
    B: '#3aa8db',
  }),

  // Layered soft blue-white swirling morning mist bars (Mist weather)
  mist: pxRects([
    '................',
    '................',
    '....KKKKKKK.....',
    '...KWWWWWWLK.KK.',
    '....KSSSSSK.KLWK',
    '............KKK.',
    '.KKKKKKKKKKKK...',
    'KWWWWWWWWWWWLK..',
    '.KLLLLSSSSSSK...',
    '................',
    '...KKKKKKKKKKK..',
    '..KLLLLWWWWWWLK.',
    '...KSSSSSSSSSK..',
    '................',
    '................',
    '................',
  ], {
    K: INK_COOL,
    W: '#f0f8ff',
    L: '#c4e0f2',
    S: '#89b0c9',
  }),
};

// --- 24x24 Hand-Crafted JRPG Pixel Portraits ---

const SKIN = {
  f: '#ffe2bf', // bright skin highlight
  s: '#f2c191', // warm mid skin
  d: '#cc8f62', // soft jaw/brow shadow
  r: '#eb9382', // warm cheek blush
  w: '#fffbf0', // eye specular shine
  k: INK,
  q: INK_COOL,
};

const PORTRAIT_BACKDROPS = {
  hero:    { bg: '#261a12', b1: '#3b2618', b2: '#1a110b' },
  Auren:   { bg: '#231938', b1: '#3b2b59', b2: '#171026' },
  Lyra:    { bg: '#112e2e', b1: '#1d4a47', b2: '#0a1f20' },
  Bram:    { bg: '#301a14', b1: '#4f281c', b2: '#1f100c' },
  Hana:    { bg: '#381e1c', b1: '#592e28', b2: '#241211' },
  Milo:    { bg: '#16253d', b1: '#233b61', b2: '#0e1829' },
  Kael:    { bg: '#162b26', b1: '#23423b', b2: '#0d1c19' },
  Minh:    { bg: '#302312', b1: '#4f3a1c', b2: '#1f160b' },
  Mother:  { bg: '#331b26', b1: '#522a3c', b2: '#211018' },
  Sori:    { bg: '#142c33', b1: '#21454f', b2: '#0b1c21' },
  Visitor: { bg: '#1c2530', b1: '#2e3c4d', b2: '#111821' },
  memory:  { bg: '#2e2014', b1: '#4d351e', b2: '#1c120a' },
  secret:  { bg: '#1d1433', b1: '#312154', b2: '#110b21' },
  side:    { bg: '#112633', b1: '#1d4054', b2: '#0a1821' },
  rumor:   { bg: '#2e2012', b1: '#4a3319', b2: '#1c1309' },
};

const PORTRAITS = {
  // Hero traveler: chestnut swept hair, golden headband, amber scarf, forest-amber cloak, brass lantern clasp
  hero: pxRects([
    '........kkkkkkkk........',
    '......kkhHHHHHhhkk......',
    '.....khHhhHHHHhhhkk.....',
    '....khhHHHHHHHHhhhkk....',
    '...khhbbbbbbbbbbhhhkk...',
    '...khbggggggggggbhhkk...',
    '..khhhkhhhhhhhhkhhhhk...',
    '..khkhsfssssssfskhhkk...',
    '..khksssfssssfssskhkk...',
    '..kdksskssffssksdkdkk...',
    '..kdksdkkwksswkksdkdk...',
    '...kdsdsskssssksdsdk....',
    '...kddssrffffffrssdk....',
    '....kdddsssdskssddk.....',
    '.....kkddssssssddkk..kk.',
    '....kkkggggggggggkkkklk.',
    '..kkcCCgYYYYYYYYgCCkkllk',
    '.kcCCCCggggggggggCCCkklk',
    'kcCCCCccggYYYYggccCCCck.',
    'kCCDDCCcccggggcccCCDDCCk',
    'kCCDDCCcCCCCCCCCcCCDDCCk',
    'kCDDDCCcCCDDDDCCcCCDDDCk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ], {
    ...SKIN,
    H: '#8c5a37', h: '#5e3820',
    b: '#c9882c', g: '#ffd966', Y: '#fff1ad',
    C: '#c96f32', c: '#e8954f', D: '#87411c',
    l: '#ffe47a',
  }),

  // Auren: wise elder with silver parted hair, beard, royal violet hooded cloak, gold stole, star brooch
  Auren: pxRects([
    '........qqqqqqqq........',
    '......qqHHHHHHHHqq......',
    '.....qHHhhhhhhhhHHq.....',
    '....qHHhHHhhhHHhhHHq....',
    '...qHHhhhhhhhhhhhhHHq...',
    '..qHHhHHssssssHHhhHHq...',
    '..qHHhHHfssssfHHhhHHq...',
    '..qHHhsHffffffHsHhHHq...',
    '..qHHhsHHhhhhHHsHhHHq...',
    '..qdhsskwksskwkssshdq...',
    '..qdhssskssssksssshdq...',
    '...qdsHHssssssHHsdq.....',
    '...qdHHHHHHHHHHHHdq.....',
    '....qHHhHhhhhHhHHq......',
    '....qHhhHHHHHHhhHq...qq.',
    '...qqCCqggYYggqCCqq.qgyq',
    '..qCCCCggYYYYggCCCqqgygq',
    '.qCCCCCgCggggCgCCCCqqgq.',
    'qCCDDCCcCCggCCcCCDDCCqq.',
    'qCCDDCCcCCCCCCcCCDDCCq..',
    'qCDDDCCcCCDDCCcCCDDDCq..',
    'qDDDDCCcCCDDCCcCCDDDDq..',
    'qDDDDCCcCCDDCCcCCDDDDq..',
    'qqqqqqqqqqqqqqqqqqqqqqqq',
  ], {
    ...SKIN, k: INK_COOL,
    H: '#ebe5d8', h: '#b5ab9a',
    C: '#6d54a3', c: '#9478d1', D: '#46326e',
    g: '#d99e3b', Y: '#fff0ad', y: '#ffe073',
  }),

  // Lyra: gentle clinic healer with cocoa hair, emerald leaf clip, cream collar, teal cloak, healing cross pendant
  Lyra: pxRects([
    '........kkkkkkkk........',
    '......kkHHHHHHHHkk......',
    '.....kHHhHHHHHHhHHk..kk.',
    '....kHHhhHHHHHHhhHHkkllk',
    '...kHHhHHhhHHhhHHhHkkLLk',
    '..kHHhHsshhhhhhssHhHkk..',
    '..kHHhsfssssssssfshHk...',
    '..khHksfssssssssfskhk...',
    '..khhksfskssssksfskhk...',
    '..kdkkskkwksskwkkskdk...',
    '..kdkssskssssssskssdk...',
    '...kdsssrssssssrssdk....',
    '...kddsssfssddsssddk....',
    '....kdddssssssssddk.....',
    '...khkwwkkkkkkkkwwkhk...',
    '..khkkwwggWWWWggwwkkhk..',
    '.kcCCkwwgWWWWWWgwwkCCck.',
    'kcCCCCwwggWWWWggwwCCCCck',
    'kCCDDCCwwggggggwwCCDDCCk',
    'kCCDDCCcCCggWWggcCCDDCCk',
    'kCDDDCCcCCDDDDCCcCCDDDCk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ], {
    ...SKIN,
    H: '#784c3e', h: '#4a2c24',
    l: '#9effdc', L: '#36b58f',
    C: '#359c8b', c: '#5cccb6', D: '#1d6157',
    w: '#f7f0e1', W: '#fffdf5', g: '#ffd96b',
  }),

  // Bram: sturdy blacksmith with spiky espresso hair, thick beard, rust apron, forge pauldrons, hammer tip
  Bram: pxRects([
    '.......k.kk..kk.k.......',
    '......kHHkHkkHkHHk..kkk.',
    '.....kHHHHHHHHHHHHkkMMMk',
    '....kHHhhHHHHhhHHHHkMGMk',
    '...kHHhhhhhhhhhhhhHHkMk.',
    '...kHhHssssssssssHhHkMk.',
    '...khHssffffffffssHhkMk.',
    '...khHshhsssssshhshhkMk.',
    '...kdsdkwksssskwkdsdkMk.',
    '...kdssskssssssskssdkMk.',
    '...kdHHHHHssssHHHHHdkMk.',
    '...kHHHHHHHHHHHHHHHHkMk.',
    '...kHhHHhhkkkkhhHHhHkMk.',
    '....kHHhhHHHHHHhhHHkMk..',
    '....kkhhhhHHHHhhhhkkMk..',
    '..kkMMkCCCCCCCCCCkMMkk..',
    '.kMMMMkCCYYYYYYCCkMMMMk.',
    'kMGGMMkCCYYYYYYCCkMMGGMk',
    'kMMMMMkCCCCCCCCCCkMMMMMk',
    'kMMDDMkCCDDCCDDCCkMMDDMk',
    'kMMDDMkCCDDCCDDCCkMMDDMk',
    'kDDDDMkCCDDCCDDCCkDDDDMk',
    'kDDDDMkCCCCCCCCCCkDDDDMk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ], {
    ...SKIN,
    H: '#543b31', h: '#2e1e18',
    C: '#b04832', c: '#d9694a', D: '#6b271a',
    M: '#6e737d', G: '#b8c4d4',
    Y: '#e8a85a',
  }),

  // Hana: cheerful hearth cook with cream bandana, chestnut hair, rosy cheeks, coral apron, wooden ladle
  Hana: pxRects([
    '.......kkkkkkkkkk.......',
    '.....kkwwwwWWWWwwkk.....',
    '....kwwWWWWWWWWWWwwk....',
    '...kwwRRRRRRRRRRRRwwk...',
    '...kHHhhHHHHHHHHhhHHk...',
    '..kHHhHsshhhhhhssHhHHk..',
    '..khHksfssssssssfskHhk..',
    '..khhksfssssssssfskhhk..',
    '..kdkkskkwksskwkkskdkk..',
    '..kdkssskssssssskssdk...',
    '...kdsrrrssssssrrrsdk...',
    '...kddssskkffkkssddk.kk.',
    '....kdddssssssssddk.kLLk',
    '....kkddddddddddddk.kllk',
    '...kkkwwYYYYYYYYwwkk.kk.',
    '..kcCCkwwwwWWWWwwkCCckk.',
    '.kcCCCCwwwwWWWWwwCCCCck.',
    'kcCCCCcwwwwwwwwwwcCCCCck',
    'kCCDDCCwwCCYYCCwwCCDDCCk',
    'kCCDDCCwwCCDDCCwwCCDDCCk',
    'kCDDDCCwwCCDDCCwwCCDDDCk',
    'kDDDDCCwwCCDDCCwwCCDDDDk',
    'kDDDDCCwwwwwwwwwwCCDDDDk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ], {
    ...SKIN,
    H: '#7a4938', h: '#4a281d',
    W: '#fff6e3', w: '#dfd0b8',
    R: '#e05d4f',
    C: '#e07260', c: '#f59c87', D: '#9e3e33',
    Y: '#ffd966', L: '#d99a55', l: '#995c26',
  }),

  // Milo: eager young courier with tousled hair, navy merchant cap, royal-blue vest, golden satchel buckle
  Milo: pxRects([
    '........kkkkkkkk........',
    '......kkCCCCCCCCkk......',
    '.....kCCccCCCCccCCk.....',
    '....kCCCCYYggYYCCCCk....',
    '...kkkkkkkkkkkkkkkkkk...',
    '...kHHhhHHHHHHHHhhHHk...',
    '..kHHhHsshhhhhhssHhHHk..',
    '..khHksfssssssssfskHhk..',
    '..kdkkskwksssskwkskdkk..',
    '..kdkkskwksssskwkskdk...',
    '..kdkssskssssssskssdk...',
    '...kdsssrssssssrssdk....',
    '...kddssskkffkkssddk....',
    '....kdddssssssssddk.....',
    '....kkddLddddddLddkk....',
    '..kkCCcLLwwwwwwLLcCCkk..',
    '.kcCCCCLLwwYYwwLLCCCCck.',
    'kcCCCCcLLwwggwwLLcCCCCck',
    'kCCDDCCLLLLYYYYLLCCDDCCk',
    'kCCDDCCcCCLLLLCCcCCDDCCk',
    'kCDDDCCcCCDDDDCCcCCDDDCk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ], {
    ...SKIN,
    H: '#8c5c3e', h: '#573623',
    C: '#4573bf', c: '#709ce0', D: '#27477a',
    L: '#9e6231', g: '#e09d38', Y: '#ffe378',
    w: '#f7f0df',
  }),

  // Kael: calm ranger with swept dark hair, crimson scarf, moss-teal hooded cloak, arrow fletch over shoulder
  Kael: pxRects([
    '..................kk.k..',
    '.......kkkkkkkk..kwwkk..',
    '.....kkHHHHHHHHkkwRRk...',
    '....kHHhhHHHHhhHHkkLk...',
    '...kHHhHhhhhhhHhHHkLk...',
    '..kHHhHsshhhhhhssHkLk...',
    '..khHksfssssssssfsHLk...',
    '..khhksfskssssksfsHLk...',
    '..kdkkskkwksskwkkskLk...',
    '..kdksssksssssssksdk....',
    '...kdssssssssssssdk.....',
    '...kddssssdsdsssddk.....',
    '....kdddssssssssddk.....',
    '...kkRRRRrrrrRRRRkk.....',
    '..kRRRRrrRRRRrrRRRRk....',
    '.kcCCRRrrrrrrrrRRCCck...',
    'kcCCCCRrrrrRRRRrCCCCck..',
    'kCCDDCCcCCRRRRCCcCCDDCCk',
    'kCCDDCCcCCLLLLCCcCCDDCCk',
    'kCDDDCCcCCDLLLCCcCCDDDCk',
    'kDDDDCCcCCDDLLCCcCCDDDDk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ], {
    ...SKIN,
    H: '#473335', h: '#291c1e',
    R: '#c4463d', r: '#eb6e63',
    C: '#41695f', c: '#659688', D: '#26423b',
    L: '#9c6233', w: '#f5efe6',
  }),

  // Minh: friendly farmer under wide woven straw sun hat with golden band, amber tunic, sprout sprig
  Minh: pxRects([
    '.......kkkkkkkkkk.......',
    '.....kkYYYYYYYYYYkk..k..',
    '....kYYyyyyyyyyyyYYkkLk.',
    '...kYYYYYYYYYYYYYYYYkllk',
    '..kYYggYYYYYYYYYYggYYkk.',
    '.kkkkkkkkkkkkkkkkkkkkkk.',
    'kggYYYYggRRRRggYYYYggyyk',
    '.kkkHHHHHHHHHHHHHHHHkkk.',
    '...kHHhHssssssHhHHk.....',
    '...khHksffffffskHhk.....',
    '...kdkkskwksskwkskdk....',
    '...kdkssskssssksssdk....',
    '...kdsssrssssssrssdk....',
    '....kddsssdsdsssddk.....',
    '....kkddLLwwwwLLddkk....',
    '..kkcCCcLLwwwwLLcCCckk..',
    '.kcCCCCcLLLLLLLLcCCCCck.',
    'kcCCCCccggYYYYggccCCCCck',
    'kCCDDCCcCCYYYYCCcCCDDCCk',
    'kCCDDCCcCCDDDDCCcCCDDCCk',
    'kCDDDCCcCCDDDDCCcCCDDDCk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ], {
    ...SKIN,
    H: '#543528', h: '#301d15',
    Y: '#f0cc6e', y: '#fff0ad', g: '#c9973b',
    R: '#d94d3b',
    C: '#d9963b', c: '#f2ba61', D: '#945d1f',
    L: '#56a65f', l: '#94f09d', w: '#f7efd9',
  }),

  // Mother: warm village mother with low bun & gold hairpin, rose-crimson shawl, cream dress, gold pendant
  Mother: pxRects([
    '......kkkkkkkkkk........',
    '.....kHHhHHHHhHHk...kk..',
    '....kHHhhHHHHhhHHkkkggk.',
    '...kHHhHHhhhhHHhHHkYYgk.',
    '..kHHhHsshhhhhhssHhkggk.',
    '..khHksfssssssssfskhkk..',
    '..khhksfssssssssfskhhk..',
    '..kdkkskkwksskwkkskdk...',
    '..kdkssskssssssskssdk...',
    '...kdsrrrssssssrrrsdk...',
    '...kddssskkffkkssddk....',
    '....kdddssssssssddk.....',
    '...kkCCkkkkkkkkCCkk.....',
    '..kcCCCwwwwYYwwwwCCCk...',
    '.kcCCCCwwwYYYYwwwCCCCk..',
    'kcCCCCcwwwgYYgwwwcCCCCk.',
    'kCCDDCCcCCggggCCcCCDDCCk',
    'kCCDDCCcCCCCCCCCcCCDDCCk',
    'kCDDDCCcCCwwwwCCcCCDDDCk',
    'kDDDDCCcCCwwwwCCcCCDDDDk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kDDDDCCcCCDDDDCCcCCDDDDk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ], {
    ...SKIN,
    H: '#613c43', h: '#382025',
    C: '#cc5e73', c: '#eb889a', D: '#873345',
    w: '#f7f0e4', g: '#d99e3b', Y: '#ffea94',
  }),

  // Sori: serene librarian/botanist with dark navy-plum bob, silver crescent clip, teal robe, gold stole, book edge
  Sori: pxRects([
    '........qqqqqqqq........',
    '......qqHHHHHHHHqq......',
    '.....qHHhhhhhhhhHHq.....',
    '....qHHhHqqsHHhhHHq.....',
    '...qHHhHsswhhshHhHHq....',
    '..qHHhHsshhhhhhssHhHq...',
    '..qhHksfssssssssfsHhq...',
    '..qhhksfssssssssfsHhq...',
    '..qdkkskkwksskwkksdkq...',
    '..qdkssskssssssskssdq...',
    '...qdsssrssssssrssdq....',
    '...qddsssfssddsssddq....',
    '....qdddssssssssddq..qq.',
    '...qqCCqggYYYYggqCCqqPPq',
    '..qCCCCggYYYYYYggCCCqPWq',
    '.qCCCCCgCggggggCgCCCqPWq',
    'qCCDDCCcCCggYYggcCCCqPWq',
    'qCCDDCCcCCDDDDCCcCCCqPPq',
    'qCDDDCCcCCDDDDCCcCCDDCCq',
    'qDDDDCCcCCDDDDCCcCCDDDDq',
    'qDDDDCCcCCDDDDCCcCCDDDDq',
    'qDDDDCCcCCDDDDCCcCCDDDDq',
    'qDDDDCCcCCDDDDCCcCCDDDDq',
    'qqqqqqqqqqqqqqqqqqqqqqqq',
  ], {
    ...SKIN, k: INK_COOL,
    H: '#443554', h: '#271e33',
    C: '#32827c', c: '#54b0a8', D: '#1b4f4b',
    g: '#d9a443', Y: '#fff0b3',
    P: '#754d9c', W: '#f7ead2',
  }),

  // Visitor: mysterious hooded traveler with cowl shadow, warm bangs, brass clasp, glowing travel lantern
  Visitor: pxRects([
    '........qqqqqqqq........',
    '......qqCCCCCCCCqq......',
    '.....qCCccCCCCccCCq.....',
    '....qCCCCCCCCCCCCCCq....',
    '...qCCDDDDDDDDDDDDCCq...',
    '..qCCDDhHHHHHHHHhDDCCq..',
    '..qCDDhHsshhhhssHhDCCq..',
    '..qCDDsfssssssssfsDCCq..',
    '..qCDDsdkwksskwkdsDCCq..',
    '..qCDdsskssssssksdDCCq..',
    '...qCDdsssssssssdDCCq...',
    '...qCDddsssddsssddCCq...',
    '....qCDddssssssddCCq.qq.',
    '....qqCDdggggggdCCqqqggq',
    '...qCCcCggYYYYggCcCCqyYq',
    '..qCCCCCggggggggCCCCqYWq',
    '.qCCCCcCCCCCCCCCCcCCqyYq',
    'qCCDDCCcCCggggCCcCCCqggq',
    'qCCDDCCcCCDDDDCCcCCCqqq.',
    'qCDDDCCcCCDDDDCCcCCDDCCq',
    'qDDDDCCcCCDDDDCCcCCDDDDq',
    'qDDDDCCcCCDDDDCCcCCDDDDq',
    'qDDDDCCcCCDDDDCCcCCDDDDq',
    'qqqqqqqqqqqqqqqqqqqqqqqq',
  ], {
    ...SKIN, k: INK_COOL,
    H: '#6b4e3d', h: '#3d2b20',
    C: '#586e85', c: '#819cb8', D: '#334252',
    g: '#c98e3b', y: '#ffd866', Y: '#ffe894', W: '#fffdf0',
  }),

  // Memory emblem: 24x24 glowing ancient parchment scroll with crimson wax seal & golden motes
  memory: pxRects([
    '........................',
    '..s...................s.',
    '........................',
    '....kkkkkkkkkkkkkkkk....',
    '...kggYYYYYYYYYYYYggk...',
    '...kgGggggggggggggGgk...',
    '....kkWWWWWWWWWWWWkk....',
    '.....kWWWWWWWWWWWSk...s.',
    '.....kWWBBBBBBBBWSk.....',
    '.s...kWWWWWWWWWWWSk.....',
    '.....kWWBBBBBBBWWSk.....',
    '.....kWWWWWWWWWWWSk.....',
    '.....kWWBBBBWrrWWSk.....',
    '.....kWWWWWWrRRrWSk.....',
    '.....kWWWWWWrrrrWSk.....',
    '.....kWWSSSSWrrWWSk..s..',
    '....kkSSSSSSSDSSSkk.....',
    '...kggYYYYYYYYYYYYggk...',
    '...kGGggggggggggggGGk...',
    '....kkkkkkkkkkkkkkkk....',
    '........................',
    '...s.............s......',
    '........................',
    '........................',
  ], {
    k: INK,
    W: '#fff4d6', S: '#d9bc86', B: '#734a26',
    Y: '#ffd973', g: '#c98e3b', G: '#87551c',
    R: '#ff7066', r: '#cc2e29', D: '#8c1c18',
    s: '#ffe48a',
  }),

  // Secret emblem: 24x24 ornate brass key & glowing emerald rune crystal on twilight backdrop
  secret: pxRects([
    '........................',
    '...........q............',
    '..m.......qEq.......m...',
    '.........qEEEq..........',
    '........qEEWEEq.........',
    '........qEEWEEq.........',
    '....q...qEeWEeq...m.....',
    '....qqqqqEEeEEqqqqq.....',
    '...qHHYYYeEEEeYYYGGq....',
    '...qYKqYqEEeEEqGGqGq....',
    '...qYKqYqqqqqqqGGqGq....',
    '...qHHYYYYYYYYYGGqq.....',
    '....qqqYYYYGGGGGqq..q...',
    '.......qGGq..qGGq.......',
    '.......qGGq..qGGq.......',
    '.......qGGq..qYYq.......',
    '.......qDDqqqYDDq.......',
    '.......qDDYDDYDDq.......',
    '.......qDDq..qq.........',
    '.......qDDq.............',
    '........qq..............',
    '....m.............m.....',
    '........................',
    '........................',
  ], {
    q: INK_COOL,
    E: '#5ce8b9', e: '#239c76', W: '#e8fff7',
    H: '#fff5bf', Y: '#ffd966', G: '#c98b2c', D: '#875617',
    K: '#26173d', m: '#cfa3ff',
  }),

  // Side quest emblem: 24x24 glowing cyan-gold star compass rose
  side: pxRects([
    '........................',
    '...........qq...........',
    '..........qWWq......s...',
    '...s......qWCq..........',
    '.........qWWCCq.........',
    '........qWWCCCDq........',
    '........qWWCCCDq........',
    '......qqqWYHHYDqqq......',
    '....qqWWWYHWWYYDDDqq....',
    '..qqWWWWWYHWWYYDDDDDqq..',
    '.qWWCCCCCYYYYYYDDDDDDDq.',
    '.qCCCCCCCYYYYYYDDDDDDDq.',
    '..qqCCCCCGYGGYGDDDDDqq..',
    '....qqCCCGYGGYGDDDqq....',
    '......qqqGGGGGqqq.......',
    '........qGGDDDq.........',
    '........qGGDDDq.........',
    '.........qGDDq..........',
    '....s....qGDDq.....s....',
    '..........qDq...........',
    '...........qq...........',
    '........................',
    '........................',
    '........................',
  ], {
    q: INK_COOL,
    W: '#e8fcff', C: '#6cf0ff', D: '#277a9e',
    H: '#fff7c2', Y: '#ffd859', G: '#d69531',
    s: '#8ef5ff',
  }),

  // Rumor emblem: 24x24 glowing hanging brass village lantern with firefly sparks
  rumor: pxRects([
    '........................',
    '...........kk...........',
    '...s......kggk..........',
    '..........kYYk.....s....',
    '........kkkkkkkk........',
    '......kkGGGGGGGGkk......',
    '.....kggYYYYYYYYggk.....',
    '....kkkkkkkkkkkkkkkk....',
    '....kgkOOOOOOOOGkgk.....',
    '....kgkOYWWWWYOGkgk..s..',
    '.s..kgkOYWWWWYOGkgk.....',
    '....kgkOYWWWWYOGkgk.....',
    '....kgkOYYYYYYOGkgk.....',
    '....kgkOOOOOOOOGkgk.....',
    '....kgkGGYYYYGGkgk......',
    '....kkkkkkkkkkkkkkkk....',
    '.....kGGGGggggGGGGk.....',
    '......kkDDDDDDDDkk......',
    '........kkkkkkkk........',
    '..........s..s..........',
    '........................',
    '.....s............s.....',
    '........................',
    '........................',
  ], {
    k: INK,
    g: '#c98a38', G: '#7d4d1d', D: '#4a290f',
    Y: '#ffd966', O: '#d96926', W: '#fff9d6',
    s: '#ffe48a',
  }),
};

export function Portrait({ id, size = 40 }) {
  const art = PORTRAITS[id];
  const bd = PORTRAIT_BACKDROPS[id];
  if (!art || !bd) return null;
  return (
    <span className="lan-portrait" style={{ width: size, height: size, background: bd.bg }} aria-hidden="true">
      <svg viewBox="0 0 24 24" width={size} height={size} shapeRendering="crispEdges">
        {/* Stepped inner pixel vignette backdrop */}
        <rect x="0" y="0" width="24" height="24" fill={bd.b2} />
        <rect x="2" y="2" width="20" height="20" fill={bd.bg} />
        <rect x="4" y="4" width="16" height="16" fill={bd.b1} />
        <rect x="5" y="3" width="14" height="18" fill={bd.b1} />
        <rect x="3" y="5" width="18" height="14" fill={bd.b1} />
        {/* Corner rivet dots */}
        <rect x="1" y="1" width="1" height="1" fill="#8f6b3a" />
        <rect x="22" y="1" width="1" height="1" fill="#8f6b3a" />
        <rect x="1" y="22" width="1" height="1" fill="#5e4321" />
        <rect x="22" y="22" width="1" height="1" fill="#5e4321" />
        {art}
      </svg>
    </span>
  );
}

export function PixelIcon({ name, size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`px-icon ${className}`.trim()}
    >
      {icons[name]}
    </svg>
  );
}
