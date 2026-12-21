import { useEffect } from "react";
import { Link } from "react-router-dom";

const THREADS: [string, string, string, string][] = [
  ["Building", "AI infrastructure, financial systems and developer tools, and a website that feels like a living body of work instead of a static résumé.", "/work", "See the work"],
  ["Writing", "Turning implementation lessons and wider curiosities into notes that are useful to other people.", "/writing", "Read the notes"],
  ["Practising", "Algorithms and data structures on LeetCode, C++ on Codeforces, and rapid games on Chess.com. Two very different kinds of puzzle.", "/about", "How that is going, bluntly"],
  ["Exploring", "More time away from the screen, paying attention to place, light, food and movement.", "/outside", "Open the field notes"],
  ["Leaving open", "I would like to watch football, but have not found the story that makes it personal yet.", "/#contact", "Give me a reason"],
];
const LOOPS = [
  "Connect my public work without turning the site into a scoreboard.",
  "Write more clearly about what production engineering actually teaches.",
  "Build a stronger visual archive from treks and city walks.",
  "Keep following questions that do not fit inside a single discipline.",
];

export default function Now() {
  useEffect(() => { document.title = "Now | Soham Panchal"; }, []);
  return (
    <div className="wrap page">
      <h1>What has my attention.</h1>
      <p className="lede">A snapshot from Mumbai, December 2026. It changes as the questions change.</p>
      <dl className="threads">
        {THREADS.map(([t, d, to, label]) => <div key={t}><dt>{t}</dt><dd>{d} <Link to={to}>{label}</Link></dd></div>)}
      </dl>
      <section className="split">
        <h2>Still unsolved</h2>
        <ul className="loops">{LOOPS.map((l) => <li key={l}>{l}</li>)}</ul>
      </section>
      <p className="closing">The point is not to do everything. It is to stay awake to more of the world.</p>
    </div>
  );
}
