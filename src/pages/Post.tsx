import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { Logo, Notes } from "../cards";
import { formatDate, posts } from "../lib/content";
import { Arrow } from "../ui";

export default function Post() {
  const { slug } = useParams();
  const at = posts.findIndex((p) => p.slug === slug);
  const post = posts[at];
  useEffect(() => { document.title = `${post?.title ?? "Not found"} | Soham Panchal`; }, [post]);

  if (!post) return <div className="wrap head"><div className="head-text"><h1>No such post</h1><p className="head-go"><Link className="btn" to="/writing">All writing</Link></p></div></div>;

  const medium = post.url && <a className="btn quiet" href={post.url} target="_blank" rel="noopener noreferrer"><Logo name="Medium" />Read on Medium</a>;
  const next = [1, 2, 3].map((d) => posts[(at + d) % posts.length]);

  return (
    <>
      <article data-progress>
        <i className="read" aria-hidden="true" />
        <header className="post-head">
          <div className="wrap head-text">
            <p className="chips">{post.tags.slice(0, 3).map((t) => <span key={t}>{t}</span>)}</p>
            <h1>{post.title}</h1>
            <p className="meta">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              {post.minutes > 0 && <span>{post.minutes} min read</span>}
            </p>
          </div>
        </header>
        <div className="wrap post-body">
          {post.html ? (
            // Own content: local markdown or the sanitised Medium snapshot.
            <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
          ) : (
            <div className="prose">
              <p>{post.excerpt}</p>
              <p>The full text is on Medium.</p>
            </div>
          )}
          {medium && <p className="post-go">{medium}</p>}
        </div>
      </article>
      <section className="band tint">
        <div className="wrap">
          <h2 className="statement centre" data-reveal>Writing</h2>
          <Notes items={next} three />
          <p className="centre-go"><Link className="btn" to="/writing">All writing<Arrow /></Link></p>
        </div>
      </section>
    </>
  );
}
