export type ArticleBlock = {
  type: "heading" | "paragraph" | "code" | "list";
  text: string;
  level?: number;
  language?: string;
  items?: string[];
};
export function articleBlocks(body: string): ArticleBlock[] {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const blocks: ArticleBlock[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) {
      blocks.push({ type: "paragraph", text: paragraph.join(" ") });
      paragraph = [];
    }
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("```")) {
      flush();
      const language = line
        .slice(3)
        .trim()
        .replace(/[^\w+#.-]/g, "");
      const code = [];
      while (++i < lines.length && !lines[i].startsWith("```"))
        code.push(lines[i]);
      blocks.push({ type: "code", text: code.join("\n"), language });
    } else if (/^#{1,6}\s/.test(line)) {
      flush();
      const level = Math.min(4, Math.max(2, line.match(/^#+/)![0].length));
      blocks.push({ type: "heading", level, text: line.replace(/^#+\s/, "") });
    } else if (/^\s*[-*]\s/.test(line)) {
      flush();
      const items = [line.replace(/^\s*[-*]\s/, "")];
      while (i + 1 < lines.length && /^\s*[-*]\s/.test(lines[i + 1]))
        items.push(lines[++i].replace(/^\s*[-*]\s/, ""));
      blocks.push({ type: "list", text: "", items });
    } else if (!line.trim()) flush();
    else paragraph.push(line.trim());
  }
  flush();
  return blocks;
}
export function readingMinutes(body: string) {
  return Math.max(
    1,
    Math.ceil(body.trim().split(/\s+/).filter(Boolean).length / 220),
  );
}
export function safeArticleHref(href: string) {
  if (/^\/(?!\/)[\w/#?=&%_.~-]*$/.test(href)) return href;
  try {
    const u = new URL(href);
    if (u.protocol === "https:" && !u.username && !u.password) return u.href;
  } catch {}
  return undefined;
}
