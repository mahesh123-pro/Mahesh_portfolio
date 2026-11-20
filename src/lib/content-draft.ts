import type { EntryData } from "./registry";

export type ContentDraft = {
  title: string;
  slug: string;
  status: string;
  order: number;
  featured: boolean;
  data: EntryData;
  revision?: number;
  id?: string;
};

// API responses also contain database metadata. Only editable fields belong in
// form state and subsequent save requests; keep the current revision for conflicts.
export function contentDraft(entry: ContentDraft): ContentDraft {
  return {
    ...(entry.id ? { id: entry.id } : {}),
    title: entry.title,
    slug: entry.slug,
    status: entry.status,
    order: entry.order,
    featured: entry.featured,
    data: entry.data,
    ...(entry.revision !== undefined ? { revision: entry.revision } : {}),
  };
}
