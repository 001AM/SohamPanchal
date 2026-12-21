import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { stats } from "../lib/content";

const ChessPiece = lazy(() => import("../three/ChessPiece"));

const PHOTOS = [
  ["trip_012.jpg", "Dhauladhar peaks at dusk"],
  ["trip_013.jpg", "Mountains above Naddi"],
  ["trip_011.jpg", "Village beneath mountains and clouds"],
  ["trip_015.jpg", "Sunset over the hills"],
  ["trip_010.jpg", "Bare trees and a hillside cabin"],
  ["trip_060.jpg", "City lights seen from the mountain at night"],
  ["trip_066.jpg", "Dharamshala cricket stadium"],
  ["trip_101.jpg", "Snowy mountain stream"],
  ["trip_061.jpg", "Snow peak from the plateau"],
  ["trip_150.jpg", "Forested hills from the rooftop"],
  ["trip_151.jpg", "Morning sun over the valley"],
  ["trip_099.jpg", "Misty mountain plateau"],
  ["trip_003.jpg", "A pause beside the rail tracks"],
  ["mumbai_052.jpg", "Hazy Mumbai skyline across the sea"],
  ["mumbai_121.jpg", "Sunrise over Mumbai"],
  ["mumbai_132.jpg", "Sunset over the water and city"],
  ["mumbai_184.jpg", "Skyline from the Sea Link"],
  ["mumbai_174.jpg", "A rainy Mumbai road"],
  ["mumbai_100.jpg", "Dusk street beneath a lamp"],
  ["mumbai_195.jpg", "Palms and flyover at dusk"],
  ["mumbai_205.jpg", "Golden building at night"],
  ["mumbai_251.jpg", "Blue night buildings"],
  ["mumbai_214.jpg", "Streetlamp after dark"],
  ["mumbai_028.jpg", "Lit temple entrance at night"],
  ["mumbai_257.jpg", "Rainy station platform"],
  ["mumbai_169.jpg", "Waterfall in the green hills"],
  ["mumbai_278.jpg", "Pink clouds over the hills"],
  ["mumbai_021.jpg", "View from a plateau cliff"],
  ["mumbai_046.jpg", "Ganpati pandal"],
  ["mumbai_183.jpg", "Sea Link bridge and skyline"],
  ["mumbai_165.jpg", "Green meadow beneath clouds"],
  ["IMG_20260925_174754574.jpg", "A procession moving through the crowd"],
  ["IMG_20260927_190251042.jpg", "A reflection inside the metro"],
  ["IMG_20250615_102804104.jpg", "Mountain trail at sunrise"],
  ["IMG_20250615_103053915.jpg", "A Mumbai street corner"],
  ["IMG_20250615_105538363_HDR.jpg", "Trek campsite"],
  ["IMG-20220718-WA0020.jpg", "City skyline"],
  ["IMG-20230218-WA0035.jpg", "Looking out from the summit"],
  ["IMG-20230218-WA0056.jpg", "Street vendor at work"],
  ["soham.jpeg", "Portrait of Soham"],
];

export default function OffDuty() {
  const [open, setOpen] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const step = (d: number) => setOpen((i) => (i + d + PHOTOS.length) % PHOTOS.length);
  const [file, alt] = PHOTOS[open];
  useEffect(() => { document.title = "Off duty | Soham Panchal"; }, []);

  return (
    <div className="wrap page">
      <h1>Off duty</h1>

      <div className="off">
        <div>
          <h2>Chess</h2>
          <p>{stats.chess && <>My rapid rating on Chess.com is <span className="num">{stats.chess.rapid}</span>. </>}<a href="https://www.chess.com/member/soham0410" target="_blank" rel="noopener noreferrer">Play me there</a>.</p>
          <h2>Formula 1</h2>
          <p>I have loved cars for as long as I can remember. Formula 1 gives that a world of engineering, competition and history, and Ferrari is the part I return to most.</p>
          <h2>A sports memory</h2>
          <blockquote>I was eating sev puri when Sachin got out. I was so stunned that I dropped it.</blockquote>
          <p className="meta">Mumbai, 2011 Cricket World Cup final</p>
          <h2>Treks and food</h2>
          <p>Bhandardara in the Sahyadris, for waterfalls and monsoon-green hills. Triund above Dharamshala, for the wide view of the Dhauladhar range.</p>
          <p>For misal pav I go to Mama Kane in Dadar, at least once a month when I visit Shri Siddhi Vinayak Temple.</p>
        </div>
        <Suspense fallback={<div className="piece" />}>
          <ChessPiece />
        </Suspense>
      </div>

      <h2>Photographs</h2>
      <div className="gallery">
        {PHOTOS.map(([f, a], i) => (
          <button key={f} type="button" onClick={() => { setOpen(i); dialog.current?.showModal(); }}>
            <img src={`/images/${f}`} alt={a} loading="lazy" decoding="async" />
          </button>
        ))}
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
          <figcaption aria-live="polite">{alt} <span className="num">{open + 1}/{PHOTOS.length}</span></figcaption>
        </figure>
        <div>
          <button type="button" onClick={() => step(-1)}>Previous</button>
          <button type="button" onClick={() => step(1)}>Next</button>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </div>
  );
}
