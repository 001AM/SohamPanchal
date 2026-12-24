// The two simulations: the order book over lib/book, and the agent that asks first.
import { useEffect, useRef, useState } from "react";
import { best, createBook, LIMIT, market, step, withinLimit, type Side } from "./lib/book";

const LEVELS = 7;
const price = (ticks: number) => (ticks / 100).toFixed(2);

type Candle = { id: number; open: number; high: number; low: number; close: number; ticks: number; mine?: Side };
const PER_CANDLE = 8; // book updates in one candle
const KEEP = 90;

/** Adds the book's middle price to the newest candle, or starts the next one. */
function trade(candles: Candle[], book: ReturnType<typeof createBook>, mine?: Side) {
  const { bid, ask } = best(book);
  const p = (bid + ask) / 2;
  let c = candles[candles.length - 1];
  if (!c || c.ticks >= PER_CANDLE) {
    const open = c?.close ?? p;
    c = { id: (c?.id ?? 0) + 1, open, high: open, low: open, close: open, ticks: 0 };
    candles.push(c);
    if (candles.length > KEEP) candles.shift();
  }
  Object.assign(c, { high: Math.max(c.high, p), low: Math.min(c.low, p), close: p, ticks: c.ticks + 1, mine: mine ?? c.mine });
}

/** The simulated book, and what the visitor has traded against it. */
function useBook() {
  const [book] = useState(() => createBook());
  const [candles] = useState(() => {
    const past: Candle[] = [];
    for (let i = 0; i < KEEP * PER_CANDLE - 3; i++) { step(book); trade(past, book); }
    return past;
  });
  const [, setTick] = useState(0);
  const [running, setRunning] = useState(() => typeof matchMedia === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [last, setLast] = useState("Send an order and watch it walk the book.");
  const [hit, setHit] = useState<number[]>([]);
  const [pos, setPos] = useState({ qty: 0, cash: 0 }); // cash in ticks, so P&L = cash + qty * mid
  const timer = useRef<number>();
  const render = (mine?: Side) => {
    trade(candles, book, mine);
    setTick((t) => t + 1);
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => { step(book); render(); }, 900);
    return () => clearInterval(id);
  }, [running, book]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(timer.current), []);

  const order = (side: Side) => {
    if (!withinLimit(pos.qty, side, 500)) {
      setLast(`Blocked by risk check: position limit is ${LIMIT}.`);
      return;
    }
    const levels = side === "buy" ? book.asks : book.bids;
    const before = [...levels];
    const { filled, avg, slippage } = market(book, side, 500);
    const sign = side === "buy" ? 1 : -1;
    setPos({ qty: pos.qty + sign * filled, cash: pos.cash - sign * filled * avg });
    render(side);
    setHit(before.filter(([p, size]) => levels.get(p) !== size).map(([p]) => p));
    setLast(`${side === "buy" ? "Bought" : "Sold"} ${filled} at ${price(avg)}. Slippage ${slippage.toFixed(1)} ticks.`);
    step(book); // replenish, so repeated orders never empty a side
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHit([]), 700);
  };

  const { bid, ask } = best(book);
  const levels = (name: "bid" | "ask") =>
    [...(name === "bid" ? book.bids : book.asks)].sort(([a], [z]) => (name === "bid" ? z - a : a - z)).slice(0, LEVELS); // best price first
  return { levels, candles, hit, order, running, setRunning, last, spread: ask - bid, qty: pos.qty, pnl: (pos.cash + pos.qty * ((bid + ask) / 2)) / 100 };
}

const ticks = (n: number) => `${n} ${n === 1 ? "tick" : "ticks"}`;

function Ticket({ book }: { book: ReturnType<typeof useBook> }) {
  return (
    <div className="ticket">
      <dl className="position">
        <div><dt>Position</dt><dd>{book.qty}</dd></div>
        <div><dt>P&amp;L</dt><dd>{book.pnl.toFixed(2)}</dd></div>
        <div><dt>Limit</dt><dd>±{LIMIT}</dd></div>
      </dl>
      <div className="ladder-controls">
        <button type="button" className="buy" onClick={() => book.order("buy")}>Buy 500</button>
        <button type="button" className="sell" onClick={() => book.order("sell")}>Sell 500</button>
        <button type="button" onClick={() => book.setRunning(!book.running)}>{book.running ? "Pause" : "Play"}</button>
      </div>
      <p aria-live="polite">{book.last}</p>
    </div>
  );
}

/** The price as a candlestick chart. The newest candle is still forming; the visitor's own orders are the small arrows. */
function Candles({ all }: { all: Candle[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [{ w, h }, setSize] = useState({ w: 800, h: 320 });
  const [mouse, setMouse] = useState<{ x: number; y: number }>();
  useEffect(() => {
    const el = box.current!;
    const watch = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const axis = 62, head = 30, slot = w < 500 ? 11 : 15, body = slot - 4;
  const plot = w - axis;
  const shown = all.slice(-Math.floor((plot - slot) / slot));
  const low = Math.min(...shown.map((c) => c.low)), high = Math.max(...shown.map((c) => c.high));
  const span = Math.max(8, high - low);
  const y = (p: number) => head + 14 + ((high - p) / span) * (h - head - 34);
  const x = (i: number) => plot - (shown.length - i) * slot - slot / 2;
  const gap = [1, 2, 5, 10, 20, 50, 100].find((n) => span / n <= 6) ?? 200;
  const rules = Array.from({ length: 12 }, (_, i) => (Math.floor(high / gap) - i) * gap).filter((p) => y(p) < h - 6);
  const way = (c: Candle) => (c.close >= c.open ? "up" : "down");
  const last = shown[shown.length - 1];
  const at = mouse && mouse.x < plot ? Math.max(0, Math.min(shown.length - 1, Math.round((mouse.x - x(0)) / slot))) : undefined;
  const read = shown[at ?? shown.length - 1];
  return (
    <div className="chart" ref={box} aria-hidden="true" onPointerLeave={() => setMouse(undefined)}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMouse({ x: e.clientX - r.left, y: e.clientY - r.top }); }}>
      <svg>
        {rules.map((p) => <g key={p}><line className="rule" x1={0} x2={plot} y1={y(p)} y2={y(p)} />{Math.abs(y(p) - y(last.close)) > 18 && <text x={plot + 10} y={y(p) + 4.5}>{price(p)}</text>}</g>)}
        {shown.map((c, i) => {
          const top = y(Math.max(c.open, c.close));
          return (
            <g key={c.id} className={`stick ${way(c)}`} style={{ transform: `translateX(${x(i)}px)` }}>
              <line x1={0} x2={0} y1={y(c.high)} y2={y(c.low)} />
              <rect x={-body / 2} width={body} y={top} height={Math.max(2, y(Math.min(c.open, c.close)) - top)} stroke="none" />
              {c.mine && <path className="mine" stroke="none" d={c.mine === "buy" ? `M0 ${y(c.low) + 5}l5 9h-10z` : `M0 ${y(c.high) - 5}l5 -9h-10z`} />}
            </g>
          );
        })}
        <line className={`now ${way(last)}`} x1={0} x2={plot} y1={y(last.close)} y2={y(last.close)} />
        <rect className={`tag ${way(last)}`} x={plot + 2} width={axis - 2} y={y(last.close) - 12} height={24} rx={5} />
        <text x={plot + 9} y={y(last.close) + 4.5}>{price(last.close)}</text>
        {mouse && at !== undefined && <><line className="cross" x1={x(at)} x2={x(at)} y1={head} y2={h} /><line className="cross" x1={0} x2={plot} y1={mouse.y} y2={mouse.y} /></>}
      </svg>
      <p>{([["O", read.open], ["H", read.high], ["L", read.low], ["C", read.close]] as const).map(([k, v]) => <span key={k}>{k} <b>{price(v)}</b></span>)}</p>
    </div>
  );
}

/** The book across the full width: buyers left, sellers right, best prices meeting in the middle, order ticket beside them. */
export function OrderBook() {
  const book = useBook();
  const sides = [["bid", book.levels("bid")], ["ask", book.levels("ask")]] as const;
  return (
    <div className="ladder book" data-reveal>
      <div className="book-main">
        <Candles all={book.candles} />
        <div className="book-sides">
          {sides.map(([name, rows]) => (
            <table key={name} className={name}>
              <thead><tr><th scope="col">Price</th><th scope="col">Size</th></tr></thead>
              <tbody>
                {rows.map(([p, size], i) => (
                  <tr key={i} className={book.hit.includes(p) ? `${name} hit` : name}>
                    <th scope="row">{price(p)}</th>
                    <td><i style={{ width: `${Math.min(100, size / 4.8)}%` }} />{size}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
        <p className="book-spread"><span>Spread</span> <b>{ticks(book.spread)}</b></p>
      </div>
      <Ticket book={book} />
    </div>
  );
}

const ASKS: [label: string, side: Side, qty: number][] = [
  ["Buy 500", "buy", 500],
  ["Buy 5,000", "buy", 5000],
];
const STEPS = ["Request", "Tool call", "Guardrail", "Approval", "Result"];

/** A scripted agent run as a track: the order moves along it, the guardrail can stop it, and a person decides. No model is called. */
export function AgentFlow() {
  const [run, setRun] = useState<{ ask: number; at: number; allowed: boolean; decision?: "approved" | "rejected" }>();
  const [position, setPosition] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const start = (ask: number) => setRun({ ask, at: 0, allowed: withinLimit(position, ASKS[ask][1], ASKS[ask][2]) });

  // plays the first request by itself when the section is reached
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      setRun((r) => r ?? { ask: 0, at: 0, allowed: true });
    }, { threshold: 0.35 });
    if (box.current) seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  const end = !run ? 0 : run.decision ? 4 : run.allowed ? 3 : 2;
  useEffect(() => {
    if (!run || run.at >= end) return;
    const id = window.setTimeout(() => setRun({ ...run, at: run.at + 1 }), 750);
    return () => clearTimeout(id);
  }, [run, end]);

  const decide = (decision: "approved" | "rejected") => {
    if (!run) return;
    if (decision === "approved") setPosition(position + ASKS[run.ask][2]);
    setRun({ ...run, decision });
  };
  const chosen = run && ASKS[run.ask];
  const blocked = run && !run.allowed && run.at >= 2;
  const says = !run || !chosen ? [] : [
    chosen[0],
    <code key="c">place_order(side="{chosen[1]}", qty={chosen[2]})</code>,
    run.allowed ? `Passed: within the ${LIMIT} limit.` : `Blocked: it would breach the ${LIMIT} limit. Nothing was sent.`,
    <span key="a" className="flow-ask">
      The agent is waiting for you.
      {!run.decision && <span><button type="button" className="yes" onClick={() => decide("approved")}>Approve</button><button type="button" onClick={() => decide("rejected")}>Reject</button></span>}
    </span>,
    run.decision === "approved" ? "Approved by you. Order sent." : "Rejected by you. Nothing was sent.",
  ];
  return (
    <div className={blocked ? "flow blocked" : "flow"} ref={box} data-reveal style={{ "--at": run ? run.at / 4 : 0 } as React.CSSProperties}>
      <div className="flow-top">
        <p>Ask the agent to trade. Position now {position}.</p>
        <div>{ASKS.map(([label], i) => <button key={label} type="button" aria-pressed={run?.ask === i} onClick={() => start(i)}>{label}</button>)}</div>
      </div>
      <ol aria-live="polite">
        {STEPS.map((name, i) => (
          <li key={name} className={run && i <= run.at ? (i === run.at ? "on now" : "on") : ""}>
            <i aria-hidden="true" />
            <b>{name}</b>
            <div>{run && i <= run.at && says[i]}</div>
          </li>
        ))}
      </ol>
      <p className="flow-note">A scripted demo of the pattern. No model is called.</p>
    </div>
  );
}
