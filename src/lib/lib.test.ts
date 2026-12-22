import { expect, test } from "vitest";
import { best, createBook, market, step, withinLimit } from "./book";
// @ts-expect-error plain node script
import { clean } from "../../scripts/fetch.mjs";

const seeded = (seed = 1) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

test("market order walks the book and reports slippage", () => {
  const book = { bids: new Map([[99, 10]]), asks: new Map([[101, 10], [102, 10]]) };
  expect(market(book, "buy", 15)).toEqual({ filled: 15, avg: (101 * 10 + 102 * 5) / 15, slippage: (101 * 10 + 102 * 5) / 15 - 101 });
  expect([...book.asks]).toEqual([[102, 5]]);
  expect(market(book, "sell", 50).filled).toBe(10);
});

test("book never crosses or empties under load", () => {
  const rand = seeded(7);
  const book = createBook(10_000, rand);
  for (let i = 0; i < 3000; i++) {
    step(book, rand);
    if (i % 50 === 0) market(book, i % 100 ? "buy" : "sell", 2000);
    step(book, rand);
    expect(best(book).bid).toBeLessThan(best(book).ask);
  }
});

test("sanitiser strips scripts, handlers and non-https urls", () => {
  const out = clean('<p onclick="x()">a</p><script>bad()</script><a href="javascript:alert(1)">b</a><img src="https://x.io/i.png" onerror="y()"><svg/onload=z()>');
  expect(out).not.toMatch(/onclick|script|javascript:|onerror|onload|svg/);
  expect(out).toContain('src="https://x.io/i.png"');
});

test("risk limit blocks orders that would breach it, in either direction", () => {
  expect(withinLimit(1000, "buy", 500)).toBe(true);
  expect(withinLimit(1500, "buy", 500)).toBe(false);
  expect(withinLimit(-1500, "sell", 500)).toBe(false);
  expect(withinLimit(1500, "sell", 500)).toBe(true);
});
