import { publicContent } from "@/lib/content";
import { text } from "@/lib/entry-data";
import { WritingList } from "@/components/writing-list";
import {
  ExplorePage,
  exploreStyles as styles,
} from "@/components/explore-page";

export const metadata = {
  title: "Writing archive",
  description:
    "Read published engineering notes and articles. Search the archive or explore by topic.",
  alternates: { canonical: "/writing" },
};

export default async function Page() {
  const { entries, resume } = await publicContent();
  const posts = entries
    .filter((e) => e.kind === "post")
    .sort((a, b) =>
      text(b.data, "publishedAt").localeCompare(text(a.data, "publishedAt")),
    );
  return (
    <ExplorePage
      entries={entries}
      resume={resume}
      path="/writing"
      title="Thoughts from the workbench."
      description="Engineering notes, observations, and ideas from the published writing. Search the archive or follow a topic that catches your attention."
    >
      {posts.length ? (
        <WritingList posts={posts} />
      ) : (
        <p className={styles.empty}>
          No articles have been published yet. In the meantime,{" "}
          <a href="/projects">explore the project archive →</a>
        </p>
      )}
    </ExplorePage>
  );
}
