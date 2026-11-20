import { type ReactNode } from "react";
import { type Entry, text } from "@/lib/entry-data";
import { siteNavigation } from "@/lib/site-navigation";
import { Appearance } from "./appearance";
import { Navigation } from "./navigation";
import { SiteFooter } from "./site-footer";
import { ScrollProgress } from "./motion-system";
import { searchIndex } from "@/lib/search-index";
export function PublicFrame({
  entries,
  children,
  resume = false,
}: {
  entries: Entry[];
  children: ReactNode;
  resume?: boolean;
}) {
  const one = (kind: string) => entries.find((e) => e.kind === kind)?.data;
  return (
    <Appearance
      settings={one("settings")}
      theme={one("theme")}
      animations={one("animations")}
    >
      <ScrollProgress />
      <Navigation
        searchItems={searchIndex(entries)}
        name={text(one("profile"), "name") || "Portfolio"}
        links={siteNavigation(entries)}
        subtitle={text(one("settings"), "brandSubtitle") || undefined}
        contactLabel={text(one("settings"), "contactButtonLabel") || undefined}
      />
      {children}
      <SiteFooter entries={entries} resume={resume} />
    </Appearance>
  );
}
