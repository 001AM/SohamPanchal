import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Clock3, Share2 } from "lucide-react";
import { toast } from "sonner";
import PageLayout from "@/components/layout/PageLayout";
import SpotlightCard from "@/components/shared/SpotlightCard";
import { posts } from "@/data/posts";

const ease = [0.22, 1, 0.36, 1] as const;

const BlogPost = () => {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);
  const postIndex = posts.findIndex((item) => item.slug === slug);
  const post = posts[postIndex];
  const nextPost = postIndex >= 0 ? posts[(postIndex + 1) % posts.length] : undefined;

  const shareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Article link copied");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  if (!post) {
    return (
      <PageLayout title="Post not found" description="This writing note could not be found.">
        <section className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-start justify-center px-6 py-24">
          <p className="page-kicker">404 · Writing archive</p>
          <h1 className="mt-5 font-display text-5xl font-semibold text-foreground">This note has wandered off.</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            The address may have changed, but the rest of the notebook is still here.
          </p>
          <Link
            to="/writing"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm text-background"
          >
            <ArrowLeft className="h-4 w-4" /> Back to writing
          </Link>
        </section>
      </PageLayout>
    );
  }

  return (
    <PageLayout title={post.title} description={post.excerpt}>
      <article className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <header className="mx-auto max-w-3xl">
          <Link
            to="/writing"
            className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            All writing
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease }}
            className="mt-14 flex flex-wrap items-center gap-3 text-xs text-muted-foreground"
          >
            <span className="page-kicker">{post.category}</span>
            <span>{post.date}</span>
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3 w-3" />
              {post.readTime}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease }}
            className="mt-5 text-balance font-display text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-6xl"
          >
            {post.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease }}
            className="mt-7 text-lg leading-relaxed text-muted-foreground sm:text-xl"
          >
            {post.excerpt}
          </motion.p>
        </header>

        <div className="mx-auto mt-14 grid max-w-5xl gap-10 border-t border-border pt-12 md:grid-cols-[11rem_minmax(0,42rem)] md:justify-center">
          <aside className="hidden md:block">
            <div className="sticky top-28 space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">A note by</p>
                <p className="mt-2 text-sm font-medium text-foreground">Soham Panchal</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Engineer, writer, and curious observer in Mumbai.
                </p>
              </div>
              <button
                type="button"
                onClick={shareLink}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-3.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
                {copied ? "Link copied" : "Share note"}
              </button>
            </div>
          </aside>
          <div className="space-y-7">
            {post.content.map((paragraph, index) => (
              <motion.p
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: Math.min(index * 0.03, 0.15), ease }}
                className="text-[1.05rem] leading-[1.9] text-foreground/85"
              >
                {paragraph}
              </motion.p>
            ))}
          </div>
        </div>

        {nextPost ? (
          <footer className="mx-auto mt-20 max-w-3xl border-t border-border pt-10">
            <p className="page-kicker">Read next</p>
            <SpotlightCard className="mt-5 rounded-xl border border-border bg-card/35 transition-colors hover:border-foreground/20">
              <Link
                to={`/writing/${nextPost.slug}`}
                className="group flex items-start justify-between gap-6 p-6 transition-colors hover:bg-accent/40 sm:p-8"
              >
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-primary">{nextPost.category}</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-foreground transition-colors group-hover:text-primary">
                    {nextPost.title}
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">{nextPost.readTime}</p>
                </div>
                <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-primary" />
              </Link>
            </SpotlightCard>
          </footer>
        ) : null}
      </article>
    </PageLayout>
  );
};

export default BlogPost;
