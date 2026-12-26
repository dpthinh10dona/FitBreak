// Shared procedural JRPG Web Audio singleton for Vitalia — Người giữ đèn.
// Pure Web Audio synthesis: multi-instrument generative BGM, filtered ambient
// soundscapes, and pitch-varied foley/combat SFX. Zero external audio files.

const STORAGE = {
  master: 'villageSound',
  bgm: 'vitaliaBgm',
  sfx: 'vitaliaSfx',
  vol: 'vitaliaVol',
};

const SCALES = {
  // Pentatonic & modal scales in semitones relative to root MIDI note
  majorPent: [0, 2, 4, 7, 9, 12, 14, 16],
  softMinor: [0, 2, 3, 7, 10, 12, 14, 15],
  dorian: [0, 2, 3, 5, 7, 9, 10, 12],
  lydian: [0, 2, 4, 6, 7, 9, 11, 12],
  hirajoshi: [0, 2, 3, 7, 8, 12, 14, 15],
  phrygian: [0, 1, 3, 5, 7, 8, 10, 12],
  battle: [0, 3, 5, 7, 10, 12, 15],
};

const MOODS = {
  villageDay:   { root: 60, scale: 'majorPent', bpm: 92,  chords: [[0,4,7],[5,9,12],[7,12,14],[0,4,7]],    rest: 0.30, amb: 'creek',   wave: 'triangle' },
  villageNight: { root: 57, scale: 'softMinor', bpm: 68,  chords: [[0,3,7],[10,14,17],[3,7,12],[7,10,14]], rest: 0.42, amb: 'night',   wave: 'sine' },
  home:         { root: 62, scale: 'majorPent', bpm: 74,  chords: [[0,4,7],[9,12,16],[5,9,12],[7,12,14]],  rest: 0.38, amb: 'hearth',  wave: 'sine' },
  shop:         { root: 65, scale: 'majorPent', bpm: 100, chords: [[0,4,7],[7,12,14],[9,12,16],[5,9,12]],  rest: 0.28, amb: 'none',    wave: 'triangle' },
  care:         { root: 64, scale: 'lydian',    bpm: 70,  chords: [[0,4,7],[2,6,9],[4,7,11],[0,4,7]],      rest: 0.40, amb: 'none',    wave: 'sine' },
  food:         { root: 67, scale: 'majorPent', bpm: 104, chords: [[0,4,7],[5,9,12],[2,7,9],[7,12,14]],    rest: 0.25, amb: 'hearth',  wave: 'triangle' },
  library:      { root: 58, scale: 'dorian',    bpm: 64,  chords: [[0,3,7],[5,9,12],[3,7,10],[7,10,14]],   rest: 0.45, amb: 'none',    wave: 'sine' },
  forge:        { root: 55, scale: 'dorian',    bpm: 86,  chords: [[0,3,7],[10,14,17],[5,9,12],[7,10,14]], rest: 0.34, amb: 'hearth',  wave: 'triangle' },
  guild:        { root: 57, scale: 'dorian',    bpm: 96,  chords: [[0,3,7],[7,10,14],[5,9,12],[3,7,10]],   rest: 0.30, amb: 'none',    wave: 'triangle' },
  market:       { root: 65, scale: 'majorPent', bpm: 108, chords: [[0,4,7],[5,9,12],[9,12,16],[7,12,14]],  rest: 0.24, amb: 'creek',   wave: 'triangle' },
  garden:       { root: 64, scale: 'lydian',    bpm: 66,  chords: [[0,4,7],[7,11,14],[9,12,16],[6,9,12]],  rest: 0.44, amb: 'wind',    wave: 'sine' },
  field0:       { root: 60, scale: 'majorPent', bpm: 84,  chords: [[0,4,7],[4,7,12],[5,9,12],[7,12,14]],   rest: 0.35, amb: 'wind',    wave: 'triangle' },
  field1:       { root: 59, scale: 'hirajoshi', bpm: 72,  chords: [[0,3,7],[8,12,15],[3,7,12],[7,12,15]],  rest: 0.40, amb: 'waves',   wave: 'sine' },
  field2:       { root: 56, scale: 'phrygian',  bpm: 82,  chords: [[0,3,7],[1,5,8],[3,7,10],[1,5,8]],      rest: 0.36, amb: 'sand',    wave: 'triangle' },
  field3:       { root: 62, scale: 'softMinor', bpm: 66,  chords: [[0,3,7],[10,14,17],[7,10,14],[3,7,12]], rest: 0.44, amb: 'snow',    wave: 'sine' },
  field4:       { root: 52, scale: 'phrygian',  bpm: 88,  chords: [[0,3,7],[1,5,8],[8,12,15],[10,13,17]],  rest: 0.30, amb: 'rumble',  wave: 'triangle' },
  field5:       { root: 61, scale: 'lydian',    bpm: 70,  chords: [[0,4,7],[9,12,16],[6,9,12],[4,7,11]],   rest: 0.42, amb: 'wind',    wave: 'sine' },
  field6:       { root: 54, scale: 'hirajoshi', bpm: 74,  chords: [[0,3,7],[3,7,12],[8,12,15],[7,12,15]],  rest: 0.38, amb: 'waves',   wave: 'sine' },
  field7:       { root: 64, scale: 'lydian',    bpm: 64,  chords: [[0,4,7],[2,6,9],[7,11,14],[9,12,16]],   rest: 0.45, amb: 'snow',    wave: 'sine' },
  battle:       { root: 57, scale: 'battle',    bpm: 126, chords: [[0,3,7],[3,7,10],[5,10,12],[7,10,15]],  rest: 0.20, amb: 'wind',    wave: 'sawtooth' },
  battleRage:   { root: 55, scale: 'phrygian',  bpm: 146, chords: [[0,3,7],[1,5,8],[8,12,15],[10,13,17]],  rest: 0.14, amb: 'rumble',  wave: 'sawtooth' },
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
  grass: { f: 125, q: 1.4, type: 'lowpass', gain: 0.08, dur: 0.055 },
  wood:  { f: 215, q: 2.2, type: 'bandpass', gain: 0.09, dur: 0.045 },
  sand:  { f: 1100, q: 1.0, type: 'bandpass', gain: 0.045, dur: 0.075 },
  snow:  { f: 2400, q: 1.6, type: 'bandpass', gain: 0.04, dur: 0.065 },
  stone: { f: 340, q: 1.8, type: 'bandpass', gain: 0.08, dur: 0.045 },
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
    this.step = 0;
    this.melIdx = 2;
    this.motif = [];
    this.timer = null;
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
      this.bgmReverbIn = this._makeDelayBus(this.bgmGain, 0.26, 1550, 0.24, 0.24);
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

  setMood(name) {
    if (!MOODS[name] || name === this.moodName) return;
    this.moodName = name;
    this.step = 0;
    this.melIdx = 2;
    this.motif = [];
    const mood = MOODS[name];
    if (this.ctx) {
      // Smoothly crossfade out ringing pads from the previous mood
      if (this.padGain) {
        const oldPad = this.padGain;
        const t = this.ctx.currentTime;
        oldPad.gain.cancelScheduledValues(t);
        oldPad.gain.setTargetAtTime(0.0001, t, 0.05);
        setTimeout(() => {
          try { oldPad.disconnect(); } catch { /* already disconnected */ }
        }, 380);
        this.padGain = this._makePadBus();
      }
      if (mood.amb !== this.ambType) this._updateAmbient(mood.amb);
      if (this.masterOn && this.bgmOn && !this.hidden) {
        this._stopSequencer();
        this._startSequencer(60);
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
    this._updateAmbient(MOODS[this.moodName].amb);
  }

  _updateAmbient(amb) {
    this.ambType = amb;
    if (!this.ctx || this.ambChannels.length < 2) return;
    const t = this.ctx.currentTime;
    const presets = {
      none:   { f: 300, q: 0.7, type: 'lowpass',  g: 0.0,   lfoF: 0.1, lfoA: 0 },
      creek:  { f: 950, q: 1.5, type: 'bandpass', g: 0.09,  lfoF: 0.35,lfoA: 260 },
      night:  { f: 3200,q: 6.0, type: 'bandpass', g: 0.025, lfoF: 2.2, lfoA: 280 },
      hearth: { f: 420, q: 0.9, type: 'lowpass',  g: 0.11,  lfoF: 1.8, lfoA: 140 },
      wind:   { f: 680, q: 2.1, type: 'bandpass', g: 0.06,  lfoF: 0.18,lfoA: 240 },
      waves:  { f: 480, q: 1.1, type: 'lowpass',  g: 0.12,  lfoF: 0.16,lfoA: 220 },
      sand:   { f: 1450,q: 1.4, type: 'bandpass', g: 0.055, lfoF: 0.28,lfoA: 420 },
      snow:   { f: 1200,q: 2.5, type: 'bandpass', g: 0.05,  lfoF: 0.22,lfoA: 340 },
      rumble: { f: 130, q: 1.0, type: 'lowpass',  g: 0.13,  lfoF: 0.14,lfoA: 45 },
    };
    const p = presets[amb] || presets.none;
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

  _nextMelodyNote(scale, chord, beatInBar, bar) {
    // Reuse an 8-step phrase motif with occasional variation for coherent phrasing
    if (beatInBar === 0 && (bar === 0 || this.motif.length < 8)) {
      this.motif = [];
    }
    if (bar > 0 && bar % 2 === 1 && this.motif[beatInBar] !== undefined && Math.random() < 0.55) {
      return this.motif[beatInBar];
    }
    const maxIdx = scale.length - 1;
    let idx = this.melIdx;
    if (beatInBar === 0 || beatInBar === 4) {
      // Bias strongly to chord tones on strong beats
      const targetCandidates = [];
      for (let i = 0; i <= maxIdx; i++) {
        if (chord.some((c) => (c % 12) === (scale[i] % 12))) targetCandidates.push(i);
      }
      if (targetCandidates.length) {
        idx = targetCandidates.reduce((best, cur) =>
          Math.abs(cur - this.melIdx) < Math.abs(best - this.melIdx) ? cur : best, targetCandidates[0]);
      }
    } else {
      // Stepwise contour motion (-2..+2 scale degrees, favoring ±1)
      const r = Math.random();
      const delta = r < 0.36 ? 1 : r < 0.72 ? -1 : r < 0.84 ? 2 : r < 0.96 ? -2 : 0;
      idx = Math.max(0, Math.min(maxIdx, idx + delta));
    }
    this.melIdx = idx;
    const semi = scale[idx];
    this.motif[beatInBar] = semi;
    return semi;
  }

  _playStep(mood) {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const step = this.step++;
    const bar = Math.floor(step / 8) % mood.chords.length;
    const beatInBar = step % 8;
    const chord = mood.chords[bar];
    const scale = SCALES[mood.scale];
    const isBattle = this.moodName === 'battle' || this.moodName === 'battleRage';
    const beatSec = 60 / mood.bpm;

    // 1. Warm pad on bar downbeat (clean envelope reaches near 0 before stop)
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
        lp.frequency.value = isBattle ? 920 : 680;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(isBattle ? 0.042 : 0.032, t + 0.35);
        g.gain.setTargetAtTime(0.0001, t + dur * 0.62, dur * 0.09);
        g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.padGain);
        osc.start(t);
        osc.stop(t + dur + 0.14);
      });
    }

    // 2. Harp / kalimba arpeggio
    if (isBattle || beatInBar % 2 === 0 || Math.random() > 0.55) {
      const idx = (beatInBar + bar) % chord.length;
      const arpNote = mood.root + chord[idx] + (beatInBar >= 4 && !isBattle ? 12 : 0);
      this._pluck(midiToHz(arpNote), isBattle ? 0.055 : 0.06, isBattle ? 0.22 : 0.62, 'triangle', 0.22);
    }

    // 3. Soft bass pulse
    if (beatInBar === 0 || (isBattle && beatInBar % 2 === 0)) {
      const bassNote = mood.root - 24 + chord[0] + (isBattle && beatInBar === 6 ? 7 : 0);
      this._tone(midiToHz(bassNote), 'sine', isBattle ? 0.1 : 0.07, isBattle ? 0.18 : 0.55, 0.01);
    }

    // 4. Stepwise motif flute / celesta melody with natural breathing rests
    if (Math.random() > mood.rest && (beatInBar % 2 === 0 || Math.random() > 0.55)) {
      const octave = isBattle ? 0 : 12;
      const semi = this._nextMelodyNote(scale, chord, beatInBar, bar);
      const dur = beatSec * (Math.random() > 0.5 ? 1.3 : 0.65);
      this._pluck(
        midiToHz(mood.root + octave + semi),
        isBattle ? 0.055 : 0.052,
        dur,
        mood.wave === 'sawtooth' ? 'triangle' : mood.wave,
        0.48,
      );
    }

    // 5. Light percussion in battle moods (hi-hats routed to bgmGain!)
    if (isBattle) {
      if (beatInBar % 4 === 0 || (this.moodName === 'battleRage' && beatInBar === 6)) {
        this._kick(0.16);
      }
      if (beatInBar % 2 === 1) {
        this._noiseBurst(900, 0.035, 0.032, 'highpass', 1.4, this.bgmGain);
      }
    }
  }

  _tone(freq, type, peak, dur, attack = 0.012, bus = null, wet = 0, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const dest = bus || this.bgmGain;
    const reverbTarget = dest === this.sfxGain ? this.sfxReverbIn : this.bgmReverbIn;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(dest);
    if (wet > 0 && reverbTarget) {
      const wg = this.ctx.createGain();
      wg.gain.value = wet;
      g.connect(wg);
      wg.connect(reverbTarget);
    }
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  _pluck(freq, peak, dur, type = 'triangle', wet = 0.35) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(3600, freq * 5), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.4), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.bgmGain);
    if (wet > 0 && this.bgmReverbIn) {
      const wg = this.ctx.createGain();
      wg.gain.value = wet;
      g.connect(wg);
      wg.connect(this.bgmReverbIn);
    }
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  _noiseBurst(freq, dur, peak, filterType = 'bandpass', q = 1.4, bus = null) {
    if (!this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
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

  _kick(peak = 0.2) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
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
