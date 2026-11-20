import { ProjectCollectionPage } from "@/components/project-collection-page";
export const metadata = {
  title: "Client & business projects",
  description:
    "Explore Bakki Mahesh’s published client and business projects, with real previews, documented scope and detailed case studies.",
  alternates: { canonical: "/client-work" },
};
export default function Page() {
  return <ProjectCollectionPage collection="client" />;
}
