import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import PageLayout from "@/components/layout/PageLayout";
import PageIntro from "@/components/shared/PageIntro";
import PageCta from "@/components/shared/PageCta";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type PhotoCategory = "Mountains" | "Mumbai" | "People";

const basePhotos = [
  ["/images/trip_012.jpg", "Dhauladhar peaks at dusk"],
  ["/images/trip_013.jpg", "Mountains above Naddi"],
  ["/images/trip_011.jpg", "Village beneath mountains and clouds"],
  ["/images/trip_015.jpg", "Sunset over the hills"],
  ["/images/trip_010.jpg", "Bare trees and a hillside cabin"],
  ["/images/trip_060.jpg", "City lights seen from the mountain at night"],
  ["/images/trip_066.jpg", "Dharamshala cricket stadium"],
  ["/images/trip_101.jpg", "Snowy mountain stream"],
  ["/images/trip_061.jpg", "Snow peak from the plateau"],
  ["/images/trip_150.jpg", "Forested hills from the rooftop"],
  ["/images/trip_151.jpg", "Morning sun over the valley"],
  ["/images/trip_099.jpg", "Misty mountain plateau"],
  ["/images/trip_003.jpg", "A pause beside the rail tracks"],
  ["/images/mumbai_052.jpg", "Hazy Mumbai skyline across the sea"],
  ["/images/mumbai_121.jpg", "Sunrise over Mumbai"],
  ["/images/mumbai_132.jpg", "Sunset over the water and city"],
  ["/images/mumbai_184.jpg", "Skyline from the Sea Link"],
  ["/images/mumbai_174.jpg", "A rainy Mumbai road"],
  ["/images/mumbai_100.jpg", "Dusk street beneath a lamp"],
  ["/images/mumbai_195.jpg", "Palms and flyover at dusk"],
  ["/images/mumbai_205.jpg", "Golden building at night"],
  ["/images/mumbai_251.jpg", "Blue night buildings"],
  ["/images/mumbai_214.jpg", "Streetlamp after dark"],
  ["/images/mumbai_028.jpg", "Lit temple entrance at night"],
  ["/images/mumbai_257.jpg", "Rainy station platform"],
  ["/images/mumbai_169.jpg", "Waterfall in the green hills"],
  ["/images/mumbai_278.jpg", "Pink clouds over the hills"],
  ["/images/mumbai_021.jpg", "View from a plateau cliff"],
  ["/images/mumbai_046.jpg", "Ganpati pandal"],
  ["/images/mumbai_183.jpg", "Sea Link bridge and skyline"],
  ["/images/mumbai_165.jpg", "Green meadow beneath clouds"],
  ["/images/IMG_20260925_174754574.jpg", "A procession moving through the crowd"],
  ["/images/IMG_20260927_190251042.jpg", "A reflection inside the metro"],
  ["/images/IMG_20250615_102804104.jpg", "Mountain trail at sunrise"],
  ["/images/IMG_20250615_103053915.jpg", "A Mumbai street corner"],
  ["/images/IMG_20250615_105538363_HDR.jpg", "Trek campsite"],
  ["/images/IMG-20220718-WA0020.jpg", "City skyline"],
  ["/images/IMG-20230218-WA0035.jpg", "Looking out from the summit"],
  ["/images/IMG-20230218-WA0056.jpg", "Street vendor at work"],
  ["/images/soham.jpeg", "Portrait of Soham"],
] as const;

const photos = basePhotos.map(([src, alt], index) => ({
  id: index,
  frame: String(index + 1).padStart(2, "0"),
  src,
  alt,
  category: (index < 13 ? "Mountains" : index < 31 ? "Mumbai" : "People") as PhotoCategory,
}));

const filters = ["All", "Mountains", "Mumbai", "People"] as const;

const Photography = () => {
  const [active, setActive] = useState<(typeof filters)[number]>("All");
  const [selected, setSelected] = useState<(typeof photos)[number] | null>(null);
  const visiblePhotos = active === "All" ? photos : photos.filter((photo) => photo.category === active);

  const selectedIndex = selected ? visiblePhotos.findIndex((p) => p.id === selected.id) : -1;

  const stepPhoto = useCallback(
    (delta: number) => {
      if (selectedIndex < 0 || visiblePhotos.length === 0) return;
      const nextIndex = (selectedIndex + delta + visiblePhotos.length) % visiblePhotos.length;
      setSelected(visiblePhotos[nextIndex]);
    },
    [selectedIndex, visiblePhotos],
  );

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") stepPhoto(1);
      if (e.key === "ArrowLeft") stepPhoto(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, stepPhoto]);

  return (
    <PageLayout
      title="Photography"
      description="Photographs by Soham Panchal from mountain trails, Mumbai streets, treks, and everyday moments."
    >
      <section className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <PageIntro
          kicker="Photography · A visual notebook"
          title={<>Proof that I was paying attention<span className="text-primary">.</span></>}
          lead="I photograph the places that slow me down: mountain light, wet Mumbai streets, faces in motion, and the quiet details between destinations."
          aside={
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-4 py-2 text-xs text-muted-foreground">
              <Camera className="h-3.5 w-3.5 text-primary" />
              {photos.length} frames
            </span>
          }
        />

        <div className="mt-12 flex flex-wrap items-center justify-between gap-5 border-y border-border py-5">
          <p className="text-sm text-muted-foreground">Browse the visual archive</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter photographs">
            {filters.map((filter) => {
              const count = filter === "All" ? photos.length : photos.filter((photo) => photo.category === filter).length;
              const isSelected = active === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActive(filter)}
                  aria-pressed={isSelected}
                  className={`relative rounded-full border px-4 py-2 text-xs transition-colors ${
                    isSelected ? "border-transparent text-background" : "border-border/80 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="photo-filter-pill"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 z-0 rounded-full bg-foreground"
                    />
                  )}
                  <span className="relative z-10">
                    {filter} <span className="ml-1 opacity-60">{count}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 columns-2 gap-3.5 space-y-3.5 md:columns-3">
          {visiblePhotos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setSelected(photo)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-xl border border-border/50 bg-card text-left shadow-sm transition-shadow duration-300 hover:shadow-md"
              aria-label={`Open photograph: ${photo.alt}`}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-white/90 opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                #{photo.frame} · {photo.category}
              </span>
              <span className="absolute inset-x-0 bottom-0 flex translate-y-2 items-end justify-between gap-3 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pb-4 pt-14 text-left opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                <span className="text-xs leading-relaxed text-white">{photo.alt}</span>
                <Maximize2 className="h-3.5 w-3.5 shrink-0 text-white/80" />
              </span>
            </button>
          ))}
        </div>

        <PageCta
          eyebrow="Beyond the frame"
          title="Every photograph begins with going somewhere."
          description="Continue into the field notes from Bhandardara, Triund, Mumbai walks, and the places that made these images possible."
          to="/explore"
          label="Follow the trail"
        />
      </section>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[94vh] w-[95vw] max-w-6xl border-white/10 bg-zinc-950/95 p-3 text-white backdrop-blur-xl sm:rounded-xl sm:p-4">
          <DialogTitle className="sr-only">{selected?.alt ?? "Selected photograph"}</DialogTitle>
          <DialogDescription className="sr-only">
            Expanded view of a photograph from Soham Panchal's visual notebook. Use arrow keys to navigate.
          </DialogDescription>
          {selected ? (
            <div className="relative flex flex-col gap-3">
              <div className="relative flex items-center justify-center overflow-hidden rounded-lg bg-black/50">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={selected.id}
                    src={selected.src}
                    alt={selected.alt}
                    initial={{ opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.2 }}
                    className="max-h-[80vh] w-full object-contain"
                  />
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => stepPhoto(-1)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/55 p-2.5 text-white/85 backdrop-blur-md transition-colors hover:bg-black/80 hover:text-white"
                  aria-label="Previous photograph"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepPhoto(1)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/55 p-2.5 text-white/85 backdrop-blur-md transition-colors hover:bg-black/80 hover:text-white"
                  aria-label="Next photograph"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-white/75">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/90">
                    {selected.category}
                  </span>
                  <span className="text-sm text-white/90">{selected.alt}</span>
                </div>
                <span className="font-mono text-[11px] text-white/55">
                  {String(selectedIndex + 1).padStart(2, "0")} / {String(visiblePhotos.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
};

export default Photography;
