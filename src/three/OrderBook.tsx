// Limit order book as a depth landscape: price on X, resting size as height, time receding along Z.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Canvas, invalidate, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { best, createBook, market, step, type Book, type Side } from "../lib/book";
import { NoWebGL, useStage } from "./stage";

const ROWS = 24;
const HALF = 24; // price columns each side of the centre
const COLS = HALF * 2 + 1;

type Row = Map<number, { size: number; side: Side }>;
const snapshot = (b: Book): Row => new Map<number, { size: number; side: Side }>([
  ...[...b.bids].map(([p, size]) => [p, { size, side: "buy" }] as const),
  ...[...b.asks].map(([p, size]) => [p, { size, side: "sell" }] as const),
]);

function init() {
  const book = createBook();
  const history = Array.from({ length: ROWS }, () => { step(book); return snapshot(book); }).reverse();
  return { book, history, centre: 10_000, eaten: new Map<number, { size: number; side: Side }>() };
}
type Sim = ReturnType<typeof init>;
type Colors = ReturnType<typeof useStage>["colors"];

function Landscape({ sim, colors, reduced }: { sim: Sim; colors: Colors; reduced: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const heights = useRef(new Float32Array(ROWS * COLS));
  const [tmp] = useState(() => ({ obj: new THREE.Object3D(), color: new THREE.Color(), paper: new THREE.Color() }));

  // the simulation is mutable, so ask for a frame after every re-render (needed in "demand" mode)
  useEffect(() => invalidate());

  useFrame(({ camera, pointer, size }, delta) => {
    const m = mesh.current;
    if (!m) return;
    const k = reduced ? 1 : 1 - Math.exp(-delta * 12);
    tmp.paper.set(colors.paper);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        const price = sim.centre + c - HALF;
        const hit = r === 0 ? sim.eaten.get(price) : undefined;
        const level = hit ?? sim.history[r].get(price);
        const h = (heights.current[i] += ((level ? level.size / 55 : 0) - heights.current[i]) * k);
        tmp.obj.position.set((c - HALF) * 0.6, h / 2, -r * 0.8);
        tmp.obj.scale.set(h > 0.02 ? 1 : 0, Math.max(h, 0.001), 1);
        tmp.obj.updateMatrix();
        m.setMatrixAt(i, tmp.obj.matrix);
        tmp.color.set(hit ? colors.ink : level?.side === "sell" ? colors.ask : colors.bid);
        if (!hit) tmp.color.lerp(tmp.paper, (r / ROWS) * 0.75);
        m.setColorAt(i, tmp.color);
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;

    const far = Math.max(1, 1.7 / (size.width / size.height));
    const sway = reduced ? { x: 0, y: 0 } : pointer;
    camera.position.x += (sway.x * 4 - camera.position.x) * k * 0.3;
    camera.position.y += ((15 + sway.y * 2) * far - camera.position.y) * k * 0.3;
    camera.position.z = 22 * far;
    camera.lookAt(0, 0, -7);
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, ROWS * COLS]} frustumCulled={false}>
      <boxGeometry args={[0.46, 1, 0.5]} />
      <meshLambertMaterial />
    </instancedMesh>
  );
}

const price = (ticks: number) => (ticks / 100).toFixed(2);

export default function OrderBook() {
  const { ref, visible, reduced, colors, frameloop, ok } = useStage();
  const [sim] = useState(init);
  const [, setTick] = useState(0);
  const [last, setLast] = useState("");
  const timer = useRef<number>();
  const render = () => setTick((t) => t + 1);

  const recentre = () => {
    const { bid, ask } = best(sim.book);
    const mid = Math.round((bid + ask) / 2);
    if (Math.abs(mid - sim.centre) > 4) sim.centre = mid;
  };

  useEffect(() => {
    if (!visible || reduced) return;
    const id = window.setInterval(() => {
      step(sim.book);
      sim.history.pop();
      sim.history.unshift(snapshot(sim.book));
      recentre();
      render();
    }, 300);
    return () => clearInterval(id);
  }, [visible, reduced, sim]);

  useLayoutEffect(() => () => clearTimeout(timer.current), []);

  const order = (side: Side) => {
    const before = snapshot(sim.book);
    const { filled, avg, slippage } = market(sim.book, side, 500);
    const levels = side === "buy" ? sim.book.asks : sim.book.bids;
    const bookSide: Side = side === "buy" ? "sell" : "buy";
    sim.eaten = new Map([...before].filter(([p, l]) => l.side === bookSide && levels.get(p) !== l.size));
    step(sim.book); // replenish, so repeated orders never empty a side (even while paused)
    sim.history[0] = snapshot(sim.book);
    recentre();
    setLast(`${side === "buy" ? "Bought" : "Sold"} ${filled} at an average of ${price(avg)}. Slippage ${slippage.toFixed(1)} ticks.`);
    render();
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { sim.eaten = new Map(); render(); }, 700);
  };

  const { bid, ask } = best(sim.book);

  return (
    <div className="book">
      <div ref={ref} className="book-canvas" aria-hidden="true">
        {ok ? (
          <Canvas flat dpr={[1, 2]} frameloop={frameloop} camera={{ fov: 40, position: [0, 15, 22] }}>
            <ambientLight intensity={1.8} />
            <directionalLight position={[6, 12, 8]} intensity={1.6} />
            <Landscape sim={sim} colors={colors} reduced={reduced} />
          </Canvas>
        ) : <NoWebGL />}
      </div>
      <div className="book-controls">
        <button type="button" onClick={() => order("buy")}>Buy 500</button>
        <button type="button" onClick={() => order("sell")}>Sell 500</button>
        <span>Best bid <b style={{ color: "var(--bid)" }}>{price(bid)}</b></span>
        <span>Spread {ask - bid} {ask - bid === 1 ? "tick" : "ticks"}</span>
        <span>Best ask <b style={{ color: "var(--ask)" }}>{price(ask)}</b></span>
      </div>
      <p className="book-last" aria-live="polite">{last}</p>
      <p className="book-note">A simulation running in your browser. Not market data.</p>
    </div>
  );
}
