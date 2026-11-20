import { type Entry } from "./registry";

/** Keep unpublished collections out of the public journey, without removing CMS routes. */
export function visibleHomeSections(
  entries: Entry[],
  sections: string[],
  preview = false,
) {
  if (preview) return sections;
  const has = (kind: string) =>
    entries.some((e) => e.kind === kind && e.status === "published");
  return sections.filter((section) => {
    if (section === "credentials")
      return has("certification") || has("achievement");
    if (section === "writing") return has("post");
    if (["education", "certification", "achievement"].includes(section))
      return has(section);
    return true;
  });
}

export function hasPublicPageContent(entries: Entry[], layout: string) {
  if (layout === "Writing")
    return entries.some((e) => e.kind === "post" && e.status === "published");
  if (layout === "Credentials")
    return entries.some(
      (e) =>
        ["certification", "achievement"].includes(e.kind) &&
        e.status === "published",
    );
  return true;
}
