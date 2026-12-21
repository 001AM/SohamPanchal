import { useEffect, useRef, useState } from "react";
import { PHOTOS, thumb } from "../data/photos";

const PLACES = [
  ["Mama Kane, Dadar", "Misal pav. I'm here at least once a month, usually around a visit to Shri Siddhivinayak Temple."],
  ["Colaba", "Old buildings, cafés and sea air, with tourists and locals squeezed into the same few streets."],
  ["Carter Road, Bandra", "Where I'd send you for a sunset and a long conversation."],
  ["Sassoon Docks", "A working fishing dock. Loud, raw and wide awake."],
  ["Anywhere, in the rain", "Stalled traffic, wet platforms, reflections everywhere. The city photographs best when it's soaked."],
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
        <img src="/images/trip_012.jpg" alt="Dhauladhar peaks at dusk" />
        <div className="wrap">
          <h1>Where I go when the laptop closes.</h1>
          <p className="lede">Two treks, five corners of Mumbai, and the photographs I took on the way.</p>
        </div>
      </header>

      <div className="wrap">
        <section className="trek">
          <img src={thumb("trip_013.jpg")} alt="Mountains above Naddi" loading="lazy" />
          <div>
            <h2>Triund</h2>
            <p>A steady climb above Dharamshala. The path runs through forest, then opens out and the Dhauladhar range takes up the whole horizon.</p>
          </div>
        </section>
        <section className="trek flip">
          <img src={thumb("mumbai_169.jpg")} alt="A waterfall in the green Sahyadri hills" loading="lazy" />
          <div>
            <h2>Bhandardara</h2>
            <p>Waterfalls, monsoon-green hills and quiet roads through the Western Ghats. There's no single summit to tick off, so you stop wherever looks good.</p>
          </div>
        </section>

        <section className="split">
          <h2>Mumbai, if you visit</h2>
          <dl>{PLACES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </section>

        <h2 id="photographs">Photographs</h2>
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
