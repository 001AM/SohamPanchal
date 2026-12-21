// Every shape is the same COUNT points in a different arrangement, so any shape can morph into any other.
export const COUNT = 32_000;
export type RGB = [number, number, number];
export type Palette = { accent: RGB; cool: RGB; text: RGB };
export type Shape = { pos: Float32Array; col: Float32Array };
type Point = [x: number, y: number, z: number, color: RGB, dim?: number];

const seeded = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

function build(seed: number, point: (i: number, rand: () => number) => Point): Shape {
  const rand = seeded(seed);
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const [x, y, z, color, dim = 1] = point(i, rand);
    pos.set([x, y, z], i * 3);
    col.set([color[0] * dim, color[1] * dim, color[2] * dim], i * 3);
  }
  return { pos, col };
}

const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));

type Vec = [number, number, number];
type Blob = { at: Vec; r: Vec; part: "body" | "bib" | "head" };
const both = (at: Vec, r: Vec, part: Blob["part"]): Blob[] => [{ at, r, part }, { at: [-at[0], at[1], at[2]], r, part }];
const CAT: Blob[] = [
  { at: [0, -1.05, -0.1], r: [1.08, 1.45, 0.95], part: "body" },
  { at: [0, -0.35, 0.3], r: [0.74, 1.15, 0.72], part: "bib" },
  { at: [0, 1.1, 0.35], r: [1.02, 0.84, 0.8], part: "head" },
  ...both([0.82, -1.8, 0.25], [0.56, 0.7, 0.85], "body"),
  ...both([0.32, -1.5, 0.78], [0.23, 0.95, 0.25], "body"),
  ...both([0.34, -2.33, 1.02], [0.29, 0.18, 0.38], "bib"),
  ...both([0.19, 0.83, 1.05], [0.25, 0.19, 0.2], "bib"),
];
// the tail runs out from behind and curls into a question mark
const TAIL = [[0.7, -2.2, -0.4], [1.5, -2.25, -0.3], [2.05, -1.75, -0.2], [2.08, -0.95, -0.2], [2.3, -0.3, -0.2], [2.72, 0.3, -0.2], [2.5, 0.95, -0.2], [1.95, 1.05, -0.2], [1.62, 0.62, -0.2]]
  .map(([x, y, z]) => ({ x, y, z }));
const onTail = (t: number) => {
  const f = Math.min(t, 0.9999) * (TAIL.length - 1), i = Math.floor(f), u = f - i;
  const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((o) => TAIL[clamp(i + o, 0, TAIL.length - 1)]);
  return (["x", "y", "z"] as const).map((k) =>
    0.5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u * u * u)) as Vec;
};

/** A sitting cat, because curiosity. Only the side facing the reader is drawn, so the points stay dense. */
export function cat(p: Palette): Shape {
  const weights = CAT.map(({ r }) => r[0] * r[1] + r[1] * r[2] + r[0] * r[2]);
  const total = weights.reduce((a, b) => a + b);
  const pupil: RGB = [0.04, 0.05, 0.06];
  const light = (n: Vec) => 0.42 + 0.68 * clamp((-n[0] * 0.45 + n[1] * 0.6 + n[2] * 0.65) * 0.6 + 0.4);
  const face = (x: number, y: number, out = 0): Vec => {
    const { at, r } = CAT[2];
    return [x, y, at[2] + r[2] * Math.sqrt(Math.max(0, 1 - ((x - at[0]) / r[0]) ** 2 - ((y - at[1]) / r[1]) ** 2)) + out];
  };
  return build(83, (i, rand) => {
    const k = i % 100, side = rand() < 0.5 ? -1 : 1;
    if (k < 7) { // eyes
      const a = rand() * Math.PI * 2, r = Math.sqrt(rand());
      const dx = Math.cos(a) * r * 0.22, dy = Math.sin(a) * r * 0.2;
      return [...face(side * 0.4 + dx, 1.2 + dy + dx * side * 0.25, 0.03), Math.abs(dx) < 0.065 * Math.sqrt(1 - (dy / 0.2) ** 2) ? pupil : p.accent, 1.1];
    }
    if (k === 7) { // nose
      const v = rand();
      return [(rand() - 0.5) * 0.2 * v, 0.88 + v * 0.1, 1.27, p.accent, 0.8];
    }
    if (k < 10) { // whiskers
      const n = Math.floor(rand() * 3) - 1, t = rand();
      return [side * (0.34 + t * 0.95), 0.84 + n * 0.07 + n * t * 0.2 - t * t * 0.1, 1.12 - t * 0.35, p.text, 0.75];
    }
    if (k < 17) { // ears: cones, with a warm inner side
      const t = 1 - Math.sqrt(rand()), a = rand() * Math.PI, r = 0.4 * (1 - t);
      const inner = Math.abs(a - Math.PI / 2) < 0.75 && t < 0.7;
      return [side * (0.6 + t * 0.2) + Math.cos(a) * r, 1.6 + t * 0.95, 0.35 + Math.sin(a) * r * 0.45, inner ? p.accent : p.cool, inner ? 0.6 : 0.95];
    }
    if (k < 28) {
      const t = rand(), a = rand() * Math.PI * 2, c = onTail(t), r = 0.17 - t * 0.03;
      const n: Vec = [Math.cos(a), Math.sin(a) * 0.7, Math.abs(Math.sin(a))];
      return [c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r, t > 0.86 ? p.text : p.cool, light(n) * (Math.sin(t * 46) > 0.45 ? 0.62 : 1)];
    }
    for (;;) {
      let w = rand() * total, b = 0;
      while (b < CAT.length - 1 && (w -= weights[b]) > 0) b++;
      const { at, r, part } = CAT[b];
      const u = rand() * 2 - 1, a = rand() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const n: Vec = [s * Math.cos(a), u, s * Math.sin(a)];
      if (n[2] < -0.3) continue;
      const q: Vec = [at[0] + n[0] * r[0], at[1] + n[1] * r[1], at[2] + n[2] * r[2]];
      if (CAT.some((o, j) => j !== b && ((q[0] - o.at[0]) / o.r[0]) ** 2 + ((q[1] - o.at[1]) / o.r[1]) ** 2 + ((q[2] - o.at[2]) / o.r[2]) ** 2 < 0.96)) continue;
      if (part === "head" && Math.hypot((Math.abs(q[0]) - 0.4) / 0.24, (q[1] - 1.2) / 0.23) < 1 && n[2] > 0) continue; // room for the eyes
      const forehead = part === "head" && q[1] > 1.45 && Math.abs(q[0]) < 0.42 && Math.sin(q[0] * 24 + 1.57) > 0.35;
      const flank = part === "body" && Math.abs(q[0]) > 0.62 && Math.sin(q[1] * 9 + Math.abs(q[0]) * 3) > 0.55;
      return [...q, part === "bib" ? p.text : p.cool, light(n) * (forehead || flank ? 0.6 : 1)];
    }
  });
}

/** Layers of units with every neighbour wired up. */
export function network(p: Palette): Shape {
  const layers = [5, 8, 8, 8, 4].map((n, l) =>
    Array.from({ length: n }, (_, i) => [(l - 2) * 1.25, (i - (n - 1) / 2) * 0.62, Math.sin(i * 2.1 + l) * 0.7] as const));
  const nodes = layers.flat();
  return build(23, (i, rand) => {
    if (i % 5 < 2) {
      const n = nodes[i % nodes.length];
      const u = rand() * 2 - 1, a = rand() * Math.PI * 2, s = Math.sqrt(1 - u * u), r = 0.15;
      return [n[0] + s * Math.cos(a) * r, n[1] + u * r, n[2] + s * Math.sin(a) * r, i % 7 === 0 ? p.text : p.accent];
    }
    const l = Math.floor(rand() * 4);
    const a = layers[l][Math.floor(rand() * layers[l].length)];
    const b = layers[l + 1][Math.floor(rand() * layers[l + 1].length)];
    const t = rand();
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, p.cool, 0.6];
  });
}

/** A limit order book: bids on the left, asks on the right, size as height, time going back. */
export function orderBook(p: Palette): Shape {
  const LEVELS = 24, ROWS = 7;
  const size = (level: number, row: number) => {
    const d = Math.abs(level - 11.5);
    return 0.35 + d * 0.16 + (Math.sin(level * 5.3 + row * 0.7) + Math.sin(level * 2.1 - row * 0.4)) * 0.32;
  };
  return build(37, (_, rand) => {
    const level = Math.floor(rand() * LEVELS), row = Math.floor(rand() * ROWS);
    const h = Math.max(0.2, size(level, row));
    const top = rand() < 0.3;
    return [
      (level - 11.5) * 0.235 + (rand() - 0.5) * 0.17,
      -1.5 + (top ? h : rand() * h) * 1.25,
      1 - row * 0.42 + (rand() - 0.5) * 0.2,
      level < 12 ? p.cool : p.accent,
      (top ? 1.1 : 0.75) - row * 0.07,
    ];
  });
}

/** An open book. The lines of text are gaps and words, like a page seen from across a room. */
export function openBook(p: Palette): Shape {
  return build(41, (i, rand) => {
    const side = rand() < 0.5 ? -1 : 1;
    let u = rand(), v = rand();
    const text = i % 10 < 7;
    if (text) {
      const line = Math.floor(rand() * 17);
      v = 0.08 + (line + rand() * 0.35) * 0.05;
      u = 0.1 + rand() * (line % 6 === 5 ? 0.45 : 0.8);
      if (Math.sin(Math.floor(u * 21) * 12.9 + line * 78.2 + side) > 0.72) u = 0.1; // word gaps
    } else if (i % 10 < 9) {
      const edge = Math.floor(rand() * 4);
      if (edge === 0) u = 0; else if (edge === 1) u = 1; else v = edge - 2;
    }
    const lift = Math.sin(Math.pow(u, 0.6) * Math.PI) * 0.55 - u * 0.12;
    // lay the book back so the reader looks down onto it
    const y = (0.5 - v) * 3.5, z = lift;
    return [side * u * 2.55, y * 0.82 + z * 0.55, z * 0.82 - y * 0.55, text ? p.text : p.accent, text ? 0.95 : 0.7];
  });
}

const ridge = (x: number, z: number) => {
  let h = 0, amp = 1, f = 0.75;
  for (let o = 0; o < 5; o++) {
    h += (1 - Math.abs(Math.sin(x * f + o * 1.7 + Math.sin(z * f * 0.9 + o * 2.3)))) * amp;
    amp *= 0.48; f *= 2.07;
  }
  return h;
};

/** The Dhauladhar range at dusk: last light on the peaks, slate below. */
export function mountains(p: Palette): Shape {
  return build(53, (_, rand) => {
    const x = (rand() - 0.5) * 6.6, z = (rand() - 0.5) * 4.2;
    const envelope = Math.exp(-Math.pow(z + 0.7, 2) * 0.55) * (1 - Math.pow(Math.abs(x) / 3.9, 3));
    const h = ridge(x + 4.2, z * 0.8) * envelope * 1.55;
    return [x, h - 1.9, z, mix(p.cool, p.accent, clamp((h - 1.25) * 1.5)), 0.55 + clamp(h / 3) * 0.6];
  });
}

// king silhouette as [radius, height]
const KING: [number, number][] = [[1.15, 0], [1.15, 0.22], [0.95, 0.34], [0.98, 0.5], [0.66, 0.78], [0.46, 1.4], [0.38, 2.3], [0.66, 2.42], [0.66, 2.54], [0.42, 2.64], [0.46, 2.8], [0.66, 3.6], [0.52, 3.72], [0.2, 3.92], [0, 3.95]];

export function king(p: Palette): Shape {
  const segments = KING.slice(1).map((b, i) => ({ a: KING[i], b, area: Math.hypot(b[0] - KING[i][0], b[1] - KING[i][1]) * (b[0] + KING[i][0] + 0.08) }));
  const total = segments.reduce((s, x) => s + x.area, 0);
  return build(61, (i, rand) => {
    if (i % 22 === 0) {
      const bar = rand() < 0.45;
      const y = 1.6 + (bar ? 0.3 + rand() * 0.14 : rand() * 0.66);
      return [(rand() - 0.5) * (bar ? 0.56 : 0.15), y, (rand() - 0.5) * 0.14, p.accent];
    }
    let pick = rand() * total, s = 0;
    while (s < segments.length - 1 && (pick -= segments[s].area) > 0) s++;
    const { a, b } = segments[s], t = rand(), angle = rand() * Math.PI * 2;
    const r = a[0] + (b[0] - a[0]) * t;
    const shade = 0.45 + 0.6 * clamp(Math.cos(angle - 0.9) * 0.5 + 0.5);
    return [Math.cos(angle) * r, a[1] + (b[1] - a[1]) * t - 2.35, Math.sin(angle) * r, p.text, shade];
  });
}

/** Bandra-Worli Sea Link: two towers, a fan of cables, lights on the water. */
export function seaLink(p: Palette): Shape {
  const DECK = -0.7, TOP = 2.2;
  return build(71, (i, rand) => {
    const k = i % 20, tower = rand() < 0.5 ? -1.35 : 1.35;
    if (k < 4) { // inverted-Y towers
      const t = rand(), leg = rand() < 0.5 ? -1 : 1;
      const spread = t < 0.62 ? 0.62 * (1 - t / 0.62) : 0.03;
      return [tower + (rand() - 0.5) * 0.11, DECK - 0.75 + t * (TOP - DECK + 0.75), leg * spread + (rand() - 0.5) * 0.08, p.text];
    }
    if (k < 10) { // cables
      const n = Math.ceil(rand() * 13), dir = rand() < 0.5 ? -1 : 1, t = rand();
      return [tower + dir * n * 0.1 * t, TOP - 0.05 - (13 - n) * 0.07 + (DECK - TOP + (13 - n) * 0.07) * t, (rand() < 0.5 ? -1 : 1) * 0.28 * t, p.accent, 0.85];
    }
    if (k < 14) return [(rand() - 0.5) * 6.6, DECK + (rand() - 0.5) * 0.07, (rand() - 0.5) * 0.6, p.text, 0.8];
    const x = (rand() - 0.5) * 7, z = (rand() - 0.5) * 4.4;
    const glow = Math.exp(-Math.pow(Math.abs(Math.abs(x) - 1.35), 2) * 9);
    return [x, -1.6 + Math.sin(x * 2.6 + z * 3.1) * 0.05, z, mix(p.cool, p.accent, glow), 0.5 + glow * 0.4];
  });
}
