// Shared procedural JRPG Web Audio singleton for Vitalia — Người giữ đèn.
// Pure Web Audio synthesis: bespoke instruments, composed 16-step room themes,
// filtered ambient soundscapes, instant room-entry stingers, periodic room
// foley, and pitch-varied combat/UI SFX. Zero external audio files.

const STORAGE = {
  master: 'villageSound',
  bgm: 'vitaliaBgm',
  sfx: 'vitaliaSfx',
  vol: 'vitaliaVol',
};

// Every location has a composed 16-step signature theme, distinct lead/arp
// voice pairing, bass & percussion groove, ambient bed, room-entry stinger,
// and periodic ambient foley profile.
const MOODS = {
  villageDay: {
    root: 60, scale: 'majorPent', bpm: 96,
    chords: [[0, 4, 7], [5, 9, 12], [7, 12, 14], [0, 4, 7]],
    lead: 'flute', leadOct: 12, arpVoice: 'lute', arpStyle: 'waltz',
    bassStyle: 'folk', padCut: 660, padGain: 0.026,
    rhythm: ['kick', null, 'shaker', null, null, 'shaker', null, null],
    theme: [7, null, 9, 7, 4, null, 2, 4, 7, null, 12, 9, 7, null, 4, null],
    counter: [null, null, null, null, null, null, null, 12, null, null, null, null, null, null, 16, null],
    amb: 'creek', entry: 'villageDay', foley: 'villageDay',
  },
  villageNight: {
    root: 57, scale: 'softMinor', bpm: 66,
    chords: [[0, 3, 7], [10, 14, 17], [3, 7, 12], [7, 10, 14]],
    lead: 'musicBox', leadOct: 12, arpVoice: 'harp', arpStyle: 'lullaby',
    bassStyle: 'soft', padCut: 520, padGain: 0.032,
    rhythm: [null, null, null, null, null, null, null, null],
    theme: [12, null, 10, null, 7, null, 3, null, 5, null, 7, 3, 2, null, 0, null],
    amb: 'night', entry: 'villageNight', foley: 'villageNight',
  },
  home: {
    root: 62, scale: 'majorPent', bpm: 74,
    chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 12, 14]],
    lead: 'lute', leadOct: 0, arpVoice: 'lute', arpStyle: 'fingerpick',
    counterVoice: 'musicBox', counterOct: 12,
    bassStyle: 'pedal', padCut: 580, padGain: 0.024,
    rhythm: [null, null, null, null, null, null, null, null],
    theme: [0, 4, 7, null, 9, 7, 4, null, 2, 4, 7, 9, 7, null, 4, null],
    counter: [null, null, null, 12, null, null, null, 14, null, null, null, 12, null, 16, null, null],
    amb: 'hearth', entry: 'home', foley: 'home',
  },
  shop: {
    root: 65, scale: 'major', bpm: 108,
    chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]],
    lead: 'harpsichord', leadOct: 12, arpVoice: 'harpsichord', arpStyle: 'stride',
    bassStyle: 'walk', padCut: 640, padGain: 0.018,
    rhythm: [null, 'shaker', null, 'shaker', null, 'shaker', null, 'shaker'],
    theme: [7, 9, 7, 4, 0, null, 4, 7, 9, null, 11, 12, 9, 7, 4, null],
    amb: 'shopHum', entry: 'shop', foley: 'shop',
  },
  care: {
    root: 64, scale: 'lydian', bpm: 68,
    chords: [[0, 4, 7], [2, 6, 9], [4, 7, 11], [0, 4, 7]],
    lead: 'kalimba', leadOct: 12, arpVoice: 'harp', arpStyle: 'shimmer',
    counterVoice: 'musicBox', counterOct: 12,
    bassStyle: 'float', padCut: 620, padGain: 0.03,
    rhythm: [null, null, null, null, null, null, null, null],
    theme: [0, null, 4, 6, 7, null, 11, null, 9, null, 7, 6, 4, null, 2, null],
    counter: [null, null, null, null, null, null, 14, null, null, null, null, null, null, null, 11, null],
    amb: 'breeze', entry: 'care', foley: 'care',
  },
  food: {
    root: 67, scale: 'majorPent', bpm: 112,
    chords: [[0, 4, 7], [5, 9, 12], [2, 7, 9], [7, 12, 14]],
    lead: 'marimba', leadOct: 0, arpVoice: 'lute', arpStyle: 'bounce',
    bassStyle: 'bounce', padCut: 640, padGain: 0.018,
    rhythm: ['wood', null, 'shaker', 'wood', 'kick', null, 'wood', 'shaker'],
    theme: [0, 4, 2, 7, 9, null, 7, 4, 12, 9, 7, 9, 4, 2, 0, null],
    amb: 'kitchen', entry: 'food', foley: 'food',
  },
  library: {
    root: 58, scale: 'dorian', bpm: 64,
    chords: [[0, 3, 7], [5, 9, 12], [3, 7, 10], [7, 10, 14]],
    lead: 'musicBox', leadOct: 12, arpVoice: 'pizz', arpStyle: 'pizz',
    bassStyle: 'sparse', padCut: 480, padGain: 0.025,
    rhythm: [null, null, 'wood', null, null, null, 'wood', null],
    theme: [0, null, 3, 5, 7, null, 9, 7, 10, null, 9, 5, 3, null, 2, null],
    amb: 'study', entry: 'library', foley: 'library',
  },
  forge: {
    root: 55, scale: 'dorian', bpm: 90,
    chords: [[0, 3, 7], [10, 14, 17], [5, 9, 12], [7, 10, 14]],
    lead: 'brass', leadOct: -12, arpVoice: 'lute', arpStyle: 'march',
    bassStyle: 'anvilMarch', padCut: 540, padGain: 0.032,
    // Crisp rhythmic anvil strikes strictly on beats 2 & 6!
    rhythm: ['kick', null, 'anvil', null, 'kick', 'shaker', 'anvil', 'shaker'],
    theme: [0, null, 0, 3, 5, null, 7, 5, 3, null, 5, 7, 10, null, 7, 3],
    amb: 'forge', entry: 'forge', foley: 'forge',
  },
  guild: {
    root: 57, scale: 'dorian', bpm: 100,
    chords: [[0, 3, 7], [7, 10, 14], [5, 9, 12], [3, 7, 10]],
    lead: 'brass', leadOct: 0, arpVoice: 'harpsichord', arpStyle: 'fanfare',
    bassStyle: 'march', padCut: 780, padGain: 0.034,
    rhythm: ['taiko', null, 'snare', null, 'taiko', 'snare', 'snare', null],
    theme: [0, null, 7, null, 12, 10, 7, null, 5, 7, 9, 12, 10, null, 7, null],
    amb: 'hall', entry: 'guild', foley: 'guild',
  },
  dungeon: {
    root: 50, scale: 'phrygian', bpm: 88,
    chords: [[0, 3, 7], [1, 5, 8], [10, 13, 17], [0, 3, 7]],
    lead: 'brass', leadOct: 0, arpVoice: 'pizz', arpStyle: 'volcano',
    counterVoice: 'anvil', counterOct: 0,
    bassStyle: 'anvilMarch', padCut: 440, padGain: 0.036,
    rhythm: ['taiko', null, null, 'shaker', 'taiko', null, 'anvil', null],
    theme: [0, null, 1, 0, 7, null, 5, 3, 1, null, 3, 5, 8, null, 7, 1],
    counter: [null, null, null, null, null, null, null, null, null, null, null, null, 0, null, null, null],
    amb: 'dungeonVault', entry: 'dungeon', foley: 'dungeon',
  },
  sanctum: {
    root: 62, scale: 'lydian', bpm: 60,
    chords: [[0, 4, 7], [6, 9, 12], [2, 6, 9], [7, 11, 14]],
    lead: 'musicBox', leadOct: 12, arpVoice: 'harp', arpStyle: 'celestial',
    counterVoice: 'kalimba', counterOct: 12,
    bassStyle: 'float', padCut: 680, padGain: 0.032,
    rhythm: [null, null, null, null, null, null, null, null],
    theme: [0, null, 6, 7, 11, null, 12, null, 9, null, 7, 6, 4, null, 2, null],
    counter: [null, null, null, 14, null, null, null, 18, null, null, null, 16, null, null, null, 14],
    amb: 'sanctumSpring', entry: 'sanctum', foley: 'sanctum',
  },
  market: {
    root: 65, scale: 'majorPent', bpm: 116,
    chords: [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 12, 14]],
    lead: 'marimba', leadOct: 12, arpVoice: 'lute', arpStyle: 'festive',
    bassStyle: 'syncopated', padCut: 680, padGain: 0.018,
    rhythm: ['shaker', 'wood', 'shaker', null, 'shaker', 'wood', 'shaker', 'wood'],
    theme: [4, 7, 9, 7, 12, 9, 7, 4, 2, 4, 7, 12, 14, 12, 9, 7],
    amb: 'riverMarket', entry: 'market', foley: 'market',
  },
  garden: {
    root: 64, scale: 'lydian', bpm: 66,
    chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [6, 9, 12]],
    lead: 'musicBox', leadOct: 12, arpVoice: 'harp', arpStyle: 'celestial',
    counterVoice: 'kalimba', counterOct: 12,
    bassStyle: 'float', padCut: 720, padGain: 0.03,
    rhythm: [null, null, null, null, null, null, null, null],
    theme: [7, null, 11, null, 14, 12, 11, null, 6, null, 9, 12, 11, null, 7, null],
    counter: [null, null, null, 16, null, null, null, 14, null, null, null, 16, null, null, null, 12],
    amb: 'garden', entry: 'garden', foley: 'garden',
  },
  field0: {
    // Heartwood: pastoral woodland flute & warm strummed lute
    root: 60, scale: 'majorPent', bpm: 84,
    chords: [[0, 4, 7], [4, 7, 12], [5, 9, 12], [7, 12, 14]],
    lead: 'flute', leadOct: 12, arpVoice: 'lute', arpStyle: 'waltz',
    bassStyle: 'folk', padCut: 620, padGain: 0.024,
    rhythm: [null, null, 'shaker', null, null, null, 'wood', null],
    theme: [0, null, 4, 7, 9, null, 7, 4, 7, 9, 12, null, 9, 7, 4, null],
    amb: 'wind', entry: 'field0', foley: 'field0',
  },
  field1: {
    // Lotus: koto/lute in Hirajoshi with serene water ripples
    root: 59, scale: 'hirajoshi', bpm: 72,
    chords: [[0, 3, 7], [8, 12, 15], [3, 7, 12], [7, 12, 15]],
    lead: 'lute', leadOct: 12, arpVoice: 'kalimba', arpStyle: 'ripple',
    bassStyle: 'pedal', padCut: 560, padGain: 0.026,
    rhythm: [null, null, null, 'wood', null, null, null, null],
    theme: [0, null, 3, 7, 8, null, 7, 3, 12, null, 8, 7, 3, null, 2, null],
    amb: 'waves', entry: 'field1', foley: 'field1',
  },
  field2: {
    // Sunstone: Phrygian brass/oud canyon march
    root: 56, scale: 'phrygian', bpm: 86,
    chords: [[0, 3, 7], [1, 5, 8], [3, 7, 10], [1, 5, 8]],
    lead: 'brass', leadOct: 0, arpVoice: 'lute', arpStyle: 'desert',
    bassStyle: 'syncopated', padCut: 660, padGain: 0.024,
    rhythm: ['kick', null, 'shaker', 'wood', null, 'shaker', 'kick', null],
    theme: [0, 1, 3, null, 7, 5, 3, 1, 0, null, 1, 3, 8, 7, 3, 1],
    amb: 'sand', entry: 'field2', foley: 'field2',
  },
  field3: {
    // Frostfall: crystalline music-box over glassy snow arps
    root: 62, scale: 'softMinor', bpm: 66,
    chords: [[0, 3, 7], [10, 14, 17], [7, 10, 14], [3, 7, 12]],
    lead: 'musicBox', leadOct: 12, arpVoice: 'harp', arpStyle: 'crystal',
    bassStyle: 'float', padCut: 740, padGain: 0.028,
    rhythm: [null, null, null, null, null, null, null, null],
    theme: [12, null, 7, null, 10, 7, 3, null, 14, null, 12, 10, 7, null, 5, null],
    amb: 'snow', entry: 'field3', foley: 'field3',
  },
  field4: {
    // Ember Caldera: taiko, anvil & heroic dark brass
    root: 52, scale: 'phrygian', bpm: 94,
    chords: [[0, 3, 7], [1, 5, 8], [8, 12, 15], [10, 13, 17]],
    lead: 'brass', leadOct: 0, arpVoice: 'lute', arpStyle: 'volcano',
    bassStyle: 'anvilMarch', padCut: 700, padGain: 0.032,
    rhythm: ['taiko', null, 'anvil', null, 'taiko', null, 'anvil', 'shaker'],
    theme: [0, null, 0, 1, 3, null, 7, 1, 8, null, 7, 5, 3, 1, 0, null],
    amb: 'rumble', entry: 'field4', foley: 'field4',
  },
  field5: {
    // Wisteria: warm floating kalimba & Lydian harp
    root: 61, scale: 'lydian', bpm: 70,
    chords: [[0, 4, 7], [9, 12, 16], [6, 9, 12], [4, 7, 11]],
    lead: 'kalimba', leadOct: 12, arpVoice: 'harp', arpStyle: 'drift',
    bassStyle: 'soft', padCut: 640, padGain: 0.028,
    rhythm: [null, null, null, null, null, null, null, null],
    theme: [4, null, 6, 7, 11, null, 9, 7, 12, null, 11, 9, 6, null, 4, null],
    amb: 'wisteria', entry: 'field5', foley: 'field5',
  },
  field6: {
    // Sea Mist: shimmering chimes & rolling ocean tide
    root: 54, scale: 'hirajoshi', bpm: 76,
    chords: [[0, 3, 7], [3, 7, 12], [8, 12, 15], [7, 12, 15]],
    lead: 'musicBox', leadOct: 12, arpVoice: 'kalimba', arpStyle: 'tide',
    bassStyle: 'pedal', padCut: 580, padGain: 0.028,
    rhythm: [null, null, null, null, null, 'shaker', null, null],
    theme: [7, null, 8, 12, 15, null, 12, 8, 7, null, 3, 7, 8, null, 3, null],
    amb: 'waves', entry: 'field6', foley: 'field6',
  },
  field7: {
    // Starlight: celestial high Lydian bells
    root: 64, scale: 'lydian', bpm: 62,
    chords: [[0, 4, 7], [2, 6, 9], [7, 11, 14], [9, 12, 16]],
    lead: 'musicBox', leadOct: 12, arpVoice: 'harp', arpStyle: 'starlight',
    counterVoice: 'kalimba', counterOct: 12,
    bassStyle: 'float', padCut: 820, padGain: 0.032,
    rhythm: [null, null, null, null, null, null, null, null],
    theme: [12, null, 14, 11, 16, null, 14, 12, 11, null, 9, 6, 7, null, 12, null],
    counter: [null, null, null, null, null, 19, null, null, null, null, null, 14, null, null, null, 18],
    amb: 'starlight', entry: 'field7', foley: 'field7',
  },
  battle: {
    root: 57, scale: 'battle', bpm: 132,
    chords: [[0, 3, 7], [3, 7, 10], [5, 10, 12], [7, 10, 15]],
    lead: 'brass', leadOct: 0, arpVoice: 'harpsichord', arpStyle: 'drive',
    counterVoice: 'marimba', counterOct: 12,
    bassStyle: 'drive', padCut: 940, padGain: 0.036,
    rhythm: ['kick', 'shaker', 'snare', 'shaker', 'kick', 'kick', 'snare', 'shaker'],
    theme: [0, 0, 7, 5, 3, 5, 7, 10, 12, 10, 7, 5, 3, 0, 5, 7],
    counter: [12, null, null, null, 10, null, null, null, 15, null, null, null, 12, null, 10, null],
    amb: 'wind', entry: 'battle', foley: 'battle',
  },
  battleRage: {
    root: 55, scale: 'phrygian', bpm: 150,
    chords: [[0, 3, 7], [1, 5, 8], [8, 12, 15], [10, 13, 17]],
    lead: 'brass', leadOct: 0, arpVoice: 'harpsichord', arpStyle: 'rage',
    counterVoice: 'anvil', counterOct: 0,
    bassStyle: 'rage', padCut: 1080, padGain: 0.04,
    rhythm: ['taiko', 'shaker', 'snare', 'kick', 'taiko', 'kick', 'snare', 'shaker'],
    theme: [0, 1, 0, 7, 8, 7, 3, 1, 0, 1, 7, 8, 12, 10, 8, 7],
    amb: 'tempest', entry: 'battleRage', foley: 'battleRage',
  },
};

const AMB_PRESETS = {
  none:        { f: 300,  q: 0.7, type: 'lowpass',  g: 0.0,   lfoF: 0.10, lfoA: 0 },
  creek:       { f: 980,  q: 1.5, type: 'bandpass', g: 0.09,  lfoF: 0.35, lfoA: 260 },
  night:       { f: 3200, q: 6.0, type: 'bandpass', g: 0.025, lfoF: 2.20, lfoA: 280 },
  hearth:      { f: 420,  q: 0.9, type: 'lowpass',  g: 0.11,  lfoF: 1.80, lfoA: 140 },
  shopHum:     { f: 520,  q: 1.2, type: 'lowpass',  g: 0.04,  lfoF: 0.20, lfoA: 90 },
  breeze:      { f: 860,  q: 2.4, type: 'bandpass', g: 0.048, lfoF: 0.16, lfoA: 220 },
  kitchen:     { f: 680,  q: 1.1, type: 'bandpass', g: 0.075, lfoF: 1.10, lfoA: 180 },
  study:       { f: 340,  q: 0.8, type: 'lowpass',  g: 0.032, lfoF: 0.12, lfoA: 50 },
  forge:       { f: 260,  q: 1.0, type: 'lowpass',  g: 0.14,  lfoF: 0.55, lfoA: 95 },
  hall:        { f: 380,  q: 1.6, type: 'bandpass', g: 0.055, lfoF: 0.14, lfoA: 110 },
  dungeonVault:  { f: 185,  q: 1.5, type: 'lowpass',  g: 0.115, lfoF: 0.12, lfoA: 55 },
  sanctumSpring: { f: 1180, q: 2.2, type: 'bandpass', g: 0.068, lfoF: 0.24, lfoA: 310 },
  riverMarket: { f: 820,  q: 1.3, type: 'bandpass', g: 0.085, lfoF: 0.42, lfoA: 240 },
  garden:      { f: 1120, q: 2.2, type: 'bandpass', g: 0.046, lfoF: 0.20, lfoA: 300 },
  wind:        { f: 680,  q: 2.1, type: 'bandpass', g: 0.06,  lfoF: 0.18, lfoA: 240 },
  waves:       { f: 480,  q: 1.1, type: 'lowpass',  g: 0.12,  lfoF: 0.16, lfoA: 220 },
  sand:        { f: 1450, q: 1.4, type: 'bandpass', g: 0.058, lfoF: 0.28, lfoA: 420 },
  snow:        { f: 1200, q: 2.5, type: 'bandpass', g: 0.05,  lfoF: 0.22, lfoA: 340 },
  rumble:      { f: 130,  q: 1.0, type: 'lowpass',  g: 0.135, lfoF: 0.14, lfoA: 45 },
  tempest:     { f: 420,  q: 1.8, type: 'bandpass', g: 0.125, lfoF: 0.42, lfoA: 340 },
  wisteria:     { f: 940,  q: 2.0,  type: 'bandpass', g: 0.044, lfoF: 0.17, lfoA: 260 },
  starlight:    { f: 1650, q: 3.0,  type: 'bandpass', g: 0.036, lfoF: 0.15, lfoA: 360 },
  rainCreek:    { f: 1450, q: 0.65, type: 'bandpass', g: 0.088, lfoF: 0.32, lfoA: 240 },
  rainMarket:   { f: 1620, q: 0.6,  type: 'bandpass', g: 0.085, lfoF: 0.38, lfoA: 260 },
  rainGarden:   { f: 1320, q: 0.7,  type: 'lowpass',  g: 0.072, lfoF: 0.28, lfoA: 200 },
  blossomCreek: { f: 1080, q: 1.8,  type: 'bandpass', g: 0.078, lfoF: 0.26, lfoA: 280 },
  mistCreek:    { f: 640,  q: 1.15, type: 'lowpass',  g: 0.068, lfoF: 0.16, lfoA: 150 },
  mistMarket:   { f: 580,  q: 1.1,  type: 'lowpass',  g: 0.062, lfoF: 0.18, lfoA: 140 },
};

const VOICE_PITCH = {
  Auren: 195,
  Bram: 155,
  Kael: 180,
  Milo: 255,
  Lyra: 345,
  Hana: 380,
  Minh: 410,
  Mother: 315,
  Sori: 365,
  Visitor: 230,
  memory: 295,
};

const STEP_PROFILES = {
  grass: { f: 125, q: 1.4, type: 'lowpass',  gain: 0.08,  dur: 0.055 },
  wood:  { f: 215, q: 2.2, type: 'bandpass', gain: 0.09,  dur: 0.045 },
  sand:  { f: 1100, q: 1.0, type: 'bandpass', gain: 0.045, dur: 0.075 },
  snow:  { f: 2400, q: 1.6, type: 'bandpass', gain: 0.04,  dur: 0.065 },
  stone: { f: 340, q: 1.8, type: 'bandpass', gain: 0.08,  dur: 0.045 },
};

const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const jitter = (amount = 0.05) => 1 + (Math.random() * 2 - 1) * amount;

function readBool(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v === '1';
  } catch {
    return fallback;
  }
}

function readVol() {
  try {
    const n = Number(localStorage.getItem(STORAGE.vol));
    return Number.isFinite(n) && n >= 0.1 && n <= 1 ? n : 0.7;
  } catch {
    return 0.7;
  }
}

function writeStore(key, val) {
  try {
    localStorage.setItem(key, String(val));
  } catch {
    // Ignore storage errors (private browsing / SSR).
  }
}

class VitaliaAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bgmGain = null;
    this.padGain = null;
    this.sfxGain = null;
    this.ambGain = null;
    this.bgmReverbIn = null;
    this.sfxReverbIn = null;
    this.noiseBuf = null;
    this.ambSource = null;
    this.ambChannels = [];
    this.ambActive = 0;
    this.ambType = 'none';
    this.moodName = 'villageDay';
    this.weatherId = 'sunny';
    this.isOutdoor = false;
    this.step = 0;
    this.timer = null;
    this.foleyTimer = null;
    this.padTimers = new Set();
    this.lastEntryAt = 0;
    this.listeners = new Set();
    this.masterOn = readBool(STORAGE.master, false);
    this.bgmOn = readBool(STORAGE.bgm, true);
    this.sfxOn = readBool(STORAGE.sfx, true);
    this.volume = readVol();
    this.hidden = false;
    this.unlocked = false;

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.hidden = document.hidden;
        this._syncGains();
      });
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit() {
    const state = this.getState();
    for (const fn of this.listeners) fn(state);
  }

  getState() {
    return {
      masterOn: this.masterOn,
      bgmOn: this.bgmOn,
      sfxOn: this.sfxOn,
      volume: this.volume,
    };
  }

  _ensureCtx() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(ctx.destination);

      this.bgmGain = ctx.createGain();
      this.bgmGain.gain.value = 0.48;
      this.bgmGain.connect(this.master);

      this.padGain = this._makePadBus();

      this.ambGain = ctx.createGain();
      this.ambGain.gain.value = 0.22;
      this.ambGain.connect(this.master);

      this.sfxGain = ctx.createGain();
      this.sfxGain.gain.value = 0.85;
      this.sfxGain.connect(this.master);

      // Separate filtered delay wet returns so BGM/SFX mute and levels stay independent
      this.bgmReverbIn = this._makeDelayBus(this.bgmGain, 0.26, 1650, 0.24, 0.24);
      this.sfxReverbIn = this._makeDelayBus(this.sfxGain, 0.19, 1950, 0.2, 0.22);

      // Seamless 2-second white noise buffer for ambient & foley
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;

      this._syncGains(true);
      this._startAmbient();
      if (this.masterOn && this.bgmOn && !this.hidden) this._startSequencer();
      if (this.masterOn && this.sfxOn && !this.hidden) this._startFoley();
    }
    if (this.masterOn && !this.hidden && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return this.ctx;
  }

  _makePadBus() {
    const g = this.ctx.createGain();
    g.gain.value = 1;
    g.connect(this.bgmGain);
    return g;
  }

  _makeDelayBus(dest, delaySec, lpFreq, fbGain, wetGain) {
    const ctx = this.ctx;
    const delay = ctx.createDelay(0.6);
    delay.delayTime.value = delaySec;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = lpFreq;
    const fb = ctx.createGain();
    fb.gain.value = fbGain;
    const wet = ctx.createGain();
    wet.gain.value = wetGain;
    delay.connect(lp);
    lp.connect(fb);
    fb.connect(delay);
    lp.connect(wet);
    wet.connect(dest);
    return delay;
  }

  unlock() {
    if (!this.masterOn) return;
    this._ensureCtx();
  }

  _syncGains(immediate = false) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const active = this.masterOn && !this.hidden;
    const targetMaster = active ? this.volume * 0.72 : 0;
    const targetBgm = active && this.bgmOn ? 0.5 : 0;
    const targetAmb = active && this.sfxOn ? 0.22 : 0;
    const targetSfx = active && this.sfxOn ? 0.85 : 0;
    if (immediate) {
      this.master.gain.value = targetMaster;
      this.bgmGain.gain.value = targetBgm;
      this.ambGain.gain.value = targetAmb;
      this.sfxGain.gain.value = targetSfx;
    } else {
      this.master.gain.setTargetAtTime(targetMaster, t, 0.08);
      this.bgmGain.gain.setTargetAtTime(targetBgm, t, 0.14);
      this.ambGain.gain.setTargetAtTime(targetAmb, t, 0.18);
      this.sfxGain.gain.setTargetAtTime(targetSfx, t, 0.04);
    }

    if (active && this.sfxOn) {
      this._startFoley();
    } else {
      this._stopFoley();
    }

    if (active && this.bgmOn) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      this._startSequencer();
    } else {
      this._stopSequencer();
      if (!active && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      } else if (active && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
  }

  setMaster(on) {
    this.masterOn = Boolean(on);
    writeStore(STORAGE.master, this.masterOn ? '1' : '0');
    if (this.masterOn) this._ensureCtx();
    this._syncGains();
    this._emit();
  }

  toggleMaster() {
    this.setMaster(!this.masterOn);
    if (this.masterOn) this.playSfx('uiClick');
    return this.masterOn;
  }

  setBgm(on) {
    this.bgmOn = Boolean(on);
    writeStore(STORAGE.bgm, this.bgmOn ? '1' : '0');
    this._syncGains();
    this._emit();
  }

  setSfx(on) {
    this.sfxOn = Boolean(on);
    writeStore(STORAGE.sfx, this.sfxOn ? '1' : '0');
    this._syncGains();
    this._emit();
  }

  setVolume(vol) {
    this.volume = Math.min(1, Math.max(0.2, vol));
    writeStore(STORAGE.vol, this.volume.toFixed(2));
    this._syncGains();
    this._emit();
  }

  cycleVolume() {
    const next = this.volume < 0.45 ? 0.7 : this.volume < 0.85 ? 1.0 : 0.35;
    this.setVolume(next);
    this.playSfx('uiClick');
    return next;
  }

  _resolveAmbient(moodName) {
    const base = (MOODS[moodName] || MOODS.villageDay).amb;
    if (
      !this.isOutdoor ||
      (moodName !== 'villageDay' && moodName !== 'villageNight' && moodName !== 'market' && moodName !== 'garden')
    ) {
      return base;
    }
    if (this.weatherId === 'rain') {
      if (moodName === 'market') return 'rainMarket';
      if (moodName === 'garden') return 'rainGarden';
      return 'rainCreek';
    }
    if (this.weatherId === 'blossom') {
      if (moodName === 'market') return 'riverMarket';
      if (moodName === 'garden') return 'garden';
      return 'blossomCreek';
    }
    if (this.weatherId === 'mist') {
      if (moodName === 'market') return 'mistMarket';
      if (moodName === 'garden') return 'garden';
      return 'mistCreek';
    }
    return base;
  }

  setWeather(weatherId, outdoor = false, apply = true) {
    this.weatherId = weatherId || 'sunny';
    this.isOutdoor = Boolean(outdoor);
    if (!apply) return;
    const targetAmb = this._resolveAmbient(this.moodName);
    if (this.ctx && targetAmb !== this.ambType) {
      this._updateAmbient(targetAmb);
    }
  }

  setMood(name) {
    if (!MOODS[name] || name === this.moodName) return;
    this.moodName = name;
    this.step = 0;
    if (this.ctx) {
      // Smoothly crossfade out ringing pads from the previous mood
      if (this.padGain) {
        const oldPad = this.padGain;
        const t = this.ctx.currentTime;
        oldPad.gain.cancelScheduledValues(t);
        oldPad.gain.setTargetAtTime(0.0001, t, 0.05);
        const tid = setTimeout(() => {
          this.padTimers.delete(tid);
          try { oldPad.disconnect(); } catch { /* already disconnected */ }
        }, 380);
        this.padTimers.add(tid);
        this.padGain = this._makePadBus();
      }
      const targetAmb = this._resolveAmbient(name);
      if (targetAmb !== this.ambType) this._updateAmbient(targetAmb);
      this._playRoomEntry(name);
      if (this.masterOn && this.sfxOn && !this.hidden) {
        this._stopFoley();
        this._startFoley();
      }
      if (this.masterOn && this.bgmOn && !this.hidden) {
        this._stopSequencer();
        this._startSequencer(90);
      }
    }
  }

  _startAmbient() {
    if (!this.ctx || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;

    const makeChannel = () => {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      filter.Q.value = 1.0;

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0;

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.25;
      lfoGain.gain.value = 120;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      src.connect(filter);
      filter.connect(subGain);
      subGain.connect(this.ambGain);
      lfo.start();
      return { filter, subGain, lfo, lfoGain };
    };

    this.ambChannels = [makeChannel(), makeChannel()];
    this.ambActive = 0;
    src.start();
    this.ambSource = src;
    this._updateAmbient(this._resolveAmbient(this.moodName));
  }

  _updateAmbient(amb) {
    this.ambType = amb;
    if (!this.ctx || this.ambChannels.length < 2) return;
    const t = this.ctx.currentTime;
    const p = AMB_PRESETS[amb] || AMB_PRESETS.none;
    const prev = this.ambChannels[this.ambActive];
    const nextIdx = 1 - this.ambActive;
    const next = this.ambChannels[nextIdx];
    this.ambActive = nextIdx;

    // Fade out old channel while configuring & fading in idle channel (no live filter.type click)
    prev.subGain.gain.cancelScheduledValues(t);
    prev.subGain.gain.setTargetAtTime(0, t, 0.25);

    next.subGain.gain.cancelScheduledValues(t);
    next.subGain.gain.setValueAtTime(0, t);
    next.filter.type = p.type;
    next.filter.frequency.setValueAtTime(p.f, t);
    next.filter.Q.setValueAtTime(p.q, t);
    next.lfo.frequency.setValueAtTime(p.lfoF, t);
    next.lfoGain.gain.setValueAtTime(p.lfoA, t);
    next.subGain.gain.setTargetAtTime(p.g, t, 0.35);
  }

  _stopSequencer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  _startSequencer(delayMs = 120) {
    if (this.timer || !this.ctx || !this.masterOn || !this.bgmOn || this.hidden) return;
    const tick = () => {
      this.timer = null;
      if (!this.ctx || !this.masterOn || !this.bgmOn || this.hidden) return;
      const mood = MOODS[this.moodName] || MOODS.villageDay;
      const eighthMs = (60 / mood.bpm / 2) * 1000;
      if (this.ctx.state === 'running') {
        this._playStep(mood);
      }
      this.timer = setTimeout(tick, eighthMs);
    };
    this.timer = setTimeout(tick, delayMs);
  }

  _stopFoley() {
    if (this.foleyTimer) {
      clearTimeout(this.foleyTimer);
      this.foleyTimer = null;
    }
  }

  _startFoley() {
    if (this.foleyTimer || !this.ctx || !this.masterOn || !this.sfxOn || this.hidden) return;
    const scheduleNext = () => {
      const delayMs = 2400 + Math.random() * 2600;
      this.foleyTimer = setTimeout(() => {
        this.foleyTimer = null;
        if (!this.ctx || !this.masterOn || !this.sfxOn || this.hidden) return;
        if (this.ctx.state === 'running') {
          this._playRoomFoley(this.moodName);
        }
        scheduleNext();
      }, delayMs);
    };
    scheduleNext();
  }

  // ---------- Bespoke Synth Voices ----------

  _connectVoice(node, dest, wet) {
    node.connect(dest);
    if (wet > 0) {
      const reverbTarget = dest === this.sfxGain ? this.sfxReverbIn : this.bgmReverbIn;
      if (reverbTarget) {
        const wg = this.ctx.createGain();
        wg.gain.value = wet;
        node.connect(wg);
        wg.connect(reverbTarget);
      }
    }
  }

  _flute(freq, peak = 0.055, dur = 0.48, bus = null, wet = 0.44, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const safeDur = Math.max(0.08, dur);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const vib = ctx.createOscillator();
    const vibG = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq, t);
    g2.gain.value = 0.24;

    vib.type = 'sine';
    vib.frequency.setValueAtTime(5.2, t);
    vibG.gain.setValueAtTime(0, t);
    vibG.gain.linearRampToValueAtTime(freq * 0.0085, t + Math.min(0.14, safeDur * 0.4));
    vib.connect(vibG);
    vibG.connect(osc1.frequency);
    vibG.connect(osc2.frequency);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(4200, freq * 3.8), t);

    const atk = Math.min(0.048, safeDur * 0.24);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + atk);
    g.gain.setTargetAtTime(0.0001, t + safeDur * 0.65, Math.max(0.04, safeDur * 0.14));
    g.gain.linearRampToValueAtTime(0.0001, t + safeDur + 0.04);

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(g);
    this._connectVoice(g, dest, wet);

    // Subtle airy breath onset puff
    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(Math.min(3600, freq * 2.4), t);
      bp.Q.value = 3.2;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.linearRampToValueAtTime(peak * 0.22, t + 0.018);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.09, safeDur * 0.35));
      n.connect(bp);
      bp.connect(ng);
      ng.connect(dest);
      n.start(t, Math.random() * 1.4, 0.12);
    }

    osc1.start(t);
    osc2.start(t);
    vib.start(t);
    const stopAt = t + safeDur + 0.06;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    vib.stop(stopAt);
  }

  _musicBox(freq, peak = 0.05, dur = 0.72, bus = null, wet = 0.52, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const safeDur = Math.max(0.12, dur);

    // Metallic FM bell tine
    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modG = ctx.createGain();
    const overtone = ctx.createOscillator();
    const og = ctx.createGain();
    const g = ctx.createGain();

    car.type = 'sine';
    car.frequency.setValueAtTime(freq, t);
    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 3.0, t);
    modG.gain.setValueAtTime(freq * 0.85, t);
    modG.gain.exponentialRampToValueAtTime(Math.max(1, freq * 0.02), t + Math.min(0.2, safeDur * 0.38));

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2.005, t);
    og.gain.setValueAtTime(peak * 0.24, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + safeDur * 0.55);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur);

    mod.connect(modG);
    modG.connect(car.frequency);
    car.connect(g);
    overtone.connect(og);
    og.connect(g);
    this._connectVoice(g, dest, wet);

    car.start(t);
    mod.start(t);
    overtone.start(t);
    const stopAt = t + safeDur + 0.03;
    car.stop(stopAt);
    mod.stop(stopAt);
    overtone.stop(stopAt);
  }

  _lute(freq, peak = 0.06, dur = 0.48, bus = null, wet = 0.32, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const safeDur = Math.max(0.09, dur);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 1.002, t);
    g2.gain.value = 0.22;

    lp.type = 'lowpass';
    lp.Q.value = 1.4;
    lp.frequency.setValueAtTime(Math.min(2800, freq * 4.4), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(280, freq * 1.35), t + safeDur * 0.8);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur);

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(g);
    this._connectVoice(g, dest, wet);

    osc1.start(t);
    osc2.start(t);
    const stopAt = t + safeDur + 0.03;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  _marimba(freq, peak = 0.075, dur = 0.28, bus = null, wet = 0.26, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const safeDur = Math.max(0.06, dur);

    const body = ctx.createOscillator();
    const bar = ctx.createOscillator();
    const bg = ctx.createGain();
    const g = ctx.createGain();

    body.type = 'sine';
    body.frequency.setValueAtTime(freq * 1.045, t);
    body.frequency.exponentialRampToValueAtTime(freq, t + 0.018);

    bar.type = 'sine';
    bar.frequency.setValueAtTime(freq * 3.98, t);
    bg.gain.setValueAtTime(peak * 0.28, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.055, safeDur * 0.3));

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur);

    body.connect(g);
    bar.connect(bg);
    bg.connect(g);
    this._connectVoice(g, dest, wet);

    body.start(t);
    bar.start(t);
    const stopAt = t + safeDur + 0.03;
    body.stop(stopAt);
    bar.stop(stopAt);
  }

  _brass(freq, peak = 0.055, dur = 0.42, bus = null, wet = 0.32, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const safeDur = Math.max(0.09, dur);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq, t);
    osc1.detune.value = -5;
    osc2.detune.value = 5;

    lp.type = 'lowpass';
    lp.Q.value = 1.2;
    const atk = Math.min(0.055, safeDur * 0.22);
    lp.frequency.setValueAtTime(Math.max(180, freq * 1.25), t);
    lp.frequency.linearRampToValueAtTime(Math.min(2600, freq * 4.5), t + atk);
    lp.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 2.0), t + safeDur);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + atk);
    g.gain.setTargetAtTime(0.0001, t + safeDur * 0.62, Math.max(0.035, safeDur * 0.14));
    g.gain.linearRampToValueAtTime(0.0001, t + safeDur + 0.04);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(g);
    this._connectVoice(g, dest, wet);

    osc1.start(t);
    osc2.start(t);
    const stopAt = t + safeDur + 0.06;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  _harpsichord(freq, peak = 0.048, dur = 0.26, bus = null, wet = 0.2, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const safeDur = Math.max(0.06, dur);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 2, t);
    g2.gain.value = 0.16;

    lp.type = 'lowpass';
    lp.Q.value = 1.6;
    lp.frequency.setValueAtTime(Math.min(5400, freq * 7.2), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 2.1), t + safeDur);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur);

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(g);
    this._connectVoice(g, dest, wet);

    osc1.start(t);
    osc2.start(t);
    const stopAt = t + safeDur + 0.03;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  _kalimba(freq, peak = 0.065, dur = 0.56, bus = null, wet = 0.42, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const safeDur = Math.max(0.1, dur);

    const body = ctx.createOscillator();
    const tine = ctx.createOscillator();
    const tg = ctx.createGain();
    const g = ctx.createGain();

    body.type = 'sine';
    body.frequency.setValueAtTime(freq, t);
    tine.type = 'triangle';
    tine.frequency.setValueAtTime(freq * 2.02, t);
    tg.gain.setValueAtTime(peak * 0.28, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.12, safeDur * 0.35));

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur);

    body.connect(g);
    tine.connect(tg);
    tg.connect(g);
    this._connectVoice(g, dest, wet);

    if (this.noiseBuf) {
      const click = ctx.createBufferSource();
      click.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(Math.min(4800, freq * 3.1), t);
      bp.Q.value = 3.0;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(peak * 0.32, t);
      cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);
      click.connect(bp);
      bp.connect(cg);
      cg.connect(dest);
      click.start(t, Math.random() * 1.5, 0.03);
    }

    body.start(t);
    tine.start(t);
    const stopAt = t + safeDur + 0.03;
    body.stop(stopAt);
    tine.stop(stopAt);
  }

  _anvil(freq = 1280, peak = 0.068, dur = 0.48, bus = null, wet = 0.26, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const safeDur = Math.max(0.1, dur);

    // Two detuned inharmonic high metallic rings + crisp upper partial
    const partials = [
      { mult: 1.0, amp: 0.65, dec: safeDur },
      { mult: 1.47, amp: 0.42, dec: safeDur * 0.72 },
      { mult: 2.76, amp: 0.22, dec: safeDur * 0.32 },
    ];
    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * p.mult * jitter(0.015), t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * p.amp, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + p.dec);
      osc.connect(g);
      this._connectVoice(g, dest, wet);
      osc.start(t);
      osc.stop(t + p.dec + 0.03);
    });

    // Sharp metallic transient clink
    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3600 * jitter(0.06), t);
      hp.Q.value = 1.6;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.linearRampToValueAtTime(peak * 0.9, t + 0.0015);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);
      n.connect(hp);
      hp.connect(ng);
      ng.connect(dest);
      n.start(t, Math.random() * 1.4, 0.04);
    }
  }

  _snare(peak = 0.085, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1950 * jitter(0.05), t);
      bp.Q.value = 0.9;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.linearRampToValueAtTime(peak, t + 0.003);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(this.bgmGain);
      n.start(t, Math.random() * 1.4, 0.12);
    }
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185, t);
    osc.frequency.exponentialRampToValueAtTime(92, t + 0.06);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak * 0.65, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  _taiko(peak = 0.18, bus = null, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(96, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.22);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    osc.connect(g);
    this._connectVoice(g, dest, 0.18);
    osc.start(t);
    osc.stop(t + 0.38);

    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(280, t);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.linearRampToValueAtTime(peak * 0.45, t + 0.004);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      n.connect(lp);
      lp.connect(ng);
      ng.connect(dest);
      n.start(t, Math.random() * 1.4, 0.16);
    }
  }

  _woodblock(freq = 860, peak = 0.068, bus = null, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.12 * jitter(0.03), t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.015);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);
    osc.connect(g);
    this._connectVoice(g, dest, 0.12);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  _shaker(peak = 0.042, bus = null, delay = 0) {
    if (!this.ctx || !this.noiseBuf) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(5600 * jitter(0.08), t);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.linearRampToValueAtTime(peak, t + 0.006);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
    n.connect(hp);
    hp.connect(ng);
    ng.connect(dest);
    n.start(t, Math.random() * 1.5, 0.06);
  }

  _playVoice(voice, freq, peak, dur, bus = null, wet = 0.34, delay = 0) {
    switch (voice) {
      case 'flute': this._flute(freq, peak, dur, bus, wet, delay); break;
      case 'musicBox': this._musicBox(freq, peak, dur, bus, wet, delay); break;
      case 'lute': this._lute(freq, peak, dur, bus, wet, delay); break;
      case 'marimba': this._marimba(freq, peak, dur, bus, wet, delay); break;
      case 'brass': this._brass(freq, peak, dur, bus, wet, delay); break;
      case 'harpsichord': this._harpsichord(freq, peak, dur, bus, wet, delay); break;
      case 'kalimba': this._kalimba(freq, peak, dur, bus, wet, delay); break;
      case 'anvil': this._anvil(freq, peak, dur, bus, wet, delay); break;
      case 'pizz': this._pluck(freq, peak * 0.9, Math.min(0.22, dur), 'triangle', wet * 0.5, bus, delay); break;
      case 'harp':
      default:
        this._pluck(freq, peak, dur, 'triangle', wet, bus, delay);
        break;
    }
  }

  // ---------- Sequencer Playback ----------

  _playPercussion(token, moodName) {
    switch (token) {
      case 'kick':
        this._kick(moodName === 'battle' || moodName === 'battleRage' ? 0.16 : 0.11);
        break;
      case 'snare':
        this._snare(moodName === 'guild' ? 0.065 : 0.088);
        break;
      case 'taiko':
        this._taiko(moodName === 'battleRage' ? 0.2 : 0.17);
        break;
      case 'anvil':
        this._anvil(moodName === 'field4' ? 980 : 1290, 0.068, 0.42, this.bgmGain, 0.28);
        break;
      case 'wood':
        this._woodblock(moodName === 'library' ? 520 : 880, moodName === 'library' ? 0.026 : 0.058);
        break;
      case 'shaker':
        this._shaker(moodName === 'shop' ? 0.048 : 0.036);
        break;
      default:
        break;
    }
  }

  _playBass(mood, chord, beatInBar, bar, beatSec) {
    const base = mood.root - 24 + chord[0];
    const fifth = base + 7;
    switch (mood.bassStyle) {
      case 'walk':
        if (beatInBar % 2 === 0) {
          const walkOff = [0, chord[1] - chord[0], 7, bar % 2 === 0 ? 5 : 9][beatInBar / 2];
          this._lute(midiToHz(base + walkOff), 0.075, beatSec * 0.72, this.bgmGain, 0.1);
        }
        break;
      case 'bounce':
        if (beatInBar === 0 || beatInBar === 4) {
          this._tone(midiToHz(base), 'triangle', 0.085, beatSec * 0.55, 0.008);
        } else if (beatInBar === 2 || beatInBar === 6) {
          this._tone(midiToHz(fifth), 'triangle', 0.068, beatSec * 0.42, 0.008);
        }
        break;
      case 'anvilMarch':
      case 'march':
        if (beatInBar === 0 || beatInBar === 4) {
          this._brass(midiToHz(base), 0.062, beatSec * 0.9, this.bgmGain, 0.18);
        } else if (beatInBar === 6) {
          this._brass(midiToHz(fifth), 0.048, beatSec * 0.45, this.bgmGain, 0.14);
        }
        break;
      case 'syncopated':
        if (beatInBar === 0 || beatInBar === 3 || beatInBar === 6) {
          const n = beatInBar === 6 ? fifth : base;
          this._tone(midiToHz(n), 'triangle', 0.078, beatSec * 0.46, 0.006);
        }
        break;
      case 'drive':
        if (beatInBar % 2 === 0) {
          const n = beatInBar === 6 ? fifth : base;
          this._tone(midiToHz(n), 'sawtooth', 0.052, beatSec * 0.34, 0.005);
          this._tone(midiToHz(n), 'sine', 0.085, beatSec * 0.36, 0.005);
        }
        break;
      case 'rage': {
        const n = beatInBar % 4 === 3 ? base + 1 : beatInBar === 6 ? fifth : base;
        this._tone(midiToHz(n), 'sawtooth', 0.058, beatSec * 0.24, 0.004);
        this._tone(midiToHz(n), 'sine', 0.09, beatSec * 0.24, 0.004);
        break;
      }
      case 'folk':
        if (beatInBar === 0) this._tone(midiToHz(base), 'sine', 0.078, beatSec * 1.15, 0.01);
        else if (beatInBar === 6) this._tone(midiToHz(fifth), 'sine', 0.055, beatSec * 0.65, 0.01);
        break;
      case 'sparse':
        if (beatInBar === 0) this._tone(midiToHz(base), 'sine', 0.068, beatSec * 1.6, 0.02);
        break;
      case 'soft':
      case 'float':
        if (beatInBar === 0) this._tone(midiToHz(base), 'sine', 0.058, beatSec * 2.1, 0.04);
        break;
      case 'pedal':
      default:
        if (beatInBar === 0) this._tone(midiToHz(base), 'sine', 0.068, beatSec * 1.5, 0.02);
        else if (beatInBar === 4) this._tone(midiToHz(fifth), 'sine', 0.042, beatSec * 0.9, 0.02);
        break;
    }
  }

  _playArp(mood, chord, beatInBar, bar, beatSec) {
    const s = mood.arpStyle;
    const isBattle = s === 'drive' || s === 'rage';
    let play;
    let octaveShift = 0;
    let peak = 0.042;
    let dur = beatSec * 0.95;

    switch (s) {
      case 'waltz':
        play = beatInBar === 2 || beatInBar === 4 || beatInBar === 6;
        peak = beatInBar === 2 ? 0.042 : 0.032;
        dur = beatSec * 0.72;
        break;
      case 'fingerpick':
        play = beatInBar % 2 === 0 || beatInBar === 5;
        peak = 0.038;
        dur = beatSec * 1.1;
        break;
      case 'lullaby':
      case 'crystal':
      case 'starlight':
        play = beatInBar === 0 || beatInBar === 3 || beatInBar === 6;
        octaveShift = beatInBar === 6 ? 12 : 0;
        peak = 0.032;
        dur = beatSec * 1.8;
        break;
      case 'stride':
      case 'bounce':
        play = beatInBar % 2 === 1;
        peak = 0.032;
        dur = beatSec * 0.42;
        break;
      case 'shimmer':
      case 'celestial':
      case 'drift':
        play = beatInBar % 2 === 0;
        octaveShift = beatInBar >= 4 ? 12 : 0;
        peak = 0.03;
        dur = beatSec * 1.6;
        break;
      case 'pizz':
        play = beatInBar === 0 || beatInBar === 3 || beatInBar === 5;
        peak = 0.036;
        dur = beatSec * 0.4;
        break;
      case 'march':
      case 'volcano':
      case 'fanfare':
        play = beatInBar === 1 || beatInBar === 3 || beatInBar === 5 || beatInBar === 7;
        peak = 0.034;
        dur = beatSec * 0.45;
        break;
      case 'festive':
      case 'desert':
      case 'ripple':
      case 'tide':
        play = beatInBar % 2 === 0 || beatInBar === 3 || beatInBar === 7;
        octaveShift = beatInBar >= 5 ? 12 : 0;
        peak = 0.036;
        dur = beatSec * 0.85;
        break;
      case 'drive':
      case 'rage':
        play = true;
        peak = s === 'rage' ? 0.038 : 0.032;
        dur = beatSec * 0.36;
        break;
      default:
        play = beatInBar % 2 === 0;
    }

    if (!play) return;
    const idx = (beatInBar + bar) % chord.length;
    const arpMidi = mood.root + chord[idx] + octaveShift;
    this._playVoice(mood.arpVoice, midiToHz(arpMidi), peak, dur, this.bgmGain, isBattle ? 0.16 : 0.34);
  }

  _playStep(mood) {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const step = this.step++;
    const step16 = step % 16;
    const bar = Math.floor(step / 8) % mood.chords.length;
    const beatInBar = step % 8;
    const chord = mood.chords[bar];
    const beatSec = 60 / mood.bpm;

    // 1. Warm harmonic pad on bar downbeat
    if (beatInBar === 0 && this.padGain) {
      const dur = beatSec * 4.2;
      chord.forEach((semi, idx) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.value = midiToHz(mood.root - 12 + semi);
        osc.detune.value = (idx - 1) * 4;
        lp.type = 'lowpass';
        lp.frequency.value = mood.padCut || 640;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(mood.padGain || 0.026, t + 0.32);
        g.gain.setTargetAtTime(0.0001, t + dur * 0.62, dur * 0.09);
        g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.padGain);
        osc.start(t);
        osc.stop(t + dur + 0.14);
      });
    }

    // 2. Signature accompaniment arpeggio / chord backing
    this._playArp(mood, chord, beatInBar, bar, beatSec);

    // 3. Signature bass style
    this._playBass(mood, chord, beatInBar, bar, beatSec);

    // 4. Composed 16-step signature melody on lead instrument
    const semi = mood.theme[step16];
    if (semi !== null && semi !== undefined) {
      const noteFreq = midiToHz(mood.root + (mood.leadOct || 0) + semi);
      // Sustain longer when followed by a rest
      let hold = 1;
      for (let k = 1; k <= 3; k++) {
        if (mood.theme[(step16 + k) % 16] === null) hold++;
        else break;
      }
      const leadDur = beatSec * 0.5 * hold * (mood.lead === 'harpsichord' ? 0.55 : 1.05);
      const leadPeak =
        mood.lead === 'brass' ? 0.056 :
        mood.lead === 'marimba' ? 0.072 :
        mood.lead === 'harpsichord' ? 0.044 :
        mood.lead === 'kalimba' ? 0.062 : 0.054;
      this._playVoice(mood.lead, noteFreq, leadPeak, leadDur, this.bgmGain, 0.42);
    }

    // 5. Optional counter-melody sparkle
    if (mood.counter && mood.counter[step16] !== null && mood.counter[step16] !== undefined) {
      const cv = mood.counterVoice || 'musicBox';
      const cSemi = mood.counter[step16];
      const cFreq = cv === 'anvil' ? 1420 : midiToHz(mood.root + (mood.counterOct ?? 12) + cSemi);
      this._playVoice(cv, cFreq, cv === 'anvil' ? 0.04 : 0.036, beatSec * 1.15, this.bgmGain, 0.48);
    }

    // 6. Signature room percussion groove (routed cleanly to bgmGain!)
    const perc = mood.rhythm && mood.rhythm[beatInBar];
    if (perc) this._playPercussion(perc, this.moodName);
  }

  // ---------- Instant Room-Entry Stinger ----------

  _playRoomEntry(name) {
    if (!this.ctx || !this.masterOn || !this.sfxOn || this.hidden || this.ctx.state !== 'running') return;
    const now = Date.now();
    if (now - this.lastEntryAt < 300) return;
    this.lastEntryAt = now;
    const bus = this.sfxGain;
    const entry = MOODS[name]?.entry || name;

    switch (entry) {
      case 'shop':
        // Classic bright doorway bell + soft wood latch
        this._musicBox(midiToHz(88), 0.068, 0.45, bus, 0.35, 0);
        this._musicBox(midiToHz(93), 0.052, 0.52, bus, 0.42, 0.09);
        break;
      case 'forge':
        // Crisp forge anvil clink + soft steam hiss
        this._anvil(1320, 0.075, 0.55, bus, 0.28, 0);
        this._noiseBurst(2400, 0.24, 0.045, 'bandpass', 1.1, bus, 0.14);
        break;
      case 'food':
        // Warm kitchen pot clink + cheerful marimba triad
        this._marimba(midiToHz(67), 0.068, 0.24, bus, 0.24, 0);
        this._marimba(midiToHz(71), 0.068, 0.24, bus, 0.24, 0.08);
        this._marimba(midiToHz(74), 0.075, 0.32, bus, 0.28, 0.16);
        break;
      case 'care':
        // Airy sanctuary wind-chime Lydian shimmer
        this._musicBox(midiToHz(76), 0.045, 0.55, bus, 0.5, 0);
        this._musicBox(midiToHz(82), 0.04, 0.58, bus, 0.55, 0.1);
        this._musicBox(midiToHz(88), 0.042, 0.62, bus, 0.55, 0.2);
        break;
      case 'library':
        // Soft page rustle + muted clock tick-tock
        this._noiseBurst(1650, 0.12, 0.048, 'bandpass', 1.2, bus, 0);
        this._woodblock(540, 0.036, bus, 0.16);
        this._woodblock(480, 0.03, bus, 0.36);
        break;
      case 'guild':
        // Heroic brass fifth horn fanfare
        this._brass(midiToHz(57), 0.062, 0.32, bus, 0.32, 0);
        this._brass(midiToHz(64), 0.07, 0.46, bus, 0.38, 0.13);
        break;
      case 'dungeon':
        // Deep stone vault thud + ominous Phrygian brass interval + faint iron clink
        this._taiko(0.18, bus, 0);
        this._brass(midiToHz(50), 0.066, 0.42, bus, 0.4, 0.06);
        this._brass(midiToHz(51), 0.056, 0.48, bus, 0.44, 0.22);
        this._anvil(940, 0.032, 0.38, bus, 0.42, 0.3);
        break;
      case 'sanctum':
        // Ethereal turquoise spring chime shimmer + droplet
        [74, 80, 81, 86, 90].forEach((n, i) => {
          this._musicBox(midiToHz(n), 0.038, 0.62, bus, 0.58, i * 0.075);
        });
        break;
      case 'home':
        // Cozy warm cottage lute triad
        this._lute(midiToHz(62), 0.06, 0.45, bus, 0.32, 0);
        this._lute(midiToHz(66), 0.056, 0.45, bus, 0.32, 0.09);
        this._lute(midiToHz(69), 0.062, 0.55, bus, 0.36, 0.18);
        break;
      case 'market':
        // Lively ascending bamboo marimba flourish + shaker brush
        this._shaker(0.042, bus, 0);
        this._marimba(midiToHz(72), 0.062, 0.2, bus, 0.24, 0.04);
        this._marimba(midiToHz(76), 0.062, 0.2, bus, 0.24, 0.11);
        this._marimba(midiToHz(79), 0.068, 0.24, bus, 0.26, 0.18);
        this._marimba(midiToHz(84), 0.07, 0.3, bus, 0.3, 0.25);
        break;
      case 'garden':
        // Ethereal celesta Lydian gliss
        [76, 80, 82, 87, 88].forEach((n, i) => {
          this._musicBox(midiToHz(n), 0.038, 0.52, bus, 0.52, i * 0.07);
        });
        break;
      case 'villageDay':
        // Gentle flute two-note birdsong greeting
        this._flute(midiToHz(72), 0.048, 0.22, bus, 0.38, 0);
        this._flute(midiToHz(79), 0.046, 0.36, bus, 0.42, 0.15);
        break;
      case 'villageNight':
        this._musicBox(midiToHz(81), 0.042, 0.5, bus, 0.5, 0);
        this._musicBox(midiToHz(76), 0.038, 0.58, bus, 0.55, 0.18);
        break;
      case 'field0':
        this._flute(midiToHz(67), 0.05, 0.28, bus, 0.4, 0);
        this._flute(midiToHz(72), 0.048, 0.38, bus, 0.45, 0.14);
        break;
      case 'field1':
        this._lute(midiToHz(71), 0.055, 0.45, bus, 0.38, 0);
        this._lute(midiToHz(78), 0.052, 0.5, bus, 0.4, 0.14);
        break;
      case 'field2':
        this._brass(midiToHz(56), 0.055, 0.28, bus, 0.3, 0);
        this._brass(midiToHz(57), 0.052, 0.38, bus, 0.34, 0.16);
        break;
      case 'field3':
        this._musicBox(midiToHz(86), 0.045, 0.55, bus, 0.52, 0);
        this._musicBox(midiToHz(93), 0.04, 0.62, bus, 0.55, 0.14);
        break;
      case 'field4':
        this._taiko(0.16, bus, 0);
        this._anvil(980, 0.055, 0.42, bus, 0.28, 0.12);
        break;
      case 'field5':
        this._kalimba(midiToHz(73), 0.055, 0.48, bus, 0.44, 0);
        this._kalimba(midiToHz(80), 0.05, 0.52, bus, 0.48, 0.14);
        break;
      case 'field6':
        this._musicBox(midiToHz(78), 0.042, 0.52, bus, 0.5, 0);
        this._musicBox(midiToHz(81), 0.04, 0.56, bus, 0.54, 0.16);
        break;
      case 'field7':
        this._musicBox(midiToHz(88), 0.045, 0.58, bus, 0.58, 0);
        this._musicBox(midiToHz(95), 0.042, 0.64, bus, 0.62, 0.14);
        break;
      case 'battle':
        this._taiko(0.16, bus, 0);
        this._brass(midiToHz(57), 0.072, 0.32, bus, 0.26, 0.02);
        this._brass(midiToHz(64), 0.068, 0.36, bus, 0.28, 0.1);
        break;
      case 'battleRage':
        this._taiko(0.2, bus, 0);
        this._brass(midiToHz(55), 0.078, 0.34, bus, 0.26, 0.01);
        this._brass(midiToHz(56), 0.072, 0.38, bus, 0.28, 0.08);
        break;
      default:
        break;
    }
  }

  // ---------- Periodic Ambient Room Foley ----------

  _playRoomFoley(name) {
    if (!this.ctx || !this.masterOn || !this.sfxOn || this.hidden || this.ctx.state !== 'running') return;
    const bus = this.sfxGain;
    const foley = MOODS[name]?.foley || name;

    switch (foley) {
      case 'forge':
        if (Math.random() < 0.55) {
          this._anvil(1180 + Math.random() * 240, 0.032, 0.34, bus, 0.24, 0);
        } else {
          this._noiseBurst(2200, 0.28, 0.028, 'bandpass', 1.1, bus, 0);
        }
        break;
      case 'food': {
        // Gentle simmering soup bubble blips
        const base = 360 + Math.random() * 140;
        const count = 2 + Math.floor(Math.random() * 2);
        for (let i = 0; i < count; i++) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const t0 = this.ctx.currentTime + i * (0.09 + Math.random() * 0.06);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(base * jitter(0.18), t0);
          osc.frequency.exponentialRampToValueAtTime(base * 2.1, t0 + 0.048);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(0.022, t0 + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.056);
          osc.connect(g);
          g.connect(bus);
          osc.start(t0);
          osc.stop(t0 + 0.07);
        }
        break;
      }
      case 'library':
        if (Math.random() < 0.6) {
          // Subtle clock tick-tock
          this._woodblock(540, 0.018, bus, 0);
          this._woodblock(470, 0.015, bus, 0.42);
        } else {
          // Soft turning page rustle
          this._noiseBurst(1600, 0.14, 0.028, 'bandpass', 1.3, bus, 0);
        }
        break;
      case 'shop':
        // Delicate coin clink or glass bottle tap
        if (Math.random() < 0.6) {
          this._musicBox(2480 * jitter(0.08), 0.022, 0.24, bus, 0.3, 0);
          this._musicBox(3120 * jitter(0.08), 0.018, 0.22, bus, 0.28, 0.065);
        } else {
          this._musicBox(1820 * jitter(0.1), 0.018, 0.18, bus, 0.22, 0);
        }
        break;
      case 'care':
        // Soft breeze wind chime
        this._musicBox(midiToHz([83, 88, 90, 95][Math.floor(Math.random() * 4)]), 0.02, 0.65, bus, 0.55, 0);
        break;
      case 'home':
        // Warm cozy hearth wood crackle pop
        this._noiseBurst(980, 0.028, 0.03, 'bandpass', 1.6, bus, 0);
        if (Math.random() < 0.5) {
          this._noiseBurst(1480, 0.022, 0.022, 'highpass', 1.2, bus, 0.09);
        }
        break;
      case 'villageDay':
      case 'field0': {
        // Distant gentle bird chirp
        const t0 = this.ctx.currentTime;
        const f1 = 2100 + Math.random() * 650;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f1, t0);
        osc.frequency.exponentialRampToValueAtTime(f1 * 1.28, t0 + 0.065);
        osc.frequency.exponentialRampToValueAtTime(f1 * 1.04, t0 + 0.13);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.018, t0 + 0.016);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
        osc.connect(g);
        this._connectVoice(g, bus, 0.42);
        osc.start(t0);
        osc.stop(t0 + 0.18);
        break;
      }
      case 'villageNight':
        // Soft evening cricket pulses
        for (let i = 0; i < 3; i++) {
          this._tone(4150 * jitter(0.02), 'sine', 0.01, 0.042, 0.008, bus, 0.15, i * 0.068);
        }
        break;
      case 'market':
        // Gentle riverside water splash / droplet
        if (Math.random() < 0.6) {
          this._noiseBurst(1150, 0.14, 0.024, 'bandpass', 1.3, bus, 0);
        } else {
          this._shaker(0.02, bus, 0);
        }
        break;
      case 'guild':
        this._noiseBurst(820, 0.032, 0.022, 'bandpass', 1.4, bus, 0);
        break;
      case 'dungeon':
        if (Math.random() < 0.5) {
          // Distant cavern water drip echoing in stone vault
          const t0 = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(620 * jitter(0.12), t0);
          osc.frequency.exponentialRampToValueAtTime(1420, t0 + 0.055);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(0.022, t0 + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.085);
          osc.connect(g);
          this._connectVoice(g, bus, 0.58);
          osc.start(t0);
          osc.stop(t0 + 0.1);
        } else {
          // Low distant stone rumble / torch crackle
          this._noiseBurst(320, 0.18, 0.026, 'lowpass', 1.1, bus, 0);
        }
        break;
      case 'sanctum':
        if (Math.random() < 0.55) {
          // Soft subterranean spring droplet plop
          const t0 = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(540 * jitter(0.1), t0);
          osc.frequency.exponentialRampToValueAtTime(1260, t0 + 0.06);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(0.022, t0 + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
          osc.connect(g);
          this._connectVoice(g, bus, 0.55);
          osc.start(t0);
          osc.stop(t0 + 0.095);
        } else {
          // Delicate turquoise resonance bell
          this._musicBox(midiToHz([86, 90, 93, 98][Math.floor(Math.random() * 4)]), 0.018, 0.72, bus, 0.62, 0);
        }
        break;
      case 'garden':
      case 'field5':
      case 'field7':
        this._musicBox(midiToHz([88, 90, 95, 99][Math.floor(Math.random() * 4)]), 0.018, 0.72, bus, 0.6, 0);
        break;
      case 'field1':
      case 'field6': {
        // Gentle lotus/coastal water droplet plop
        const t0 = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480 * jitter(0.1), t0);
        osc.frequency.exponentialRampToValueAtTime(1180, t0 + 0.06);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.022, t0 + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);
        osc.connect(g);
        this._connectVoice(g, bus, 0.45);
        osc.start(t0);
        osc.stop(t0 + 0.09);
        break;
      }
      case 'field2':
        this._noiseBurst(1850, 0.24, 0.022, 'bandpass', 1.2, bus, 0);
        break;
      case 'field3':
        this._musicBox(2960 * jitter(0.12), 0.016, 0.48, bus, 0.55, 0);
        break;
      case 'field4':
      case 'battleRage':
        this._noiseBurst(620, 0.05, 0.026, 'lowpass', 1.2, bus, 0);
        break;
      case 'battle':
        this._noiseBurst(1500, 0.12, 0.018, 'bandpass', 1.4, bus, 0);
        break;
      default:
        break;
    }
  }

  // ---------- Low-Level Synthesis Helpers ----------

  _tone(freq, type, peak, dur, attack = 0.012, bus = null, wet = 0, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.01, dur));
    osc.connect(g);
    this._connectVoice(g, dest, wet);
    osc.start(t);
    osc.stop(t + Math.max(attack + 0.01, dur) + 0.03);
  }

  _pluck(freq, peak, dur, type = 'triangle', wet = 0.35, bus = null, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const safeDur = Math.max(0.05, dur);
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(3600, freq * 5), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.4), t + safeDur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + safeDur);
    osc.connect(lp);
    lp.connect(g);
    this._connectVoice(g, dest, wet);
    osc.start(t);
    osc.stop(t + safeDur + 0.03);
  }

  _noiseBurst(freq, dur, peak, filterType = 'bandpass', q = 1.4, bus = null, delay = 0) {
    if (!this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq * jitter(0.08);
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.012, dur));
    src.connect(f);
    f.connect(g);
    g.connect(bus || this.sfxGain);
    src.start(t, Math.random() * 1.5, Math.max(0.012, dur) + 0.02);
  }

  _kick(peak = 0.2, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  _arpeggio(notes, gap = 0.07, dur = 0.35, peak = 0.08, type = 'triangle') {
    if (!this.ctx) return;
    notes.forEach((n, i) => {
      this._tone(midiToHz(n) * jitter(0.01), type, peak, dur, 0.01, this.sfxGain, 0.32, i * gap);
    });
  }

  playSfx(type, opts = {}) {
    if (!this.masterOn || !this.sfxOn || this.hidden) return;
    const ctx = this._ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;

    switch (type) {
      case 'step': {
        const prof = STEP_PROFILES[opts.surface] || STEP_PROFILES.grass;
        this._noiseBurst(prof.f, prof.dur, prof.gain, prof.type, prof.q);
        break;
      }
      case 'door':
        this._tone(210 * jitter(0.04), 'triangle', 0.07, 0.16, 0.01, this.sfxGain, 0.15, 0);
        this._tone(310 * jitter(0.04), 'triangle', 0.055, 0.2, 0.01, this.sfxGain, 0.22, 0.065);
        break;
      case 'uiClick':
        this._tone(580 * jitter(0.04), 'triangle', 0.06, 0.09, 0.005, this.sfxGain, 0.12);
        break;
      case 'pageTurn':
        this._noiseBurst(1600, 0.09, 0.065, 'bandpass', 1.2);
        break;
      case 'voice': {
        const base = VOICE_PITCH[opts.npc] || 280;
        this._tone(base * jitter(0.09), 'triangle', 0.045, 0.065, 0.005, this.sfxGain, 0.08);
        break;
      }
      case 'pickup':
        this._arpeggio([69, 76, 81], 0.055, 0.26, 0.075);
        break;
      case 'chest':
        this._arpeggio([60, 64, 67, 72, 76], 0.075, 0.42, 0.09);
        break;
      case 'questDone':
        this._arpeggio([62, 66, 69, 74], 0.09, 0.48, 0.095);
        break;
      case 'choiceLight':
        this._arpeggio([67, 71, 74, 79, 83], 0.08, 0.65, 0.09, 'sine');
        break;
      case 'choiceListen':
        this._arpeggio([64, 67, 71, 74, 78], 0.11, 0.72, 0.08, 'sine');
        break;
      case 'cook':
        this._noiseBurst(750, 0.16, 0.07, 'bandpass', 1.1);
        this._arpeggio([65, 69, 72], 0.08, 0.28, 0.07);
        break;
      case 'fruitOk':
        this._arpeggio([72, 76, 79], 0.05, 0.22, 0.075);
        break;
      case 'fruitBad':
        this._tone(210 * jitter(0.03), 'sawtooth', 0.045, 0.18, 0.008, this.sfxGain, 0, 0);
        this._tone(165 * jitter(0.03), 'sawtooth', 0.04, 0.22, 0.008, this.sfxGain, 0, 0.09);
        break;
      case 'swing': {
        const job = opts.job || 'warrior';
        if (job === 'mage') {
          const osc = ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(620 * jitter(0.06), t);
          osc.frequency.exponentialRampToValueAtTime(240, t + 0.18);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.09, t + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(t);
          osc.stop(t + 0.2);
        } else if (job === 'ranger') {
          this._noiseBurst(2100, 0.09, 0.08, 'highpass', 1.2);
          this._tone(420 * jitter(0.06), 'triangle', 0.06, 0.08, 0.005, this.sfxGain);
        } else {
          this._noiseBurst(1100, 0.085, 0.085, 'bandpass', 0.9);
          this._tone(190 * jitter(0.06), 'triangle', 0.07, 0.1, 0.005, this.sfxGain);
        }
        break;
      }
      case 'hit':
        this._noiseBurst(520, 0.09, 0.12, 'lowpass', 1.0);
        this._tone(145 * jitter(0.06), 'square', 0.06, 0.1, 0.004, this.sfxGain);
        break;
      case 'crit':
        this._noiseBurst(900, 0.14, 0.14, 'bandpass', 1.1);
        this._arpeggio([64, 71, 76], 0.035, 0.22, 0.085, 'triangle');
        break;
      case 'dodge':
        this._noiseBurst(1700, 0.11, 0.085, 'bandpass', 1.5);
        break;
      case 'guard':
        this._tone(360 * jitter(0.04), 'triangle', 0.08, 0.24, 0.005, this.sfxGain, 0.28);
        this._tone(720 * jitter(0.04), 'sine', 0.045, 0.22, 0.005, this.sfxGain, 0.35);
        break;
      case 'heal':
        this._arpeggio([69, 73, 76, 81], 0.065, 0.42, 0.07, 'sine');
        break;
      case 'bossCharge':
        this._tone(98 * jitter(0.03), 'sawtooth', 0.055, 0.42, 0.1, this.sfxGain);
        break;
      case 'bossSlam':
        this._noiseBurst(220, 0.22, 0.18, 'lowpass', 0.8);
        this._tone(72, 'sine', 0.18, 0.28, 0.006, this.sfxGain);
        break;
      case 'playerHurt':
        this._tone(180 * jitter(0.04), 'sawtooth', 0.07, 0.15, 0.005, this.sfxGain);
        this._noiseBurst(380, 0.1, 0.09, 'lowpass', 1.0);
        break;
      case 'victory':
        this._arpeggio([60, 64, 67, 72, 76, 79], 0.085, 0.58, 0.095);
        break;
      case 'defeat':
        this._arpeggio([60, 57, 53, 50], 0.16, 0.52, 0.08, 'sine');
        break;
      case 'unlock':
        this._arpeggio([64, 69, 73, 76, 81], 0.08, 0.65, 0.09, 'sine');
        break;
      default:
        break;
    }
  }
}

export const audio = new VitaliaAudio();
