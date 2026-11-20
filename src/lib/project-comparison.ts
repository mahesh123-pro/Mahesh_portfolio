export type CompareProject = {
  slug: string;
  title: string;
  description: string;
  image: string;
  category: string;
  collection: string;
  status: string;
  technologies: string[];
  problem: string;
  role: string;
  scope: string;
  liveUrl: string;
};
export function parseProjectSelection(value: unknown, available: string[]) {
  if (typeof value !== "string") return [];
  const allowed = new Set(available);
  return [...new Set(value.slice(0, 1000).split(","))]
    .filter((slug) => allowed.has(slug))
    .slice(0, 3);
}
