import { useEffect, useState } from "react";
import { connectedSocialLinks } from "@/data/socials";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const footerNav = [
  { label: "About", path: "/about" },
  { label: "Work", path: "/projects" },
  { label: "Writing", path: "/writing" },
  { label: "Photography", path: "/photography" },
  { label: "Explore", path: "/explore" },
  { label: "Now", path: "/now" },
];

const Footer = () => {
  const [mumbaiTime, setMumbaiTime] = useState<string>("");

  useEffect(() => {
    const formatTime = () =>
      new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date());

    setMumbaiTime(formatTime());
    const id = window.setInterval(() => setMumbaiTime(formatTime()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="border-t border-border bg-card/30">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-start">
          <div className="max-w-md">
            <Link to="/" className="font-display text-2xl font-semibold tracking-tight text-foreground">
              Soham<span className="text-primary">.</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Building software, writing through ideas, photographing places, and staying curious about the world beyond the screen.
            </p>
            {mumbaiTime ? (
              <p className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Mumbai · {mumbaiTime} IST
              </p>
            ) : null}
          </div>
          <nav className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm" aria-label="Footer navigation">
            {footerNav.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-6 border-t border-border pt-7 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-muted-foreground">
            © 2026 Soham Panchal. Made with attention in Mumbai. <span className="hidden sm:inline">· Press <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd> to jump</span>
          </p>
          <div className="flex max-w-2xl flex-wrap gap-x-5 gap-y-3">
            {connectedSocialLinks.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
                <ArrowUpRight className="h-3 w-3 opacity-50 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary group-hover:opacity-100" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
