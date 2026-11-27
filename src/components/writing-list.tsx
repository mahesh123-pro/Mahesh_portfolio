"use client";
import { useState } from "react";
import { Search, ArrowUpRight, BookOpen, Clock } from "@/components/icons";
import Image from "next/image";
import { Reveal } from "./motion-system";
import { readingMinutes } from "@/lib/writing";
import { type Entry, text, list } from "@/lib/entry-data";
export function WritingList({ posts }: { posts: Entry[] }) {
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState("All topics");
  const categories = [
    "All topics",
    ...new Set(posts.map((p) => text(p.data, "category")).filter(Boolean)),
  ];
  const filtered = posts.filter(
    (p) =>
      (category === "All topics" || text(p.data, "category") === category) &&
      `${p.title} ${text(p.data, "excerpt")} ${list(p.data, "tags").join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      {posts.length > 0 && (
        <p>
          <a className="text-button" href="/feed.xml">
            Subscribe to engineering notes via RSS <ArrowUpRight size={15} />
          </a>
        </p>
      )}
      <div className="writing-controls">
        <div
          className="skill-categories"
          role="group"
          aria-label="Article categories"
        >
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={c === category}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="discovery-search">
          <Search size={16} />
          <span className="sr-only">Search articles</span>
          <input
            placeholder="Search articles"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <p className="discovery-result" role="status">
        {filtered.length} {filtered.length === 1 ? "article" : "articles"}
      </p>
      <div className="writing-grid">
        {filtered.map((p) => (
          <Reveal key={p.id}>
            <a
              className="writing-card discovery-card"
              href={`/writing/${p.slug}`}
            >
              {text(p.data, "image") && (
                <Image
                  className="writing-cover"
                  src={`/api/media/${text(p.data, "image")}`}
                  alt={text(p.data, "imageAlt") || p.title}
                  width={800}
                  height={450}
                  unoptimized
                />
              )}
              <span className="eyebrow">
                {text(p.data, "category") || "NOTES & IDEAS"}
              </span>
              <h2>{p.title}</h2>
              <p>{text(p.data, "excerpt")}</p>
              <div className="tags">
                {list(p.data, "tags").map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <div className="writing-meta">
                <time dateTime={text(p.data, "publishedAt")}>
                  {text(p.data, "publishedAt")}
                </time>
                <span>
                  <Clock size={13} />
                  {readingMinutes(text(p.data, "body"))} min read
                </span>
                <ArrowUpRight size={17} />
              </div>
            </a>
          </Reveal>
        ))}
      </div>
      {!filtered.length && (
        <div className="professional-empty">
          <BookOpen size={30} />
          <h3>
            {posts.length
              ? "No articles match your search."
              : "Room for the next idea."}
          </h3>
          <p>
            {posts.length
              ? "Try another topic or search term."
              : "Articles will appear here when published. Until then, explore my projects or find me on Medium."}
          </p>
          {posts.length ? (
            <button
              className="button secondary"
              onClick={() => {
                setQuery("");
                setCategory("All topics");
              }}
            >
              Reset filters
            </button>
          ) : (
            <a className="text-button" href="/pages/projects">
              Explore my projects <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      )}
    </>
  );
}
