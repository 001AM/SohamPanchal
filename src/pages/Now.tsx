import { useEffect } from "react";
import { Link } from "react-router-dom";

const THREADS: [string, string, string, string][] = [
  ["Building", "The LLM monitor, which still needs finishing, and the trading simulator.", "/work", "See both"],
  ["Writing", "Short pieces on what broke, what I tried and what worked.", "/writing", "Read them"],
  ["Practising", "LeetCode, C++ on Codeforces, and rapid chess.", "/about", "How badly it's going"],
  ["Getting out", "More treks, more walks around Mumbai, more photographs.", "/outside", "See some"],
  ["Asking around", "I want to start watching football and need a reason to pick a side.", "/#contact", "Convince me"],
];
const LOOPS = [
  "Write honestly about what running software in production teaches you.",
  "Keep this site current without turning it into a scoreboard.",
  "Sort my trek and street photos into something worth looking through.",
];

export default function Now() {
  useEffect(() => { document.title = "Now | Soham Panchal"; }, []);
  return (
    <div className="wrap page">
      <h1>What I'm doing now.</h1>
      <p className="lede">Mumbai, December 2026. I update this when it stops being true.</p>
      <dl className="threads">
        {THREADS.map(([t, d, to, label]) => <div key={t}><dt>{t}</dt><dd>{d} <Link to={to}>{label}</Link></dd></div>)}
      </dl>
      <section className="split">
        <h2>Still on the list</h2>
        <ul className="loops">{LOOPS.map((l) => <li key={l}>{l}</li>)}</ul>
      </section>
    </div>
  );
}
