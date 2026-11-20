import { ProjectCollectionPage } from "@/components/project-collection-page";
export const metadata = {
  title: "Personal projects",
  description:
    "Independent projects and personal builds by Bakki Mahesh. Explore real previews, technologies and project case studies.",
  alternates: { canonical: "/personal-projects" },
};
export default function Page() {
  return <ProjectCollectionPage collection="personal" />;
}
