// Toy limit order book in integer ticks. A simulation for the price ladder, not market data.
export type Side = "buy" | "sell";
export type Book = { bids: Map<number, number>; asks: Map<number, number> };

const DEPTH = 20;
export const best = (b: Book) => ({ bid: Math.max(...b.bids.keys()), ask: Math.min(...b.asks.keys()) });

export function createBook(mid = 10_000, rand = Math.random): Book {
  const book: Book = { bids: new Map(), asks: new Map() };
  for (let i = 1; i <= DEPTH; i++) {
    book.bids.set(mid - i, Math.round(60 + i * 12 + rand() * 120));
    book.asks.set(mid + i, Math.round(60 + i * 12 + rand() * 120));
  }
  return book;
}

/** Walks the opposite side from the best price. Returns what filled and the average price. */
export function market(book: Book, side: Side, qty: number) {
  const levels = side === "buy" ? book.asks : book.bids;
  const prices = [...levels.keys()].sort((a, z) => (side === "buy" ? a - z : z - a));
  const touch = prices[0];
  let filled = 0;
  let cost = 0;
  for (const price of prices) {
    if (filled === qty) break;
    const take = Math.min(levels.get(price)!, qty - filled);
    filled += take;
    cost += take * price;
    const left = levels.get(price)! - take;
    if (left) levels.set(price, left);
    else levels.delete(price);
  }
  const avg = filled ? cost / filled : 0;
  return { filled, avg, slippage: filled ? Math.abs(avg - touch) : 0 };
}

/** One tick of background flow: liquidity arrives near the touch, the far edge is trimmed. */
export function step(book: Book, rand = Math.random) {
  for (let i = 0; i < 6; i++) {
    const side = rand() < 0.5 ? "bids" : "asks";
    const { bid, ask } = best(book);
    const offset = Math.floor(rand() * rand() * DEPTH);
    // a new order may improve the touch by one tick, but never crosses the spread
    const price = side === "bids" ? Math.min(bid + 1, ask - 1) - offset : Math.max(ask - 1, bid + 1) + offset;
    const size = (book[side].get(price) ?? 0) + Math.round(rand() * 110 - 45);
    if (size > 0) book[side].set(price, Math.min(size, 480));
    else if (book[side].size > 1) book[side].delete(price);
  }
  if (rand() < 0.5) market(book, rand() < 0.5 ? "buy" : "sell", Math.round(rand() * 420) + 40);
  // a wide gap closes from one side or the other, which is what moves the price
  for (let { bid, ask } = best(book); ask - bid > 2; { bid, ask } = best(book)) {
    if (rand() < 0.5) book.bids.set(bid + 1, Math.round(60 + rand() * 200));
    else book.asks.set(ask - 1, Math.round(60 + rand() * 200));
  }
  for (const side of ["bids", "asks"] as const) {
    const sorted = [...book[side].keys()].sort((a, z) => (side === "bids" ? z - a : a - z));
    sorted.slice(DEPTH).forEach((p) => book[side].delete(p));
    let edge = sorted[Math.min(sorted.length, DEPTH) - 1];
    while (book[side].size < DEPTH) {
      edge += side === "bids" ? -1 : 1;
      book[side].set(edge, Math.round(120 + rand() * 180));
    }
  }
}

/** Pre-trade check: may this order be sent without breaching the position limit either way? */
export const LIMIT = 1500;
export const withinLimit = (position: number, side: Side, qty: number) =>
  Math.abs(position + (side === "buy" ? qty : -qty)) <= LIMIT;
