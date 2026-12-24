// The footer: who and where, the profiles, and a small game: a trekker who jumps candlesticks.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { SOCIAL } from "./data/social";
import { calm } from "./motion";

const colours = (el: Element) => {
  const css = getComputedStyle(el);
  return (name: string) => css.getPropertyValue(name).trim();
};
/** Sizes the canvas to its box in device pixels, and hands back a context that draws in CSS pixels. */
function fit(canvas: HTMLCanvasElement) {
  const { clientWidth: w, clientHeight: h } = canvas;
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const g = canvas.getContext("2d")!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  // whole device pixels, so neighbouring cells meet without a seam on scaled screens
  const snap = (v: number) => Math.round(v * dpr) / dpr;
  return { g, w, h, snap };
}
/** Calls draw on each animation frame, only while the canvas is on screen. */
function whileSeen(canvas: HTMLCanvasElement, draw: (now: number) => void) {
  let frame = 0;
  const loop = (now: number) => { draw(now); frame = requestAnimationFrame(loop); };
  const seen = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    if (e.isIntersecting) frame = requestAnimationFrame(loop);
  });
  seen.observe(canvas);
  return () => { seen.disconnect(); cancelAnimationFrame(frame); };
}

// h hat, o hat band, k hair, s skin, e eye, t shirt, a sleeve, w strap, p pack, q pocket, r bedroll, l trousers, b boots, i pole
const BODY = [
  "........hhhh......", ".......hhhhhh.....", ".......oooooo.....", ".....hhhhhhhhhh...", ".......kkssse.....", ".......kssssss....",
  "..rrrrr.ssss......", "..rrrrrtttttt.....", ".ppppppwttttt.....", ".pqqqqpwtaaat.....", ".ppppppwttaaaass..", ".pqqqqpwttttt.ssi.",
  ".pppppptttttt...i.", "..ppppptttttt...i.", ".......llllll...i.",
];
const STRIDE = ["......llllllll..i.", ".....lll...lll..i.", "....lll.....lll.i.", "....ll.......ll.i.", "...bb........bb...", "...bbb.......bbb.."];
const PASS = [".......llllll...i.", ".......lllll....i.", "........llll....i.", ".......lllll....i.", "......bb..bb....i.", "......b...bbb....."];
const REACH = [".......lllllll..i.", "......lll..lll..i.", ".....lll....ll..i.", "....lll.....ll..i.", "....bb......bb....", ".....b......bbb..."];
const LEAP = ["......lllllll...i.", ".....lll..llll..i.", "....lll.....ll..i.", "...bbl.....lbb....", "...bb......bbb....", ".................."];
const WALK = [STRIDE, PASS, REACH, PASS];
const FINDS = [
  ["...#####...", "###########", "####ooo##o#", "###o###o###", "###o###o###", "####ooo####", "###########"], // camera
  [".....o.....", "....ooo....", "...##o##...", "..#####.#..", ".#########.", "###########"], // peak
  [".....#.....", "....###....", "...##o##...", "..##ooo##..", ".##ooooo##.", "##ooooooo##"], // tent
  [".......####", "........###", "..#....#.##", ".#.#..#...#", "#...##.....", "#....#....."], // chart
];
type Thing = { x: number; kind: number; tall: number; up: boolean; y: number; got?: boolean };

/** Plays by itself until someone presses space or taps. */
function TrekRun() {
  const ref = useRef<HTMLCanvasElement>(null);
  const act = useRef<(touch?: boolean) => void>(() => {});
  const [score, setScore] = useState(0);
  const [state, setState] = useState<"demo" | "play" | "over">("demo");

  useEffect(() => {
    const canvas = ref.current!;
    let mode: "demo" | "play" | "over" = "demo";
    let candles: Thing[] = [], finds: Thing[] = [];
    let lift = 0, speed = 0, gone = 0, points = 0, before = 0, ended = 0, next = 0;
    const g0 = 2300, leap = 560; // px per second squared, px per second: the canvas is just tall enough for this jump

    const reset = () => { candles = []; finds = []; lift = speed = gone = points = 0; next = canvas.clientWidth * 0.7; setScore(0); };
    const jump = () => { if (lift === 0) speed = leap; };
    act.current = () => {
      if (mode === "play") return jump();
      if (performance.now() - ended < 450) return;
      reset();
      mode = "play";
      setState(mode);
      if (calm()) { before = 0; stop ??= whileSeen(canvas, draw); }
    };

    const draw = (now: number) => {
      const dt = Math.min(0.034, before ? (now - before) / 1000 : 0);
      before = now;
      const { g, w, h, snap } = fit(canvas);
      const ink = colours(canvas);
      const u = snap(3);
      const pace = (w < 700 ? 215 : 300) + (mode === "play" ? Math.min(190, gone / 60) : 0);
      const home = Math.round(w * (w < 700 ? 0.08 : 0.12)), size = 17 * u;

      if (mode !== "over") {
        gone += pace * dt;
        next -= pace * dt;
        if (next <= 0) {
          const tall = 7 + Math.floor(Math.random() * 7);
          candles.push({ x: w + 20, kind: 0, tall, up: Math.random() < 0.5, y: 0 });
          if (Math.random() < 0.75) finds.push({ x: w + 20 + (Math.random() < 0.5 ? -4 * u : pace * 0.62), kind: Math.floor(Math.random() * FINDS.length), tall: 0, up: true, y: (Math.random() < 0.5 ? 30 : 26) * u });
          next = pace * (1.05 + Math.random() * 0.9);
        }
        for (const t of [...candles, ...finds]) t.x -= pace * dt;
        candles = candles.filter((t) => t.x > -60);
        finds = finds.filter((t) => t.x > -60);
        if (mode === "demo" && candles.some((c) => c.x > home + size * 0.5 && c.x - (home + size) < pace * 0.1)) jump();
        if (speed || lift) {
          speed -= g0 * dt;
          lift = Math.max(0, lift + speed * dt);
          if (lift === 0) speed = 0;
        }
      }

      const legs = lift ? LEAP : mode === "over" ? PASS : WALK[Math.floor(now / 105) % 4];
      const foot = h - u - lift + (legs === LEAP ? u : 0);
      const paint = (art: string[], x: number, y: number, key: Record<string, string>) => art.forEach((row, r) => [...row].forEach((c, i) => {
        if (!key[c]) return;
        g.fillStyle = key[c];
        g.fillRect(snap(x) + i * u, snap(y) + r * u, u, u);
      }));

      // the board: dashes that run past
      g.fillStyle = ink("--line");
      for (let x = -(gone % 90); x < w; x += 90) { g.fillRect(x, h - u * 0.75, 34, u * 0.75); }
      for (const c of candles) {
        g.fillStyle = ink(c.up ? "--moss" : "--orange");
        g.fillRect(snap(c.x) + 2 * u, h - (c.tall + 3) * u, u, (c.tall + 3) * u);
        g.fillRect(snap(c.x), h - (c.tall + 1) * u, 5 * u, (c.tall - 1) * u);
      }
      for (const f of finds) if (!f.got) {
        const main = f.kind === 0 ? "--navy-soft" : f.kind === 3 ? "--orange" : "--moss";
        paint(FINDS[f.kind], f.x, h - f.y - 7 * u + Math.sin(now / 300 + f.kind) * 3, { "#": ink(main), o: ink(f.kind === 0 ? "--tint" : "--moss-soft") });
      }
      const blink = mode === "over" && now - ended < 900 && Math.floor(now / 110) % 2;
      if (!blink) {
        const wear = { h: ink("--moss-dark"), o: ink("--orange"), k: ink("--hair"), s: "#b98058", e: ink("--navy-deep"), t: ink("--navy-soft"), a: ink("--shirt"), w: ink("--moss-deep"), p: ink("--moss"), q: ink("--moss-deep"), r: ink("--orange"), l: ink("--trousers"), b: ink("--hair"), i: ink("--quiet") };
        paint(legs, home, foot - legs.length * u, wear);
        paint(BODY, home, foot - (legs.length + BODY.length) * u + (legs === PASS && mode !== "over" ? u : 0), wear); // dips a little on every step
      }

      if (mode === "over") return;
      const left = home + 4 * u, right = home + 13 * u;
      for (const f of finds) if (!f.got && f.x < right + u && f.x + 11 * u > left && f.y < lift + 20 * u && f.y + 7 * u > lift) {
        f.got = true;
        if (mode === "play") setScore(++points);
      }
      if (mode === "play" && candles.some((c) => c.x < right && c.x + 5 * u > left && lift < c.tall * u)) {
        mode = "over";
        ended = now;
        setState(mode);
      }
    };

    reset();
    let stop: (() => void) | undefined;
    if (calm()) {
      candles = [{ x: canvas.clientWidth * 0.45, kind: 0, tall: 10, up: true, y: 0 }, { x: canvas.clientWidth * 0.8, kind: 0, tall: 7, up: false, y: 0 }];
      draw(0);
    } else stop = whileSeen(canvas, draw);

    // space plays only while the whole game is on screen and nothing else in view has the keyboard
    const key = (e: KeyboardEvent) => {
      const onScreen = (el: Element) => { const box = el.getBoundingClientRect(); return box.bottom > 0 && box.top < innerHeight; };
      const el = document.activeElement;
      if (e.code !== "Space" || (el && el !== document.body && el !== canvas.parentElement && onScreen(el))) return;
      const box = canvas.getBoundingClientRect();
      if (box.top < 0 || box.bottom > innerHeight) return;
      e.preventDefault();
      if (!e.repeat) act.current();
    };
    addEventListener("keydown", key);
    return () => { stop?.(); removeEventListener("keydown", key); };
  }, []);

  return (
    <div>
      <button type="button" className="run" aria-label="Play: a trekker jumping over candlesticks"
        onPointerDown={() => { if (state === "play") act.current(); }}
        onClick={(e) => { if (state !== "play" || e.detail === 0) act.current(); }}>
        <canvas ref={ref} aria-hidden="true" />
      </button>
      <p className="run-says">
        <span><span className="key">Press space</span><span className="touch">Tap</span> to {state === "play" ? "jump" : state === "over" ? "play again" : "play"}</span>
        {state !== "demo" && <b>{score}</b>}
      </p>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-in">
          <div>
            <p className="foot-name">Soham Panchal, Mumbai</p>
            <p className="foot-role">Software Engineer, Markets and Risk Technology</p>
            <Link className="btn" to="/#contact">Get in touch</Link>
          </div>
          <ul className="foot-links">
            {SOCIAL.map(([name, url, mark]) => (
              <li key={name}><a href={url} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={mark} /></svg>{name}</a></li>
            ))}
          </ul>
        </div>
        <TrekRun />
      </div>
    </footer>
  );
}
