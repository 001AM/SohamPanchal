import { useEffect, useRef, useState } from "react";
import { PHOTOS, thumb } from "../data/photos";

const PLACES = [
  ["Mama Kane, Dadar", "My go-to place for misal pav. You can find me here at least once a month when I visit Shri Siddhi Vinayak Temple."],
  ["Colaba", "Old facades, cafés, sea air, visitors, and residents sharing the same few streets."],
  ["Carter Road, Bandra", "A long coastal pause for sunsets, conversations, and watching the city exhale."],
  ["Sassoon Docks", "A working waterfront where the city feels raw, immediate, and completely awake."],
  ["Anywhere, in the rain", "Reflections, stalled traffic, wet platforms, sudden green, and a different quality of light."],
];

export default function Outside() {
  const [open, setOpen] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const step = (d: number) => setOpen((i) => (i + d + PHOTOS.length) % PHOTOS.length);
  const [file, alt] = PHOTOS[open];
  useEffect(() => { document.title = "Outside | Soham Panchal"; }, []);

  return (
    <div className="page outside">
      <header className="vista">
        <img src="/images/trip_061.jpg" alt="Snow peak from the Triund plateau" />
        <div className="wrap">
          <h1>The world makes more sense on foot.</h1>
          <p className="lede">Mountain trails, city walks, food, and the places that interrupt routine.</p>
        </div>
      </header>

      <div className="wrap">
        <section className="trek">
          <img src={thumb("trip_012.jpg")} alt="The Dhauladhar mountains near the Triund trail" loading="lazy" />
          <div>
            <h2>Triund</h2>
            <p>A steady climb above Dharamshala that opens into a wide view of the Dhauladhar range. The trail stays with me for the shift in scale, from forest paths to mountains filling the horizon.</p>
          </div>
        </section>
        <section className="trek flip">
          <img src={thumb("mumbai_169.jpg")} alt="A waterfall in the green Sahyadri hills" loading="lazy" />
          <div>
            <h2>Bhandardara</h2>
            <p>Water, monsoon-green hills, waterfalls, and quiet roads through the Western Ghats. Less about reaching one summit and more about letting the whole region set the pace.</p>
          </div>
        </section>

        <section className="split">
          <h2>A Mumbai notebook</h2>
          <dl>{PLACES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </section>

        <h2 id="photographs">Proof that I was paying attention</h2>
        <div className="gallery">
          {PHOTOS.map(([f, a], i) => (
            <button key={f} type="button" onClick={() => { setOpen(i); dialog.current?.showModal(); }}>
              <img src={thumb(f)} alt={a} loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </div>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photograph"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
      >
        <figure>
          <img src={`/images/${file}`} alt={alt} loading="lazy" />
          <figcaption aria-live="polite">{alt} ({open + 1} of {PHOTOS.length})</figcaption>
        </figure>
        <div className="actions">
          <button type="button" className="btn quiet" onClick={() => step(-1)}>Previous</button>
          <button type="button" className="btn quiet" onClick={() => step(1)}>Next</button>
          <button type="button" className="btn quiet" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </div>
  );
}
