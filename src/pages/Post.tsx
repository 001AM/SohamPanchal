import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { formatDate, posts } from "../lib/content";

export default function Post() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);
  useEffect(() => { document.title = `${post?.title ?? "Not found"} | Soham Panchal`; }, [post]);

  if (!post) return <div className="wrap page"><h1>No such post</h1><p><Link to="/writing">All writing</Link></p></div>;

  const medium = post.url && <a href={post.url} target="_blank" rel="noopener noreferrer">Read on Medium</a>;

  return (
    <article className="wrap page post">
      <p><Link to="/writing">All writing</Link></p>
      <h1>{post.title}</h1>
      <p className="meta">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        {post.minutes > 0 && <span>{post.minutes} min read</span>}
        {medium}
      </p>
      {post.html ? (
        // Own content: local markdown or the sanitised Medium snapshot.
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      ) : (
        <div className="prose">
          <p>{post.excerpt}</p>
          <p>The full text is on Medium. {medium}</p>
        </div>
      )}
    </article>
  );
}
