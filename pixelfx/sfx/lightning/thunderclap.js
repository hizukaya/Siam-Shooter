import { RATE, sfxRng, band, lowpass, highpass, resonate, pixelTick, edgeFade, fit, place, normLayer } from "../../sfx-core/index.js";

function buildThunder(seed, pitchScale) {
  const R = sfxRng(seed);
  const len = Math.round(1.9 * RATE);
  const out = new Float64Array(len);
  const snap = normLayer(R.noise(Math.round(0.09 * RATE)), { low: 1400, high: 8000 });
  const crack = resonate(R.noise(Math.round(0.28 * RATE), 0.4), [[280 * pitchScale, 5, 1], [620 * pitchScale, 4, 0.5]], 0.12);
  const boom = lowpass(R.noise(Math.round(1.45 * RATE), 0.9), 190 * pitchScale);
  for (let i = 0; i < boom.length; i++) boom[i] *= Math.exp(-i / (0.55 * RATE));
  place(out, snap, 0.0, 0.95);
  place(out, pixelTick(0.04, 1400 * pitchScale), 0.0, 0.65);
  place(out, crack, 0.01, 0.7);
  place(out, boom, 0.02, 1.0);
  // Secondary rumble echo around 0.58s & 1.01s to align with act flashes
  const echo1 = lowpass(R.noise(Math.round(0.6 * RATE), 0.55), 140 * pitchScale);
  for (let i = 0; i < echo1.length; i++) echo1[i] *= Math.exp(-i / (0.28 * RATE));
  place(out, echo1, 0.42, 0.55);
  place(out, highpass(R.noise(Math.round(0.14 * RATE), 0.35), 2600), 0.85, 0.25);
  return fit(edgeFade(out, 0.04), 1.9);
}

export const variants = {
  default: { label: "Storm Crack", desc: "Sharp lightning snap rolling into heavy temple thunder.", samples: () => buildThunder(101, 1.0), targetDb: -14, texture: 0.18, cues: [{ t: 0.0, kind: "hit" }] },
  heavy: { label: "Deep Eclipse", desc: "Sub-bass sky-shattering thunderclap.", samples: () => buildThunder(202, 0.72), targetDb: -13.5, texture: 0.22, cues: [{ t: 0.0, kind: "hit" }] },
  bright: { label: "Electric Arc", desc: "Crisper high-voltage discharge.", samples: () => buildThunder(303, 1.45), targetDb: -15, texture: 0.14, cues: [{ t: 0.0, kind: "hit" }] },
};
