import { RATE, sfxRng, band, resonate, pixelTick, edgeFade, fit, place, normLayer } from "../../sfx-core/index.js";

function buildDoubleSlash(seed, pitch) {
  const R = sfxRng(seed);
  const len = Math.round(0.8 * RATE);
  const out = new Float64Array(len);
  const swipe = (dur, lo, hi, p) => {
    const n = normLayer(R.noise(Math.round(dur * RATE)), { low: lo, high: hi });
    for (let i = 0; i < n.length; i++) {
      const k = i / Math.max(1, n.length - 1);
      n[i] *= Math.sin(k * Math.PI) * (0.4 + 0.6 * k);
    }
    place(out, n, p, 0.85);
    place(out, resonate(R.noise(Math.round(0.14 * RATE), 0.35), [[pitch, 8, 1], [pitch * 2.1, 6, 0.45]], 0.06), p + dur * 0.45, 0.55);
  };
  swipe(0.16, 600, 4200, 0.02);
  swipe(0.18, 850, 5600, 0.19);
  place(out, pixelTick(0.03, pitch * 3.8), 0.27, 0.55);
  return fit(edgeFade(out, 0.03), 0.8);
}

export const variants = {
  default: { label: "Steel Cross", desc: "Twin crisp blade arcs meeting in a metallic glint.", samples: () => buildDoubleSlash(7, 420), targetDb: -15.5, texture: 0.15, cues: [{ t: 0.05, kind: "hit" }, { t: 0.22, kind: "hit" }] },
  heavy: { label: "Cleaver Twin", desc: "Heavier low-mid ritual blade whoosh.", samples: () => buildDoubleSlash(17, 250), targetDb: -15, texture: 0.19, cues: [{ t: 0.05, kind: "hit" }, { t: 0.22, kind: "hit" }] },
  bright: { label: "Spirit Edge", desc: "Airy high-pitched frost blade flick.", samples: () => buildDoubleSlash(27, 720), targetDb: -16, texture: 0.12, cues: [{ t: 0.05, kind: "hit" }, { t: 0.22, kind: "hit" }] },
};
