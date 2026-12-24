import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { PHOTOS, thumb } from "../data/photos";
import { PageHead, Words } from "../ui";

const PLACES = [
  ["Mama Kane, Dadar", "Misal pav. I'm here at least once a month, usually around a visit to Shri Siddhivinayak Temple."],
  ["Colaba", "Old buildings, cafés and sea air, with tourists and locals squeezed into the same few streets."],
  ["Carter Road, Bandra", "Where I'd send you for a sunset and a long conversation."],
  ["Sassoon Docks", "A working fishing dock. Loud, raw and wide awake."],
  ["Anywhere, in the rain", "Stalled traffic, wet platforms, reflections everywhere. The city photographs best when it's soaked."],
];

const TREKS = [
  ["trip_013.jpg", "Mountains above Naddi", "Triund", "A steady climb above Dharamshala. The path runs through forest, then opens out and the Dhauladhar range takes up the whole horizon."],
  ["mumbai_169.jpg", "A waterfall in the green Sahyadri hills", "Bhandardara", "Waterfalls, monsoon-green hills and quiet roads through the Western Ghats. There's no single summit to tick off, so you stop wherever looks good."],
];

// two rows of prints that go round in opposite directions
const ROWS = [PHOTOS.filter((_, i) => i % 2 === 0), PHOTOS.filter((_, i) => i % 2)];

export default function Outside() {
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(0);
  const swipe = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const step = (d: number) => setOpen((i) => (i + d + PHOTOS.length) % PHOTOS.length);
  const [file, alt] = PHOTOS[open];
  const print = ([f, a]: [string, string], copy = false) => (
    <button key={f} type="button" tabIndex={copy ? -1 : undefined} onClick={() => { setOpen(PHOTOS.findIndex(([x]) => x === f)); dialog.current?.showModal(); }}>
      <img src={thumb(f)} alt={copy ? "" : a} loading="lazy" decoding="async" />
    </button>
  );
  useEffect(() => { document.title = "Outside | Soham Panchal"; }, []);

  return (
    <>
      <PageHead
        label="Outside"
        title="Where I go when the laptop closes."
        lede="Two treks, five corners of Mumbai, and the photographs I took on the way."
        photos={["trip_099.jpg", "trip_012.jpg", "mumbai_169.jpg", "trip_013.jpg", "IMG-20230218-WA0035.jpg"]}
      >
        <Link className="btn" to="#photographs">Photographs</Link>
      </PageHead>

      <section className="band">
        <div className="wrap">
          <div className="pile" data-pile>
            {TREKS.map(([file, alt, name, text], i) => (
              <article key={name} style={{ "--i": i } as React.CSSProperties}>
                <div className="pile-text">
                  <h2 className="statement">{name}</h2>
                  <p className="pile-sum">{text}</p>
                </div>
                <img src={`/images/${file}`} alt={alt} loading="lazy" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band tint">
        <div className="wrap">
          <h2 className="statement centre"><Words>Mumbai, if you visit</Words></h2>
          <ol className="jobs places" data-draw>
            {PLACES.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="band roll-band" id="photographs">
        <div className="wrap"><h2 className="statement centre" data-reveal>Photographs</h2></div>
        {all ? <div className="wrap"><div className="wall">{PHOTOS.map((p) => print(p))}</div></div> : (
          <>
            {ROWS.map((row, r) => (
              <div className={r ? "roll prints reverse" : "roll prints"} key={r}><div>
                {[0, 1].map((n) => <ul key={n} aria-hidden={n === 1}>{row.map((p) => <li key={p[0]}>{print(p, n === 1)}</li>)}</ul>)}
              </div></div>
            ))}
            <p className="wrap centre-go"><button type="button" className="btn" onClick={() => setAll(true)}>All {PHOTOS.length} photographs</button></p>
          </>
        )}
      </section>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photograph"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
      >
        <figure
          onPointerDown={(e) => { swipe.current = e.clientX; }}
          onPointerUp={(e) => { const d = e.clientX - swipe.current; if (Math.abs(d) > 40) step(d < 0 ? 1 : -1); }}
        >
          <img draggable={false} src={`/images/${file}`} alt={alt} loading="lazy" />
          <figcaption aria-live="polite">{alt} ({open + 1} of {PHOTOS.length})</figcaption>
        </figure>
        <div className="actions">
          <button type="button" className="btn quiet" onClick={() => step(-1)}>Previous</button>
          <button type="button" className="btn quiet" onClick={() => step(1)}>Next</button>
          <button type="button" className="btn quiet" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}
