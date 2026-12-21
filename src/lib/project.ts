// TF-IDF vectors projected to 3D, so articles about similar things sit near each other. Not an LLM embedding.
const STOP = new Set("the and for you your that this with are can from how why what when will have use using its our but not all into more they their them one also has was which should than then about some out get like it's we".split(" "));

const tokens = (s: string) => (s.toLowerCase().match(/[a-z+#]{3,}/g) ?? []).filter((w) => !STOP.has(w));
const dot = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const unit = (v: number[]) => {
  const n = Math.sqrt(dot(v, v)) || 1;
  return v.map((x) => x / n);
};

export function vectors(docs: string[]) {
  const bags = docs.map(tokens);
  const vocab = [...new Set(bags.flat())];
  const df = new Map<string, number>();
  bags.forEach((bag) => new Set(bag).forEach((w) => df.set(w, (df.get(w) ?? 0) + 1)));
  return bags.map((bag) => {
    const tf = new Map<string, number>();
    bag.forEach((w) => tf.set(w, (tf.get(w) ?? 0) + 1));
    return unit(vocab.map((w) => (tf.has(w) ? (1 + Math.log(tf.get(w)!)) * Math.log(1 + docs.length / df.get(w)!) : 0)));
  });
}

export const similarity = dot;

/** Classical PCA via power iteration on the doc-by-doc Gram matrix (cheap: docs are few). */
export function layout(vecs: number[][]): [number, number, number][] {
  const n = vecs.length;
  const mean = (vecs[0] ?? []).map((_, j) => vecs.reduce((s, v) => s + v[j], 0) / n);
  const centred = vecs.map((v) => v.map((x, j) => x - mean[j]));
  let gram = centred.map((a) => centred.map((b) => dot(a, b)));
  const axes = [0, 1, 2].map((axis) => {
    let v = unit(Array.from({ length: n }, (_, i) => Math.sin((i + 1) * (axis + 2))));
    for (let k = 0; k < 80; k++) v = unit(gram.map((row) => dot(row, v)));
    const value = dot(v, gram.map((row) => dot(row, v)));
    gram = gram.map((row, i) => row.map((x, j) => x - value * v[i] * v[j]));
    const max = Math.max(...v.map(Math.abs)) || 1;
    return v.map((x) => x / max);
  });
  return Array.from({ length: n }, (_, i) => [axes[0][i], axes[1][i], axes[2][i]]);
}
