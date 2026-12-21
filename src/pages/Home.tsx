import { lazy, Suspense, useEffect } from "react";
import { Link } from "react-router-dom";
import { formatDate, posts, stats } from "../lib/content";

const OrderBook = lazy(() => import("../three/OrderBook"));

export default function Home() {
  useEffect(() => { document.title = "Soham Panchal | LLM systems, markets and C++"; }, []);
  const lc = stats.leetcode;

  return (
    <div className="page">
      <div className="wrap">
        <h1 className="headline">LLM systems, markets and C++.</h1>
        <p className="lede">I'm an engineer from Mumbai, with a BE in Computer Engineering from the University of Mumbai (2025). I build software around LLMs and markets.</p>
      </div>

      <Suspense fallback={<div className="book"><div className="book-canvas" /></div>}>
        <OrderBook />
      </Suspense>

      <div className="wrap">
        <h2>Where I actually stand</h2>
        <div className="stand">
          <section>
            <h3 className="have">What I can show</h3>
            <ul>
              {lc && <li><b className="num">{lc.all}</b> LeetCode problems solved: <span className="num">{lc.easy}</span> easy, <span className="num">{lc.medium}</span> medium, <span className="num">{lc.hard}</span> hard.</li>}
              <li>A C++ matching engine simulator in <Link to="/work">quant-execution-lab</Link>. Its recorded Apple M4 baseline is about <span className="num">1.07M</span> operations per second on a mixed workload.</li>
              <li><span className="num">7th</span> place nationally in Smart India Hackathon 2024.</li>
              {stats.chess && <li>A Chess.com rapid rating of <span className="num">{stats.chess.rapid}</span>.</li>}
            </ul>
          </section>
          <section>
            <h3 className="lack">What I can't, yet</h3>
            <ul>
              {lc && <li><span className="num">{lc.hard}</span> hard problems is not a competitive programming record. My Codeforces handle, 001AM, has no rated contests.</li>}
              <li>I have not worked on a production HFT system. The engine is a simulator, and that throughput figure is local evidence, not exchange latency.</li>
              <li>My Python backtester and C++ engine don't talk to each other yet.</li>
              <li>Most of my published articles are Django and Python how-tos from 2024 to 2025. The LLM and quant writing is still ahead.</li>
            </ul>
          </section>
        </div>

        <h2>Latest writing</h2>
        <ul className="list">
          {posts.slice(0, 4).map((p) => (
            <li key={p.slug}>
              <time dateTime={p.date}>{formatDate(p.date)}</time>
              <Link to={`/writing/${p.slug}`}>{p.title}</Link>
            </li>
          ))}
        </ul>
        <p><Link to="/writing">All writing</Link></p>
      </div>
    </div>
  );
}
