import { RATE, sfxRng, band, lowpass, highpass, resonate, pixelTick, edgeFade, fit, place, normLayer } from "../../sfx-core/index.js";

function buildBrazier(seed, warmth) {
  const R = sfxRng(seed);
  const len = Math.round(3.0 * RATE);
  const out = new Float64Array(len);
  const rumble = lowpass(R.noise(len, 0.35), 220 * warmth);
  const roar = band(R.noise(len, 0.25), 260, 980 * warmth);
  for (let i = 0; i < len; i++) {
    const t = i / RATE;
    const mod = 0.78 + 0.22 * Math.sin(t * Math.PI * 2 * 1.33 + 0.4) * Math.cos(t * Math.PI * 2 * 0.66);
    out[i] = (rumble[i] * 0.55 + roar[i] * 0.35) * mod;
  }
  for (let k = 0; k < 22; k++) {
    const at = R.range(0.05, 2.88);
    const tick = band(R.noise(Math.round(R.range(0.012, 0.032) * RATE), 0.7), 1800, 6200);
    place(out, tick, at, R.range(0.18, 0.45));
  }
  return fit(edgeFade(out, 0.08), 3.0);
}

export const variants = {
  default: { label: "Temple Brazier", desc: "Warm roaring coal bowl with crisp ember crackles.", samples: () => buildBrazier(11, 1.0), targetDb: -18, texture: 0.14 },
  heavy: { label: "Sanctum Furnace", desc: "Deeper resonant iron fire bowl rumble.", samples: () => buildBrazier(22, 0.75), targetDb: -16.5, texture: 0.18 },
  bright: { label: "Crisp Torch", desc: "Lighter flickering flame with lively pops.", samples: () => buildBrazier(33, 1.35), targetDb: -18.5, texture: 0.12 },
};
