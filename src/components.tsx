// The one interactive piece: a price ladder over the toy book in lib/book. Plain DOM, readable at any width.
import { useEffect, useRef, useState } from "react";
import { best, createBook, LIMIT, market, step, withinLimit, type Side } from "./lib/book";

const LEVELS = 7;
const price = (ticks: number) => (ticks / 100).toFixed(2);

export function Ladder() {
  const [book] = useState(() => createBook());
  const [, setTick] = useState(0);
  const [running, setRunning] = useState(() => typeof matchMedia === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [last, setLast] = useState("Send an order and watch it walk the book.");
  const [hit, setHit] = useState<number[]>([]);
  const [pos, setPos] = useState({ qty: 0, cash: 0 }); // cash in ticks, so P&L = cash + qty * mid
  const timer = useRef<number>();
  const render = () => setTick((t) => t + 1);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => { step(book); render(); }, 900);
    return () => clearInterval(id);
  }, [running, book]);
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
    setHit(before.filter(([p, size]) => levels.get(p) !== size).map(([p]) => p));
    setLast(`${side === "buy" ? "Bought" : "Sold"} ${filled} at ${price(avg)}. Slippage ${slippage.toFixed(1)} ticks.`);
    step(book); // replenish, so repeated orders never empty a side
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHit([]), 700);
  };

  const { bid, ask } = best(book);
  const pnl = (pos.cash + pos.qty * ((bid + ask) / 2)) / 100;
  const side = (levels: Map<number, number>, name: "bid" | "ask") =>
    [...levels]
      .sort(([a], [z]) => (name === "bid" ? z - a : a - z))
      .slice(0, LEVELS)
      .sort(([a], [z]) => z - a) // highest price on top, both sides
      .map(([p, size]) => (
        <tr key={p} className={hit.includes(p) ? `${name} hit` : name}>
          <th scope="row">{price(p)}</th>
          <td><i style={{ width: `${Math.min(100, size / 4.8)}%` }} />{size}</td>
        </tr>
      ));

  return (
    <div className="ladder">
      <table>
        <caption>Simulated order book, matched in your browser</caption>
        <thead><tr><th scope="col">Price</th><th scope="col">Size</th></tr></thead>
        <tbody>{side(book.asks, "ask")}</tbody>
        <tbody><tr className="spread"><th scope="row">Spread</th><td>{ask - bid} {ask - bid === 1 ? "tick" : "ticks"}</td></tr></tbody>
        <tbody>{side(book.bids, "bid")}</tbody>
      </table>
      <dl className="position">
        <div><dt>Position</dt><dd>{pos.qty}</dd></div>
        <div><dt>P&amp;L</dt><dd>{pnl.toFixed(2)}</dd></div>
        <div><dt>Limit</dt><dd>±{LIMIT}</dd></div>
      </dl>
      <div className="ladder-controls">
        <button type="button" className="buy" onClick={() => order("buy")}>Buy 500</button>
        <button type="button" className="sell" onClick={() => order("sell")}>Sell 500</button>
        <button type="button" onClick={() => setRunning(!running)}>{running ? "Pause" : "Play"}</button>
      </div>
      <p aria-live="polite">{last}</p>
    </div>
  );
}

const ASKS: [label: string, side: Side, qty: number][] = [
  ["Buy 500", "buy", 500],
  ["Buy 5,000", "buy", 5000],
];

/** A scripted agent run: tool call, guardrail, then a person decides. No model is called. */
export function AgentDemo() {
  const [run, setRun] = useState<{ ask: number; decision?: "approved" | "rejected" }>();
  const [position, setPosition] = useState(0);
  const chosen = run && ASKS[run.ask];
  const allowed = chosen && withinLimit(position, chosen[1], chosen[2]);

  const decide = (decision: "approved" | "rejected") => {
    if (!run || !chosen) return;
    if (decision === "approved") setPosition(position + chosen[2]);
    setRun({ ...run, decision });
  };

  return (
    <div className="agent">
      <p className="meta">Ask the agent to trade. Position now {position}.</p>
      <div className="agent-asks">
        {ASKS.map(([label], i) => <button key={label} type="button" onClick={() => setRun({ ask: i })}>{label}</button>)}
      </div>
      <ol aria-live="polite">
        {chosen && (
          <>
            <li><b>Request</b> {chosen[0]}</li>
            <li><b>Tool call</b> <code>place_order(side="{chosen[1]}", qty={chosen[2]})</code></li>
            <li className={allowed || run.decision ? "ok" : "no"}>
              <b>Guardrail</b> {allowed || run.decision ? `Passed: within the ${LIMIT} limit.` : `Blocked: it would breach the ${LIMIT} limit. Nothing was sent.`}
            </li>
            {allowed && !run.decision && (
              <li>
                <b>Approval</b> The agent is waiting for you.
                <span className="agent-asks">
                  <button type="button" onClick={() => decide("approved")}>Approve</button>
                  <button type="button" onClick={() => decide("rejected")}>Reject</button>
                </span>
              </li>
            )}
            {run.decision && <li><b>Result</b> {run.decision === "approved" ? "Approved by you. Order sent." : "Rejected by you. Nothing was sent."}</li>}
          </>
        )}
      </ol>
      <p className="meta">A scripted demo of the pattern. No model is called.</p>
    </div>
  );
}
