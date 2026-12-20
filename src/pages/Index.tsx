import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, BookOpen, Camera, CarFront, CircleDot, Code2, Compass, Swords } from "lucide-react";
import PageLayout from "@/components/layout/PageLayout";
import ActivityDashboard from "@/components/shared/ActivityDashboard";
import AnimatedSection, { StaggerGroup, StaggerItem } from "@/components/shared/AnimatedSection";
import SpotlightCard from "@/components/shared/SpotlightCard";
import { posts } from "@/data/posts";

const lenses = [
  {
    id: "engineer",
    label: "Engineer",
    note: "Designing resilient AI pipelines, market data systems, and developer tools.",
    to: "/projects",
    cta: "Explore systems",
  },
  {
    id: "writer",
    label: "Writer",
    note: "Turning implementation lessons and open questions into clear essays.",
    to: "/writing",
    cta: "Read the notes",
  },
  {
    id: "photographer",
    label: "Photographer",
    note: "Collecting mountain light, monsoon streets, and quiet human moments.",
    to: "/photography",
    cta: "Open gallery",
  },
  {
    id: "explorer",
    label: "Explorer",
    note: "Walking Sahyadri trails, Mumbai neighbourhoods, and unfamiliar roads.",
    to: "/explore",
    cta: "Follow the trail",
  },
] as const;

const pursuits = [
  {
    number: "01",
    title: "Build",
    badge: "Systems",
    description: "Production software, AI infrastructure, financial systems, and tools that make complex work feel simple.",
    href: "/projects",
    cta: "See selected work",
    icon: Code2,
  },
  {
    number: "02",
    title: "Write",
    badge: "Notebook",
    description: "Notes on technology, learning, systems, and the questions that keep unfolding beyond the screen.",
    href: "/writing",
    cta: "Read the notes",
    icon: BookOpen,
  },
  {
    number: "03",
    title: "Observe",
    badge: "40 frames",
    description: "Street frames, mountain light, people, and the small details that make a place feel alive.",
    href: "/photography",
    cta: "Open the gallery",
    icon: Camera,
  },
  {
    number: "04",
    title: "Explore",
    badge: "Field guide",
    description: "Treks, city walks, local food, and a growing field guide to Mumbai and Maharashtra.",
    href: "/explore",
    cta: "Follow the trail",
    icon: Compass,
  },
];

const featuredImages = [
  {
    src: "/images/soham.jpeg",
    alt: "Soham Panchal",
    tag: "01 · Mumbai",
    to: "/about",
    className: "col-span-2 row-span-2",
    depth: 1,
  },
  {
    src: "/images/trip_012.jpg",
    alt: "Dhauladhar peaks at dusk",
    tag: "02 · Triund · 2,850m",
    to: "/explore",
    className: "col-span-1",
    depth: 1.4,
  },
  {
    src: "/images/mumbai_257.jpg",
    alt: "Rainy Mumbai station",
    tag: "03 · Monsoon",
    to: "/photography",
    className: "col-span-1",
    depth: 1.8,
  },
];

const sideRoads = [
  {
    icon: Swords,
    tag: "Rapid · Chess.com",
    title: "Chess",
    text: "Calculation, patience, and imperfect decisions.",
    href: "https://www.chess.com/member/soham0410",
    external: true,
  },
  {
    icon: CarFront,
    tag: "Scuderia · F1",
    title: "Cars and Formula 1",
    text: "Ferrari, racing legacy, engineering, and a lifelong love of cars.",
    href: "/about",
  },
  {
    icon: CircleDot,
    tag: "Mumbai · 2011",
    title: "Sport and story",
    text: "Cricket shaped an early memory. Football is still waiting for its reason.",
    href: "/about",
  },
];

const ribbonItems = [
  "Engineering",
  "Writing",
  "Photography",
  "Markets",
  "Mountains",
  "Chess",
  "Formula 1",
  "Mumbai",
];

const heroEase = [0.22, 1, 0.36, 1] as const;

const Index = () => {
  const [activeLens, setActiveLens] = useState<(typeof lenses)[number]["id"]>("engineer");
  const [hoveredPost, setHoveredPost] = useState<string | null>(null);
  const currentLens = lenses.find((l) => l.id === activeLens) ?? lenses[0];

  // Subtle mouse-parallax for the hero photo mosaic
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 22 });
  const parallaxX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const parallaxY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const handleMosaicMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMosaicLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <PageLayout
      description="Soham Panchal is a Mumbai-based engineer, writer, photographer, explorer, chess player, and Formula 1 enthusiast."
    >
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[30rem] w-[30rem] rounded-full bg-primary/[0.07] blur-3xl"
        />
        <div className="mx-auto grid max-w-6xl gap-14 px-6 pb-20 pt-20 md:grid-cols-[1.08fr_0.92fr] md:items-center md:pb-28 md:pt-28">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: heroEase }}
              className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-border/80 bg-card/60 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-primary backdrop-blur-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              Mumbai · Building across disciplines
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: heroEase }}
              className="font-display text-5xl font-semibold leading-[1.02] tracking-tight text-foreground sm:text-7xl lg:text-[5.25rem]"
            >
              A life built around <span className="italic text-primary">curiosity.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: heroEase }}
              className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground"
            >
              I’m Soham, an engineer, writer, photographer, and explorer following ideas across software,
              markets, mountains, city streets, chess, cars, and culture.
            </motion.p>

            {/* Interactive Discipline Lens */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: heroEase }}
              className="mt-8 rounded-xl border border-border/80 bg-card/45 p-3.5 backdrop-blur-sm"
            >
              <div className="flex flex-wrap gap-1" role="tablist" aria-label="Explore discipline focus">
                {lenses.map((lens) => {
                  const selected = lens.id === activeLens;
                  return (
                    <button
                      key={lens.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveLens(lens.id)}
                      className={`relative rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        selected ? "text-background" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="hero-lens-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 z-0 rounded-full bg-foreground"
                        />
                      )}
                      <span className="relative z-10">{lens.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex min-h-[2.75rem] items-center justify-between gap-4 border-t border-border/60 pt-2.5">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={currentLens.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="text-xs leading-relaxed text-muted-foreground"
                  >
                    {currentLens.note}
                  </motion.p>
                </AnimatePresence>
                <Link
                  to={currentLens.to}
                  className="group inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  {currentLens.cta}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28, ease: heroEase }}
              className="mt-7 flex flex-wrap gap-3"
            >
              <Link
                to="/about"
                className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:opacity-90 active:scale-[0.98]"
              >
                Meet the whole person
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/writing"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-6 py-3 text-sm font-medium text-foreground backdrop-blur-sm transition-colors hover:border-foreground/25 hover:bg-accent"
              >
                Read my writing
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.18, ease: heroEase }}
            onPointerMove={handleMosaicMove}
            onPointerLeave={handleMosaicLeave}
            className="grid h-[460px] grid-cols-3 grid-rows-2 gap-3 sm:h-[540px]"
          >
            {featuredImages.map((image, idx) => (
              <motion.div
                key={image.src}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22 + idx * 0.08, ease: heroEase }}
                style={{
                  x: idx === 0 ? 0 : parallaxX,
                  y: idx === 0 ? 0 : parallaxY,
                }}
                className={`${image.className} group relative overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm transition-shadow duration-500 hover:shadow-lg`}
              >
                <Link to={image.to} className="block h-full w-full">
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent opacity-40 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[10px] tracking-wider text-white backdrop-blur-md transition-transform duration-300 group-hover:-translate-y-0.5">
                    {image.tag}
                  </span>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Scroll-driven typographic ribbon (moves strictly with user scroll on compositor thread) */}
      <div aria-hidden="true" className="overflow-hidden border-y border-border/80 bg-card/40 py-3.5">
        <div className="scroll-drift-left flex w-max items-center gap-8 whitespace-nowrap font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
          {[...ribbonItems, ...ribbonItems, ...ribbonItems].map((item, i) => (
            <span key={`${item}-${i}`} className="inline-flex items-center gap-8">
              <span className={i % 3 === 0 ? "text-foreground/80" : ""}>{item}</span>
              <span className="h-1 w-1 rounded-full bg-primary/60" />
            </span>
          ))}
        </div>
      </div>

      <AnimatedSection className="border-b border-border bg-card/35">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
            <div>
              <p className="page-kicker">The practice</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Many threads.<br />One curious mind.
              </h2>
            </div>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
              I don’t see engineering, writing, photography, and exploration as separate identities.
              They are different ways of doing the same thing: paying close attention, finding patterns,
              and making something useful from what I learn.
            </p>
          </div>

          <StaggerGroup className="mt-16 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2">
            {pursuits.map((pursuit) => {
              const Icon = pursuit.icon;
              return (
                <StaggerItem key={pursuit.title} className="bg-background">
                  <SpotlightCard className="h-full">
                    <Link
                      to={pursuit.href}
                      className="group relative flex min-h-64 flex-col p-7 transition-colors hover:bg-accent/35 sm:p-9"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-primary transition-transform duration-500 ease-out group-hover:scale-x-100"
                      />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-muted-foreground transition-colors group-hover:text-primary">
                            {pursuit.number}
                          </span>
                          <span className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                            {pursuit.badge}
                          </span>
                        </div>
                        <div className="rounded-full border border-border/80 bg-card/60 p-2 text-primary transition-all duration-300 group-hover:-translate-y-0.5 group-hover:rotate-6 group-hover:scale-105">
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <h3 className="mt-9 font-display text-3xl font-semibold text-foreground transition-colors group-hover:text-primary">
                        {pursuit.title}
                      </h3>
                      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{pursuit.description}</p>
                      <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium text-foreground">
                        {pursuit.cta}
                        <ArrowRight className="h-3.5 w-3.5 text-primary transition-transform duration-300 group-hover:translate-x-1.5" />
                      </span>
                    </Link>
                  </SpotlightCard>
                </StaggerItem>
              );
            })}
          </StaggerGroup>

          <div className="mt-14 grid gap-7 border-t border-border pt-10 md:grid-cols-[0.55fr_1.45fr]">
            <div>
              <p className="text-sm text-muted-foreground">Side roads</p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-foreground">The interests around the work.</h3>
            </div>
            <StaggerGroup className="grid gap-3 sm:grid-cols-3">
              {sideRoads.map((item) => {
                const Icon = item.icon;
                const content = (
                  <SpotlightCard className="h-full rounded-xl border border-border bg-background p-5 transition-all duration-300 hover:-translate-y-1 hover:border-foreground/20 hover:shadow-md">
                    <div className="flex items-center justify-between">
                      <Icon className="h-4 w-4 text-primary" />
                      <span className="font-mono text-[10px] text-muted-foreground">{item.tag}</span>
                    </div>
                    <p className="mt-5 flex items-center gap-1.5 text-sm font-medium text-foreground">
                      {item.title}
                      {item.external ? (
                        <ArrowUpRight className="h-3 w-3 text-muted-foreground opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      ) : null}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.text}</p>
                  </SpotlightCard>
                );

                return (
                  <StaggerItem key={item.title}>
                    {item.external ? (
                      <a href={item.href} target="_blank" rel="noopener noreferrer" className="group block h-full">
                        {content}
                      </a>
                    ) : (
                      <Link to={item.href} className="group block h-full">
                        {content}
                      </Link>
                    )}
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="mx-auto grid max-w-6xl gap-14 px-6 py-24 md:grid-cols-[0.72fr_1.28fr] md:py-32">
        <div>
          <p className="page-kicker">From the notebook</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Ideas worth<br />thinking through.
          </h2>
          <Link
            to="/writing"
            className="group mt-7 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            Browse all writing
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <StaggerGroup className="border-t border-border">
          <div onMouseLeave={() => setHoveredPost(null)}>
            {posts.slice(0, 3).map((post) => {
              const isHovered = hoveredPost === post.slug;
              return (
                <StaggerItem key={post.slug}>
                  <Link
                    to={`/writing/${post.slug}`}
                    onMouseEnter={() => setHoveredPost(post.slug)}
                    onFocus={() => setHoveredPost(post.slug)}
                    className="group relative grid gap-3 border-b border-border py-7 sm:grid-cols-[1fr_auto] sm:px-5"
                  >
                    {isHovered && (
                      <motion.span
                        layoutId="notebook-hover-bg"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute inset-0 z-0 rounded-lg bg-accent/55"
                      />
                    )}
                    <div className="relative z-10">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                        {post.category} · {post.date}
                      </p>
                      <h3 className="mt-2 text-lg font-medium text-foreground transition-colors group-hover:text-primary">
                        {post.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                    </div>
                    <div className="relative z-10 flex items-center gap-2 self-start pt-1 text-xs text-muted-foreground">
                      <span className="hidden font-mono sm:inline">{post.readTime}</span>
                      <ArrowRight className="h-4 w-4 transition-all duration-300 group-hover:translate-x-1.5 group-hover:text-primary" />
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </div>
        </StaggerGroup>
      </AnimatedSection>

      <AnimatedSection id="elsewhere" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="max-w-2xl">
            <p className="page-kicker">Elsewhere on the internet</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Follow the work as it happens.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Essays, code, algorithms, experiments, and shorter observations, automatically refreshed from the places where I publish.
            </p>
          </div>
          <div className="mt-12">
            <ActivityDashboard />
          </div>
        </div>
      </AnimatedSection>
    </PageLayout>
  );
};

export default Index;
