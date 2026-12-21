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
            A life built around{" "}
            <span className="swash">curiosity.
              <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M3 13C60 4 128 3 178 8s84 7 119-3" pathLength="1" /></svg>
            </span>
          </h1>
          <p className="lede">I'm Soham, an engineer from Mumbai. I build AI and trading systems, write down what they teach me, and leave the screen for mountains, city streets and chess.</p>
          <div className="actions">
            <Link className="btn" to="/about">Meet the whole person</Link>
            <Link className="btn quiet" to="/writing">Read my writing</Link>
          </div>
          <p className="hint">Scroll. The {COUNT.toLocaleString("en")} points in this black hole become everything else on this page. Click near it to disturb it.</p>
        </div>
      </section>

      <section data-shape className="scene">
        <div>
          <h2>I make AI features measurable.</h2>
          <p>A misplaced retry loop or a wordy system prompt can burn a month's budget overnight. So I build the layer that watches: prompts, tokens, latency, cost and failures, across every model provider.</p>
          <p>The question I keep returning to is how you operate something unpredictable with confidence.</p>
          <p className="more"><Link to="/work">See the work</Link><Link to="/writing/multi-provider-llm-routing">Read how I route between models</Link></p>
        </div>
      </section>

      <section data-shape className="scene">
        <div>
          <h2>I take markets apart to see how they work.</h2>
          <p>This is an order book: buyers on one side, sellers on the other, and every trade happens in the gap. I wrote a matching engine for one in C++, with a Python backtester that refuses to let a strategy see the future.</p>
          <p>Blunt version: it is a simulator on my laptop, not a trading desk. That is what makes it a good place to learn.</p>
          <p className="more"><Link to="/work#order-book">Trade against the book</Link><Link to="/writing/backtesting-avoiding-look-ahead-bias">Read about look-ahead bias</Link></p>
        </div>
      </section>

      <section data-shape className="scene">
        <div>
          <h2>I write to find out what I think.</h2>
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
          <h2>The world makes more sense on foot.</h2>
          <p>Triund is a steady climb above Dharamshala that opens into the whole Dhauladhar range. The trail stays with me for the shift in scale, from forest paths to mountains filling the horizon.</p>
          <p>Bhandardara is the opposite: water, monsoon-green hills and quiet roads. Less about reaching a summit, more about letting the place set the pace.</p>
          <p className="more"><Link to="/outside">Open the field notes</Link></p>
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
          <h2>I lose at chess, usefully.</h2>
          <p>{stats.chess && <>My rapid rating is {stats.chess.rapid}, so this is not a boast. </>}Chess is practice in calculation, patience, and living with imperfect decisions.</p>
          <p>Formula 1 is the other obsession. Ferrari's legacy is the part I return to most. Football is still an open door: I have not found the club, player or story that gives me a reason to care.</p>
          <p className="more"><a href="https://www.chess.com/member/soham0410" target="_blank" rel="noopener noreferrer">Play me on Chess.com</a><Link to="/about">Read the sev puri story</Link></p>
        </div>
      </section>

      <section data-shape className="scene" id="contact">
        <div>
          <h2>Good work often starts with a good question.</h2>
          <p>Bring me an engineering problem with real depth, an argument about markets or Formula 1, or the best place to eat near your next trek.</p>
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
