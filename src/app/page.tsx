import type { Metadata } from "next";
import { headers } from "next/headers";
import { publicContent } from "@/lib/content";
import { Portfolio } from "@/components/portfolio";
import { text } from "@/lib/registry";
import { siteUrl } from "@/lib/http";
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { entries } = await publicContent();
  const seo = entries.find((e) => e.kind === "seo");
  return {
    title: {
      absolute:
        seo?.title || "Bakki Mahesh — Web Developer & Aspiring Cloud Engineer",
    },
    description:
      text(seo?.data, "description") ||
      "Thoughtful web experiences, practical software projects, and cloud learning by Bakki Mahesh in Hyderabad, India.",
    metadataBase: new URL(siteUrl()),
    alternates: { canonical: "/" },
    openGraph: {
      title:
        seo?.title || "Bakki Mahesh — Web Developer & Aspiring Cloud Engineer",
      description:
        text(seo?.data, "description") ||
        "Web development, practical software projects, and cloud learning by Bakki Mahesh.",
      url: "/",
      type: "website",
      ...(text(seo?.data, "image")
        ? { images: [`/api/media/${text(seo?.data, "image")}`] }
        : {}),
    },
    twitter: { card: "summary_large_image" },
  };
}
export default async function Home() {
  const { entries, resume, ready } = await publicContent();
  const nonce = (await headers()).get("x-nonce") || undefined;
  const profile = entries.find((e) => e.kind === "profile");
  return (
    <>
      {!ready && (
        <div className="setup-banner">
          WORKSPACE PREVIEW · Connect MongoDB and run the seed script to publish
          your content. <a href="/admin">Open CMS →</a>
        </div>
      )}
      <Portfolio
        entries={entries}
        resume={resume}
        nonce={nonce}
        siteKey={process.env.TURNSTILE_SITE_KEY}
      />
      {profile && (
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfilePage",
              mainEntity: {
                "@type": "Person",
                name: text(profile.data, "name"),
                jobTitle: text(profile.data, "role"),
                url: siteUrl(),
                sameAs: entries
                  .filter((e) => e.kind === "social")
                  .map((e) => text(e.data, "url")),
              },
              isPartOf: {
                "@type": "WebSite",
                name: "Bakki Mahesh",
                url: siteUrl(),
              },
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </>
  );
}
