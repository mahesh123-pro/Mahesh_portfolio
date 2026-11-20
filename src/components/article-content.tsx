import { CodeCopy } from "./code-copy";
import { articleBlocks, safeArticleHref } from "@/lib/writing";
import { createElement, type ReactNode } from "react";
function inline(text: string): ReactNode[] {
  const tokens = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, i) => {
    const match = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (match) {
      const href = safeArticleHref(match[2]);
      return href ? (
        <a key={i} href={href} rel="noopener noreferrer">
          {match[1]}
        </a>
      ) : (
        match[1]
      );
    }
    if (token.startsWith("`") && token.endsWith("`"))
      return <code key={i}>{token.slice(1, -1)}</code>;
    if (token.startsWith("**") && token.endsWith("**"))
      return <strong key={i}>{token.slice(2, -2)}</strong>;
    return token;
  });
}
export function ArticleContent({ body }: { body: string }) {
  const blocks = articleBlocks(body);
  const headings = blocks
    .map((b, i) => ({ ...b, id: `section-${i}` }))
    .filter((b) => b.type === "heading");
  return (
    <div className="article-prose">
      {headings.length > 2 && (
        <nav className="article-toc" aria-label="On this page">
          <strong>On this page</strong>
          <ol>
            {headings.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`}>{h.text}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      {blocks.map((block, i) =>
        block.type === "heading" ? (
          createElement(
            `h${block.level || 2}`,
            { key: i, id: `section-${i}` },
            inline(block.text),
          )
        ) : block.type === "code" ? (
          <figure className="article-code" key={i}>
            <figcaption>
              {block.language || "Code"}
              <CodeCopy code={block.text} />
            </figcaption>
            <pre>
              <code>{block.text}</code>
            </pre>
          </figure>
        ) : block.type === "list" ? (
          <ul key={i}>
            {block.items?.map((item, j) => (
              <li key={j}>{inline(item)}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{inline(block.text)}</p>
        ),
      )}
    </div>
  );
}
