import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Clock } from "@/components/icons";
import { type Entry, text, list } from "@/lib/entry-data";
import { readingMinutes } from "@/lib/writing";
import { ArticleContent } from "./article-content";
import { ReadingControls } from "./reading-controls";
export function ArticlePage({
  post,
  entries,
  preview = false,
}: {
  post: Entry;
  entries: Entry[];
  preview?: boolean;
}) {
  const author =
    text(post.data, "author") ||
    text(entries.find((e) => e.kind === "profile")?.data, "name");
  const date = text(post.data, "publishedAt");
  const related = entries
    .filter((e) => e.kind === "post" && e.id !== post.id)
    .sort(
      (a, b) =>
        Number(text(b.data, "category") === text(post.data, "category")) -
        Number(text(a.data, "category") === text(post.data, "category")),
    )
    .slice(0, 3);
  return (
    <main className="shell article-page">
      {preview && (
        <div className="preview-banner">
          PRIVATE ARTICLE PREVIEW · {post.status} ·{" "}
          <a href="/admin/content/post">Back to Blog posts</a>
        </div>
      )}
      <a className="case-back" href="/pages/writing">
        <ArrowLeft size={16} /> Back to writing
      </a>
      <header className="article-header">
        <span className="eyebrow">
          {text(post.data, "category") || "NOTES & IDEAS"}
        </span>
        <h1>{post.title}</h1>
        <p className="professional-lead">{text(post.data, "excerpt")}</p>
        <div className="article-byline">
          <span>{author}</span>
          {date && <time dateTime={date}>{date}</time>}
          <span>
            <Clock size={14} />
            {readingMinutes(text(post.data, "body"))} min read
          </span>
        </div>
        <div className="tags">
          {list(post.data, "tags").map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </header>
      {text(post.data, "image") && (
        <Image
          className="article-cover"
          src={`/api/media/${text(post.data, "image")}`}
          alt={text(post.data, "imageAlt") || post.title}
          width={1400}
          height={850}
          unoptimized
        />
      )}
      <ReadingControls>
        <ArticleContent body={text(post.data, "body")} />
      </ReadingControls>
      {related.length > 0 && (
        <section className="article-related">
          <span className="eyebrow">CONTINUE READING</span>
          <h2>Another perspective.</h2>
          {related.map((p) => (
            <a key={p.id} href={`/writing/${p.slug}`}>
              <span>{p.title}</span>
              <ArrowUpRight size={18} />
            </a>
          ))}
        </section>
      )}
      <div className="article-bottom">
        <a className="button secondary" href="/pages/writing">
          All writing <ArrowUpRight size={16} />
        </a>
        <a className="text-button" href="/pages/contact">
          Have a thought to share? <ArrowUpRight size={16} />
        </a>
      </div>
    </main>
  );
}
