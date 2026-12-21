import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDate, posts, stats } from "../lib/content";
import { COUNT } from "../lib/shapes";
import { PHOTOS, thumb } from "../data/photos";

const Morph = lazy(() => import("../three/Morph"));
const EMAIL = "sohampanchal1469@gmail.com";

const row = (files: string[]) => files.map((f) => PHOTOS.find(([file]) => file === f)!);
const ROWS = [
  row(["trip_012.jpg", "mumbai_257.jpg", "trip_101.jpg", "mumbai_183.jpg", "trip_066.jpg", "mumbai_174.jpg", "trip_061.jpg", "mumbai_100.jpg"]),
  row(["mumbai_132.jpg", "trip_013.jpg", "IMG_20260927_190251042.jpg", "mumbai_169.jpg", "mumbai_046.jpg", "trip_060.jpg", "mumbai_195.jpg", "trip_011.jpg"]),
];

function CopyEmail() {
  const [label, setLabel] = useState("Copy address");
  const copy = () => navigator.clipboard.writeText(EMAIL).then(() => setLabel("Copied"), () => setLabel("Could not copy"));
  return <button type="button" className="btn quiet" onClick={copy} aria-live="polite">{label}</button>;
}

export default function Home() {
  useEffect(() => { document.title = "Soham Panchal | Engineer, writer, explorer from Mumbai"; }, []);

  return (
    <div className="story">
      <Suspense fallback={null}><Morph /></Suspense>

      <section data-shape className="scene hero">
        <div>
          <h1>
            I build things to find out{" "}
            <span className="swash">how they work.
              <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M3 13C60 4 128 3 178 8s84 7 119-3" pathLength="1" /></svg>
            </span>
          </h1>
          <p className="lede">I'm Soham, an engineer from Mumbai. Mostly that means AI tools and trading systems. Away from the laptop it means treks, photographs and losing at chess.</p>
          <div className="actions">
            <Link className="btn" to="/about">More about me</Link>
            <Link className="btn quiet" to="/writing">Read my articles</Link>
          </div>
          <p className="hint">Keep scrolling. These {COUNT.toLocaleString("en")} points rearrange into everything below. Click to scatter them.</p>
        </div>
      </section>

      <section data-shape className="scene">
        <div>
          <h2>An AI bill should never be a surprise.</h2>
          <p>One bad retry loop can burn a month's budget overnight. I'm building a monitor for that: what each call cost, how long it took and why it failed, whichever model it went to.</p>
          <p>It isn't finished. The code is public anyway.</p>
          <p className="more"><Link to="/work">See the project</Link><Link to="/writing/multi-provider-llm-routing">How I pick between models</Link></p>
        </div>
      </section>

      <section data-shape className="scene">
        <div>
          <h2>I wrote a tiny exchange to understand real ones.</h2>
          <p>This shape is an order book: buyers on the left, sellers on the right, trades where they meet. Mine is a matching engine in C++, with a Python backtester that can't peek at tomorrow's prices.</p>
          <p>It runs on my laptop against simulated orders. It has never touched real money.</p>
          <p className="more"><Link to="/work#order-book">Place an order</Link><Link to="/writing/backtesting-avoiding-look-ahead-bias">How backtests fool you</Link></p>
        </div>
      </section>

      <section data-shape className="scene">
        <div>
          <h2>If I can't explain it, I don't understand it yet.</h2>
          <ul className="list">
            {posts.slice(0, 5).map((p) => (
              <li key={p.slug}><Link to={`/writing/${p.slug}`}>{p.title}</Link><time dateTime={p.date}>{formatDate(p.date)}</time></li>
            ))}
          </ul>
          <p className="more"><Link to="/writing">All {posts.length} pieces</Link></p>
        </div>
      </section>

      <section data-shape className="scene">
        <div>
          <h2>Two places I keep going back to in my head.</h2>
          <p>Triund is a steady climb above Dharamshala. You walk through forest, and then the Dhauladhar range fills the whole horizon.</p>
          <p>Bhandardara is slower. Waterfalls, quiet roads, hills that turn green in the monsoon, and no summit you have to reach.</p>
          <p className="more"><Link to="/outside">Places and photographs</Link></p>
        </div>
      </section>

      <div className="reel" role="region" aria-label="Photographs from the mountains and Mumbai">
        {ROWS.map((photos, r) => (
          <div className="reel-row" key={r}>
            {[...photos, ...photos].map(([file, alt], i) => (
              <Link to="/outside#photographs" key={i} tabIndex={-1} aria-hidden={i >= photos.length || undefined}>
                <img src={thumb(file)} alt={i < photos.length ? alt : ""} loading="lazy" decoding="async" />
              </Link>
            ))}
          </div>
        ))}
      </div>

      <section data-shape className="scene">
        <div>
          <h2>{stats.chess ? `My chess rating is ${stats.chess.rapid}.` : "I am not good at chess."}</h2>
          <p>That is not a boast. I play because it makes me slow down, calculate, and live with the move I made.</p>
          <p>Formula 1 is the sport I actually follow, and Ferrari's history is the part I like most. I'd like to care about football too. So far nobody has given me a good reason.</p>
          <p className="more"><a href="https://www.chess.com/member/soham0410" target="_blank" rel="noopener noreferrer">Beat me on Chess.com</a><Link to="/about">The sev puri story</Link></p>
        </div>
      </section>

      <section data-shape className="scene" id="contact">
        <div>
          <h2>Got a hard problem? Email me.</h2>
          <p>I also accept arguments about markets or Formula 1, and tips on where to eat near a trek.</p>
          <p className="email"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
          <div className="actions">
            <CopyEmail />
            <a className="btn quiet" href="https://x.com/Soham0001AM" target="_blank" rel="noopener noreferrer">@Soham0001AM on X</a>
          </div>
        </div>
      </section>
    </div>
  );
}
