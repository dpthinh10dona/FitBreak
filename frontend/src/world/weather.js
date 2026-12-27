// Pure deterministic weather state machine for Vitalia (zero DOM/Phaser deps).
export const WEATHER_IDS = ['sunny', 'blossom', 'rain', 'mist'];

export const WEATHER_DEFS = {
  sunny: {
    id: 'sunny',
    wind: 0.45,
    gust: 0.25,
    flowSpeed: 1.0,
    rain: 0,
    mist: 0,
    petals: 0.35,
    leaves: 0.45,
    sun: 1.0,
    labelVi: 'Nắng nhẹ',
    labelEn: 'Sunny',
  },
  blossom: {
    id: 'blossom',
    wind: 1.15,
    gust: 0.55,
    flowSpeed: 1.35,
    rain: 0,
    mist: 0,
    petals: 1.0,
    leaves: 0.9,
    sun: 0.92,
    labelVi: 'Gió hoa',
    labelEn: 'Blossom breeze',
  },
  rain: {
    id: 'rain',
    wind: 1.55,
    gust: 0.75,
    flowSpeed: 2.25,
    rain: 1.0,
    mist: 0.2,
    petals: 0.15,
    leaves: 0.85,
    sun: 0.0,
    labelVi: 'Mưa rào',
    labelEn: 'Rain shower',
  },
  mist: {
    id: 'mist',
    wind: 0.3,
    gust: 0.12,
    flowSpeed: 0.65,
    rain: 0,
    mist: 1.0,
    petals: 0.25,
    leaves: 0.2,
    sun: 0.35,
    labelVi: 'Sương mai',
    labelEn: 'Morning mist',
  },
};

const INTERP_KEYS = ['wind', 'gust', 'flowSpeed', 'rain', 'mist', 'petals', 'leaves', 'sun'];

function smoothstep(t) {
  const c = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return c * c * (3 - 2 * c);
}

function copyNumeric(def) {
  return {
    wind: def.wind,
    gust: def.gust,
    flowSpeed: def.flowSpeed,
    rain: def.rain,
    mist: def.mist,
    petals: def.petals,
    leaves: def.leaves,
    sun: def.sun,
  };
}

function blendNumeric(a, b, k) {
  const out = {};
  for (let i = 0; i < INTERP_KEYS.length; i++) {
    const key = INTERP_KEYS[i];
    out[key] = a[key] + (b[key] - a[key]) * k;
  }
  return out;
}

export function createWeather({ cycleMs = 75000, transitionMs = 3000, initial = 'sunny' } = {}) {
  const startId = WEATHER_IDS.includes(initial) ? initial : 'sunny';
  const safeCycleMs = cycleMs > 0 ? cycleMs : 75000;
  const safeTransitionMs = transitionMs > 0 ? transitionMs : 3000;

  let currentId = startId;
  let mode = 'auto';
  let cycleElapsed = 0;
  let blendElapsed = safeTransitionMs;
  let fromValues = copyNumeric(WEATHER_DEFS[startId]);
  let toValues = copyNumeric(WEATHER_DEFS[startId]);

  function getBlended() {
    const raw = blendElapsed / safeTransitionMs;
    if (raw >= 1) return toValues;
    return blendNumeric(fromValues, toValues, smoothstep(raw));
  }

  function transitionTo(nextId) {
    fromValues = getBlended();
    toValues = copyNumeric(WEATHER_DEFS[nextId]);
    currentId = nextId;
    blendElapsed = 0;
  }

  function nextWeatherId(id) {
    const idx = WEATHER_IDS.indexOf(id);
    return WEATHER_IDS[(idx + 1) % WEATHER_IDS.length];
  }

  function update(dtMs) {
    if (!(dtMs > 0)) return;
    if (blendElapsed < safeTransitionMs) {
      blendElapsed = Math.min(safeTransitionMs, blendElapsed + dtMs);
    }
    if (mode === 'auto') {
      cycleElapsed += dtMs;
      if (cycleElapsed >= safeCycleMs) {
        const steps = Math.floor(cycleElapsed / safeCycleMs);
        cycleElapsed -= steps * safeCycleMs;
        let next = currentId;
        for (let i = 0; i < steps; i++) next = nextWeatherId(next);
        if (next !== currentId) transitionTo(next);
      }
    }
  }

  function sample(clockMs = 0) {
    const v = getBlended();
    const gustWave =
      Math.sin(clockMs * 0.00085) * 0.5 +
      Math.sin(clockMs * 0.0021) * 0.35 +
      Math.cos(clockMs * 0.00037) * 0.15;
    return {
      id: currentId,
      targetId: currentId,
      mode,
      wind: v.wind,
      flowSpeed: v.flowSpeed,
      rain: v.rain,
      mist: v.mist,
      petals: v.petals,
      leaves: v.leaves,
      sun: v.sun,
      gustWave,
    };
  }

  function cycle() {
    const next = nextWeatherId(currentId);
    mode = 'auto';
    cycleElapsed = 0;
    transitionTo(next);
    return { id: currentId, mode };
  }

  function setMode(nextMode) {
    if (nextMode === 'auto') {
      mode = 'auto';
      cycleElapsed = 0;
      return { id: currentId, mode };
    }
    if (WEATHER_IDS.includes(nextMode)) {
      mode = nextMode;
      cycleElapsed = 0;
      if (nextMode !== currentId || blendElapsed < safeTransitionMs) {
        transitionTo(nextMode);
      }
      return { id: currentId, mode };
    }
    return { id: currentId, mode };
  }

  function getState() {
    return { id: currentId, mode };
  }

  return { update, sample, cycle, setMode, getState };
}
