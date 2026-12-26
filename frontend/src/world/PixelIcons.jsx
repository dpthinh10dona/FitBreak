const INK = '#1a100c';

const icons = {
  // Steaming hearth soup pot (Kitchen / Hana)
  pot: (
    <>
      {/* Steam */}
      <rect x="5" y="1" width="1" height="2" fill="#fff4d6" />
      <rect x="6" y="2" width="1" height="1" fill="#ffe0a3" />
      <rect x="9" y="1" width="1" height="2" fill="#fff4d6" />
      <rect x="10" y="0" width="1" height="1" fill="#fff4d6" />
      {/* Lid outline & dome */}
      <rect x="6" y="4" width="4" height="1" fill={INK} />
      <rect x="7" y="4" width="2" height="1" fill="#e6a95a" />
      <rect x="3" y="5" width="10" height="2" fill={INK} />
      <rect x="4" y="5" width="8" height="1" fill="#f3be72" />
      <rect x="3" y="6" width="10" height="1" fill="#c97b3b" />
      {/* Handles */}
      <rect x="1" y="7" width="2" height="2" fill={INK} />
      <rect x="2" y="8" width="1" height="1" fill="#b86932" />
      <rect x="13" y="7" width="2" height="2" fill={INK} />
      <rect x="13" y="8" width="1" height="1" fill="#b86932" />
      {/* Pot body */}
      <rect x="2" y="7" width="12" height="6" fill={INK} />
      <rect x="3" y="13" width="10" height="2" fill={INK} />
      <rect x="3" y="8" width="10" height="5" fill="#9c482d" />
      <rect x="4" y="13" width="8" height="1" fill="#6b2b1d" />
      {/* Broth rim & warm highlight */}
      <rect x="3" y="8" width="10" height="1" fill="#d97b43" />
      <rect x="4" y="9" width="2" height="3" fill="#e89a56" />
      <rect x="4" y="9" width="1" height="2" fill="#ffd99e" />
      <rect x="10" y="9" width="2" height="4" fill="#702f20" />
      {/* Feet */}
      <rect x="4" y="14" width="2" height="1" fill="#3a1912" />
      <rect x="10" y="14" width="2" height="1" fill="#3a1912" />
    </>
  ),

  // Healing emerald heart with cross (Clinic / Lyra)
  heart: (
    <>
      {/* Outline */}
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
      {/* Fill */}
      <rect x="3" y="3" width="4" height="2" fill="#5ce1b8" />
      <rect x="9" y="3" width="4" height="2" fill="#36b58f" />
      <rect x="2" y="4" width="12" height="5" fill="#2ea884" />
      <rect x="3" y="9" width="10" height="2" fill="#228568" />
      <rect x="4" y="11" width="8" height="1" fill="#1a6952" />
      <rect x="5" y="12" width="6" height="1" fill="#1a6952" />
      <rect x="6" y="13" width="4" height="1" fill="#134f3e" />
      <rect x="7" y="14" width="2" height="1" fill="#134f3e" />
      {/* Highlight */}
      <rect x="3" y="4" width="3" height="2" fill="#a8ffe0" />
      <rect x="3" y="6" width="1" height="1" fill="#7ff2ca" />
      {/* Healing cross */}
      <rect x="7" y="5" width="2" height="6" fill="#fff9e6" />
      <rect x="5" y="7" width="6" height="2" fill="#fff9e6" />
      <rect x="7" y="10" width="2" height="1" fill="#d9f5e6" />
    </>
  ),

  // Adventurer leather satchel (Bag / Keeper)
  bag: (
    <>
      {/* Handle */}
      <rect x="5" y="1" width="6" height="2" fill={INK} />
      <rect x="6" y="2" width="4" height="1" fill="#b87639" />
      {/* Outer silhouette */}
      <rect x="3" y="3" width="10" height="1" fill={INK} />
      <rect x="2" y="4" width="12" height="10" fill={INK} />
      <rect x="3" y="14" width="10" height="1" fill={INK} />
      {/* Lower body */}
      <rect x="3" y="8" width="10" height="5" fill="#9c5a2c" />
      <rect x="3" y="12" width="10" height="1" fill="#6b3719" />
      {/* Side straps */}
      <rect x="4" y="8" width="2" height="5" fill="#6e3a1c" />
      <rect x="10" y="8" width="2" height="5" fill="#6e3a1c" />
      {/* Top flap */}
      <rect x="3" y="4" width="10" height="4" fill="#d48a46" />
      <rect x="3" y="4" width="10" height="1" fill="#f0b672" />
      <rect x="3" y="7" width="10" height="1" fill="#522914" />
      <rect x="4" y="8" width="8" height="1" fill="#824520" />
      {/* Brass buckle */}
      <rect x="6" y="7" width="4" height="3" fill={INK} />
      <rect x="7" y="7" width="2" height="3" fill="#ffcf5c" />
      <rect x="7" y="7" width="2" height="1" fill="#fff0ad" />
    </>
  ),

  // Parchment quest scroll with wax seal (Quests / Journal)
  scroll: (
    <>
      {/* Top wooden roll */}
      <rect x="2" y="1" width="12" height="3" fill={INK} />
      <rect x="3" y="2" width="10" height="1" fill="#e6b05c" />
      <rect x="2" y="2" width="1" height="1" fill="#8f5127" />
      <rect x="13" y="2" width="1" height="1" fill="#8f5127" />
      {/* Body outline */}
      <rect x="3" y="4" width="10" height="9" fill={INK} />
      {/* Parchment */}
      <rect x="4" y="4" width="8" height="8" fill="#f5deb3" />
      <rect x="4" y="4" width="8" height="1" fill="#fff3d6" />
      <rect x="11" y="4" width="1" height="8" fill="#cfa870" />
      {/* Quest text lines */}
      <rect x="5" y="6" width="5" height="1" fill="#6b4423" />
      <rect x="5" y="8" width="6" height="1" fill="#6b4423" />
      <rect x="5" y="10" width="3" height="1" fill="#8c6239" />
      {/* Wax seal */}
      <rect x="9" y="9" width="3" height="3" fill="#d93b3b" />
      <rect x="9" y="9" width="2" height="2" fill="#ff665c" />
      <rect x="10" y="12" width="1" height="1" fill="#a82626" />
      {/* Bottom roll */}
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
      {/* Panel 1 */}
      <rect x="2" y="4" width="3" height="8" fill="#ebd29e" />
      <rect x="2" y="5" width="2" height="3" fill="#62a858" />
      <rect x="3" y="9" width="2" height="2" fill="#4f99b8" />
      {/* Panel 2 (middle fold shadow) */}
      <rect x="6" y="3" width="4" height="8" fill="#d4b57e" />
      <rect x="6" y="4" width="2" height="2" fill="#52914b" />
      <rect x="7" y="7" width="3" height="2" fill="#4585a3" />
      <rect x="8" y="4" width="1" height="1" fill="#825329" />
      <rect x="6" y="9" width="1" height="1" fill="#825329" />
      {/* Panel 3 */}
      <rect x="11" y="4" width="3" height="8" fill="#f5e3ba" />
      <rect x="11" y="4" width="3" height="1" fill="#fff4d6" />
      {/* Red X mark */}
      <rect x="11" y="6" width="1" height="1" fill="#d9382e" />
      <rect x="13" y="6" width="1" height="1" fill="#d9382e" />
      <rect x="12" y="7" width="1" height="1" fill="#ff5e4d" />
      <rect x="11" y="8" width="1" height="1" fill="#d9382e" />
      <rect x="13" y="8" width="1" height="1" fill="#d9382e" />
      {/* Fold crease highlight */}
      <rect x="5" y="4" width="1" height="7" fill="#a88754" />
      <rect x="10" y="4" width="1" height="7" fill="#a88754" />
    </>
  ),

  // Riveted antique brass gear (Menu / Settings)
  gear: (
    <>
      {/* Cardinal teeth */}
      <rect x="6" y="1" width="4" height="2" fill={INK} />
      <rect x="6" y="13" width="4" height="2" fill={INK} />
      <rect x="1" y="6" width="2" height="4" fill={INK} />
      <rect x="13" y="6" width="2" height="4" fill={INK} />
      {/* Diagonal teeth */}
      <rect x="3" y="3" width="2" height="2" fill={INK} />
      <rect x="11" y="3" width="2" height="2" fill={INK} />
      <rect x="3" y="11" width="2" height="2" fill={INK} />
      <rect x="11" y="11" width="2" height="2" fill={INK} />
      {/* Ring */}
      <rect x="4" y="3" width="8" height="10" fill={INK} />
      <rect x="3" y="4" width="10" height="8" fill={INK} />
      {/* Brass teeth fills */}
      <rect x="7" y="2" width="2" height="2" fill="#ffd980" />
      <rect x="7" y="12" width="2" height="2" fill="#b3742e" />
      <rect x="2" y="7" width="2" height="2" fill="#e6a952" />
      <rect x="12" y="7" width="2" height="2" fill="#b3742e" />
      <rect x="4" y="4" width="1" height="1" fill="#ffe8ad" />
      <rect x="11" y="4" width="1" height="1" fill="#d99a45" />
      <rect x="4" y="11" width="1" height="1" fill="#c98838" />
      <rect x="11" y="11" width="1" height="1" fill="#996023" />
      {/* Main ring fill */}
      <rect x="4" y="4" width="8" height="8" fill="#e0a54d" />
      <rect x="5" y="4" width="6" height="1" fill="#fff0ba" />
      <rect x="4" y="5" width="1" height="4" fill="#ffda85" />
      <rect x="5" y="11" width="6" height="1" fill="#9e6224" />
      <rect x="11" y="7" width="1" height="4" fill="#a86b2a" />
      {/* Center hole */}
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
      {/* Sound waves */}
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
      {/* Red X */}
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
      {/* Shadow/outline */}
      <rect x="4" y="1" width="8" height="2" fill={INK} />
      <rect x="3" y="2" width="10" height="4" fill={INK} />
      <rect x="7" y="6" width="5" height="2" fill={INK} />
      <rect x="6" y="7" width="4" height="4" fill={INK} />
      <rect x="6" y="11" width="4" height="4" fill={INK} />
      {/* Golden mark */}
      <rect x="5" y="2" width="6" height="1" fill="#fff2ba" />
      <rect x="4" y="3" width="2" height="2" fill="#ffd97a" />
      <rect x="9" y="3" width="3" height="2" fill="#ffcf5c" />
      <rect x="8" y="5" width="3" height="2" fill="#f0b043" />
      <rect x="7" y="7" width="2" height="3" fill="#e6a037" />
      {/* Dot */}
      <rect x="7" y="12" width="2" height="2" fill="#ffd97a" />
      <rect x="7" y="12" width="2" height="1" fill="#fff2ba" />
    </>
  ),

  lantern: (
    <>
      <rect x="6" y="1" width="4" height="2" fill={INK} />
      <rect x="4" y="3" width="8" height="2" fill={INK} />
      <rect x="3" y="5" width="10" height="7" fill={INK} />
      <rect x="4" y="12" width="8" height="2" fill={INK} />
      <rect x="5" y="3" width="6" height="1" fill="#d99a45" />
      <rect x="4" y="5" width="8" height="7" fill="#c95b26" />
      <rect x="5" y="6" width="6" height="5" fill="#ffdf7d" />
      <rect x="6" y="7" width="4" height="3" fill="#fff8d6" />
      <rect x="5" y="12" width="6" height="1" fill="#8f5127" />
    </>
  ),

  wood: (
    <>
      <rect x="2" y="5" width="12" height="6" fill={INK} />
      <rect x="3" y="6" width="10" height="4" fill="#9c5a2c" />
      <rect x="3" y="6" width="10" height="1" fill="#c98042" />
      <rect x="11" y="6" width="2" height="4" fill="#f0d29c" />
      <rect x="12" y="7" width="1" height="2" fill="#8f5127" />
    </>
  ),

  coin: (
    <>
      <rect x="5" y="2" width="6" height="12" fill={INK} />
      <rect x="3" y="4" width="10" height="8" fill={INK} />
      <rect x="4" y="4" width="8" height="8" fill="#e6a637" />
      <rect x="5" y="3" width="6" height="10" fill="#ffd966" />
      <rect x="6" y="4" width="3" height="2" fill="#fff6cc" />
      <rect x="7" y="6" width="2" height="4" fill="#b87420" />
    </>
  ),

  energy: (
    <>
      <rect x="7" y="1" width="5" height="5" fill={INK} />
      <rect x="4" y="5" width="9" height="4" fill={INK} />
      <rect x="4" y="8" width="5" height="7" fill={INK} />
      <rect x="8" y="2" width="3" height="4" fill="#ffe66d" />
      <rect x="5" y="6" width="7" height="2" fill="#ffd038" />
      <rect x="5" y="8" width="3" height="5" fill="#fff6b8" />
    </>
  ),

  sword: (
    <>
      <rect x="11" y="2" width="3" height="3" fill={INK} />
      <rect x="9" y="4" width="4" height="4" fill={INK} />
      <rect x="6" y="7" width="5" height="4" fill={INK} />
      <rect x="3" y="10" width="4" height="4" fill={INK} />
      <rect x="10" y="3" width="3" height="3" fill="#e8f7ff" />
      <rect x="8" y="5" width="3" height="3" fill="#9ccbe0" />
      <rect x="6" y="8" width="3" height="2" fill="#f0c46c" />
      <rect x="4" y="11" width="2" height="2" fill="#8f5127" />
    </>
  ),

  shield: (
    <>
      <rect x="3" y="2" width="10" height="8" fill={INK} />
      <rect x="4" y="10" width="8" height="3" fill={INK} />
      <rect x="6" y="13" width="4" height="2" fill={INK} />
      <rect x="4" y="3" width="8" height="6" fill="#5295c4" />
      <rect x="5" y="9" width="6" height="3" fill="#3a729c" />
      <rect x="7" y="4" width="2" height="8" fill="#ffe082" />
      <rect x="5" y="6" width="6" height="2" fill="#ffe082" />
    </>
  ),

  chest: (
    <>
      <rect x="2" y="4" width="12" height="10" fill={INK} />
      <rect x="3" y="5" width="10" height="3" fill="#c97d38" />
      <rect x="3" y="8" width="10" height="5" fill="#944d23" />
      <rect x="3" y="8" width="10" height="1" fill="#e6b05c" />
      <rect x="7" y="7" width="2" height="3" fill="#ffdf6b" />
    </>
  ),

  star: (
    <>
      <rect x="7" y="1" width="2" height="14" fill="#ffe680" />
      <rect x="2" y="7" width="12" height="2" fill="#ffe680" />
      <rect x="5" y="5" width="6" height="6" fill="#fff7cc" />
      <rect x="6" y="6" width="4" height="4" fill="#ffbe3b" />
    </>
  ),

  book: (
    <>
      <rect x="3" y="2" width="10" height="12" fill={INK} />
      <rect x="4" y="3" width="8" height="10" fill="#774c9c" />
      <rect x="4" y="3" width="2" height="10" fill="#4f2f6b" />
      <rect x="6" y="5" width="4" height="1" fill="#ffe49e" />
      <rect x="6" y="7" width="4" height="1" fill="#ffe49e" />
    </>
  ),

  flame: (
    <>
      <rect x="6" y="1" width="4" height="3" fill="#ff6f2e" />
      <rect x="4" y="4" width="8" height="6" fill="#e84526" />
      <rect x="3" y="8" width="10" height="5" fill="#d4351c" />
      <rect x="6" y="6" width="4" height="6" fill="#ffcf4d" />
      <rect x="7" y="9" width="2" height="3" fill="#fff8c2" />
    </>
  ),
};

const PORTRAIT_THEMES = {
  Auren:   { bg: '#2e2245', cloak: '#7760ae', hair: '#ded5c6', accent: '#ffcf6b', beard: true },
  Lyra:    { bg: '#163838', cloak: '#41b49d', hair: '#54352e', accent: '#a8ffe0' },
  Bram:    { bg: '#3b211a', cloak: '#a94732', hair: '#3b2822', accent: '#c9d4e0', beard: true },
  Hana:    { bg: '#452626', cloak: '#eb796a', hair: '#4a2a24', accent: '#fff2d6' },
  Milo:    { bg: '#1d2f4d', cloak: '#5584d1', hair: '#5c3c28', accent: '#ffcf5c' },
  Kael:    { bg: '#1f3632', cloak: '#4e726a', hair: '#2c1f21', accent: '#c4463d' },
  Minh:    { bg: '#3d2e18', cloak: '#e6a84a', hair: '#3a221d', accent: '#fff2b8' },
  Mother:  { bg: '#3f2230', cloak: '#d46b7d', hair: '#3d252b', accent: '#ffdf88' },
  Sori:    { bg: '#183838', cloak: '#3e9c8c', hair: '#2c1f24', accent: '#f0cf80' },
  Visitor: { bg: '#26303d', cloak: '#6d8299', hair: '#4d3a2f', accent: '#ffe1a3' },
  hero:    { bg: '#2c1f16', cloak: '#c96f32', hair: '#4d3121', accent: '#ffe082' },
  memory:  { bg: '#3a2a1c', cloak: '#c98e40', hair: '#fff2d6', accent: '#ffe082', scroll: true },
  rumor:   { bg: '#382716', cloak: '#c98e40', hair: '#fff2d6', accent: '#ffcf5c', icon: 'lantern' },
  side:    { bg: '#16303d', cloak: '#3e8f9e', hair: '#e8fbff', accent: '#6cf0ff', icon: 'star' },
  secret:  { bg: '#261a3b', cloak: '#7d52c4', hair: '#ffe8a3', accent: '#6effb5', icon: 'star' },
};

export function Portrait({ id, size = 40 }) {
  const theme = PORTRAIT_THEMES[id];
  if (!theme) return null;
  if (theme.scroll || theme.icon) {
    return (
      <span className="lan-portrait" style={{ width: size, height: size, background: theme.bg }} aria-hidden="true">
        <PixelIcon name={theme.icon || 'scroll'} size={Math.round(size * 0.72)} />
      </span>
    );
  }
  return (
    <span className="lan-portrait" style={{ width: size, height: size, background: theme.bg }} aria-hidden="true">
      <svg viewBox="0 0 16 16" width={size} height={size} shapeRendering="crispEdges">
        {/* Shoulders / cloak */}
        <rect x="2" y="11" width="12" height="5" fill={INK} />
        <rect x="3" y="12" width="10" height="4" fill={theme.cloak} />
        <rect x="6" y="12" width="4" height="2" fill={theme.accent} />
        {/* Head */}
        <rect x="4" y="3" width="8" height="9" fill={INK} />
        <rect x="5" y="4" width="6" height="7" fill="#ffd09b" />
        {/* Hair / hat */}
        <rect x="3" y="2" width="10" height="3" fill={theme.hair} />
        <rect x="4" y="4" width="1" height="4" fill={theme.hair} />
        <rect x="11" y="4" width="1" height="4" fill={theme.hair} />
        {/* Eyes */}
        <rect x="6" y="7" width="1" height="2" fill={INK} />
        <rect x="9" y="7" width="1" height="2" fill={INK} />
        {/* Beard or blush */}
        {theme.beard ? (
          <rect x="5" y="9" width="6" height="2" fill={theme.hair} />
        ) : (
          <>
            <rect x="5" y="9" width="1" height="1" fill="#f29b88" />
            <rect x="10" y="9" width="1" height="1" fill="#f29b88" />
          </>
        )}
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
