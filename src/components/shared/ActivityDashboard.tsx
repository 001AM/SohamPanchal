import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import { socialLinks, type SocialLink } from "@/data/socials";
import SpotlightCard from "./SpotlightCard";

type Metric = { label: string; value: string };

type SyncedPlatform = {
  platform: string;
  handle: string;
  url: string;
  kind?: SocialLink["kind"];
  note?: string;
  metrics: Metric[];
};

type ActivityResponse = {
  updatedAt: string;
  platforms: SyncedPlatform[];
};

const kindLabelMap: Record<SocialLink["kind"], string> = {
  building: "Building",
  writing: "Writing",
  thinking: "Thinking",
  network: "Connect",
};

const filterTabs = ["All", "Building", "Writing", "Thinking", "Connect"] as const;

const fallbackPlatforms: SyncedPlatform[] = socialLinks.map((social) => ({
  platform: social.label,
  handle: social.handle,
  url: social.url ?? "",
  kind: social.kind,
  note: social.note,
  metrics: [
    {
      label: "Space",
      value: kindLabelMap[social.kind],
    },
    { label: "Status", value: social.url ? "Linked" : "Pending" },
  ],
}));

const ActivityDashboard = () => {
  const [synced, setSynced] = useState<ActivityResponse | null>(null);
  const [syncFailed, setSyncFailed] = useState(false);
  const [activeFilter, setActiveFilter] = useState<(typeof filterTabs)[number]>("All");
  const apiUrl = import.meta.env.VITE_ACTIVITY_API_URL?.replace(/\/$/, "");

  useEffect(() => {
    if (!apiUrl) return;

    const controller = new AbortController();
    fetch(`${apiUrl}/activity`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Activity API returned ${response.status}`);
        return response.json() as Promise<ActivityResponse>;
      })
      .then((data) => {
        if (Array.isArray(data.platforms)) setSynced(data);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setSyncFailed(true);
      });

    return () => controller.abort();
  }, [apiUrl]);

  const platforms = useMemo(() => {
    if (!synced) return fallbackPlatforms;

    const liveByName = new Map(synced.platforms.map((platform) => [platform.platform, platform]));
    return fallbackPlatforms.map((fallback) => {
      const live = liveByName.get(fallback.platform);
      return live ? { ...live, kind: fallback.kind } : fallback;
    });
  }, [synced]);

  const visiblePlatforms = useMemo(() => {
    if (activeFilter === "All") return platforms;
    return platforms.filter((p) => (p.kind ? kindLabelMap[p.kind] === activeFilter : true));
  }, [platforms, activeFilter]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter platforms by space">
          {filterTabs.map((tab) => {
            const isSelected = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                aria-pressed={isSelected}
                className={`relative rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                  isSelected ? "border-transparent text-background" : "border-border/80 text-muted-foreground hover:text-foreground"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="activity-filter-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 z-0 rounded-full bg-foreground"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full ${synced ? "bg-emerald-500" : "bg-primary/70"}`} />
            {synced ? "Live profile data" : syncFailed ? "Showing saved profile links" : "Connected profiles"}
          </span>
          {synced?.updatedAt && (
            <span className="inline-flex items-center gap-1.5">
              <RefreshCw className="h-3 w-3" />
              Synced {new Date(synced.updatedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
            </span>
          )}
        </div>
      </div>

      <motion.div layout className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {visiblePlatforms.map((platform, index) => {
            const card = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-foreground transition-colors group-hover:text-primary">
                      {platform.platform}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-primary">{platform.handle}</p>
                  </div>
                  {platform.url ? (
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                  ) : (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] text-muted-foreground">
                      link needed
                    </span>
                  )}
                </div>

                <p className="mt-5 min-h-10 text-sm leading-relaxed text-muted-foreground">{platform.note}</p>

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4">
                  {platform.metrics.slice(0, 3).map((metric) => (
                    <div key={metric.label}>
                      <p className="text-sm font-medium text-foreground">{metric.value}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            );

            return (
              <motion.div
                key={platform.platform}
                layout
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ delay: index * 0.03, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {platform.url ? (
                  <SpotlightCard className="h-full rounded-xl border border-border bg-card/40 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-sm">
                    <a
                      href={platform.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block min-h-52 p-5 transition-colors hover:bg-accent/35"
                    >
                      {card}
                    </a>
                  </SpotlightCard>
                ) : (
                  <div className="min-h-52 rounded-xl border border-dashed border-border bg-card/20 p-5">{card}</div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default ActivityDashboard;
