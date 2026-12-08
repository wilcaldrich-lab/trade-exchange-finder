// Decorative backdrop: a deep-space nebula, three star layers that drift at different speeds,
// a distant skyline of spires and arches, a polished vault floor grid, one scan sweep and a vignette.
// Everything is pure CSS on a few fixed layers (no canvas, no images). The stars and towers come from a
// fixed pseudo-random sequence, so server and browser markup always match.

function rng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const STAR_COLORS = ["ffffff", "d6eeff", "ffecbe", "bee2ff"];

function starShadows(seed: number, count: number, alpha: [number, number], glow = 0): string {
  const next = rng(seed);
  const parts: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const x = Math.floor(next() * 2560);
    const y = Math.floor(next() * 1500);
    const color = STAR_COLORS[Math.floor(next() * STAR_COLORS.length)];
    const a = Math.round((alpha[0] + next() * (alpha[1] - alpha[0])) * 255).toString(16).padStart(2, "0");
    parts.push(`${x}px ${y}px ${glow ? `${glow}px ` : "0 "}#${color}${a}`);
  }
  return parts.join(",");
}

const STARS_FAR = starShadows(11, 170, [0.55, 1]);
const STARS_MID = starShadows(23, 60, [0.7, 1], 1);
const STARS_NEAR = starShadows(37, 18, [0.85, 1], 4);

type Tower = { x: number; w: number; h: number; kind: "needle" | "arch" | "step" };

function skyline(seed: number, count: number, minH: number, maxH: number): Tower[] {
  const next = rng(seed);
  const towers: Tower[] = [];
  const slot = 1600 / count;
  for (let i = 0; i < count; i += 1) {
    const w = 16 + Math.floor(next() * 26);
    const h = Math.floor(minH + next() * (maxH - minH));
    const roll = next();
    towers.push({
      x: Math.floor(i * slot + next() * (slot - w)),
      w,
      h,
      kind: roll < 0.4 ? "needle" : roll < 0.75 ? "arch" : "step",
    });
  }
  return towers;
}

const BASE = 300;

function towerPath(t: Tower): string {
  const top = BASE - t.h;
  if (t.kind === "needle") {
    const mid = t.x + t.w / 2;
    return `M${t.x} ${BASE}V${top + t.w * 3}L${mid} ${top - 34}L${t.x + t.w} ${top + t.w * 3}V${BASE}Z`;
  }
  if (t.kind === "arch") {
    const r = t.w / 2;
    return `M${t.x} ${BASE}V${top + r}A${r} ${r} 0 0 1 ${t.x + t.w} ${top + r}V${BASE}Z`;
  }
  const inset = t.w * 0.22;
  return `M${t.x} ${BASE}V${top + 26}H${t.x + inset}V${top + 10}H${t.x + t.w - inset}V${top + 26}H${t.x + t.w}V${BASE}Z`;
}

const FAR_TOWERS = skyline(5, 22, 70, 190);
const NEAR_TOWERS = skyline(9, 13, 60, 235);

const WINDOWS = (() => {
  const next = rng(77);
  return NEAR_TOWERS.flatMap((t) => {
    const out: { x: number; y: number; gold: boolean }[] = [];
    const rows = Math.floor(t.h / 34);
    for (let r = 1; r <= rows; r += 1) {
      if (next() < 0.45) continue;
      out.push({ x: t.x + t.w / 2 - 1.5, y: BASE - r * 30 - 6, gold: next() < 0.3 });
    }
    return out;
  });
})();

const windowPath = (gold: boolean) =>
  WINDOWS.filter((w) => w.gold === gold)
    .map((w) => `M${w.x} ${w.y}h3v6h-3z`)
    .join("");
const WINDOWS_TEAL = windowPath(false);
const WINDOWS_GOLD = windowPath(true);

// Slender bridges: an arc between neighbouring near towers.
const BRIDGES = NEAR_TOWERS.slice(0, -1).flatMap((t, i) => {
  const n = NEAR_TOWERS[i + 1];
  if (i % 2 !== 0) return [];
  const low = Math.min(t.h, n.h) * 0.55;
  const y = BASE - low;
  const x1 = t.x + t.w;
  const x2 = n.x;
  if (x2 - x1 < 30 || x2 - x1 > 260) return [];
  return [`M${x1} ${y}Q${(x1 + x2) / 2} ${y - 34} ${x2} ${y}`];
});

export function FxBackground() {
  return (
    <div className="fx" aria-hidden="true">
      <div className="fx-nebula">
        <div className="fx-neb fx-neb-a" />
        <div className="fx-neb fx-neb-b" />
      </div>
      <div className="fx-stars fx-stars-far" style={{ boxShadow: STARS_FAR }} />
      <div className="fx-stars fx-stars-mid" style={{ boxShadow: STARS_MID }} />
      <div className="fx-stars fx-stars-near" style={{ boxShadow: STARS_NEAR }} />
      <div className="fx-floor">
        <div className="fx-grid" />
      </div>
      <svg className="fx-spires fx-spires-far" viewBox={`0 0 1600 ${BASE}`} preserveAspectRatio="xMidYMax slice" focusable="false">
        {FAR_TOWERS.map((t, i) => (
          <path key={i} d={towerPath(t)} />
        ))}
      </svg>
      <svg className="fx-spires fx-spires-near" viewBox={`0 0 1600 ${BASE}`} preserveAspectRatio="xMidYMax slice" focusable="false">
        {BRIDGES.map((d, i) => (
          <path key={`b${i}`} d={d} className="fx-bridge" />
        ))}
        {NEAR_TOWERS.map((t, i) => (
          <path key={i} d={towerPath(t)} />
        ))}
        <path d={WINDOWS_TEAL} className="fx-win" />
        <path d={WINDOWS_GOLD} className="fx-win-gold" />
      </svg>
      <div className="fx-sweep" />
      <div className="fx-vignette" />
    </div>
  );
}
