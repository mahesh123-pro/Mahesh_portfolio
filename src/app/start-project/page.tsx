import { ConnectionPage } from "@/components/connection-page";
import { siteUrl } from "@/lib/http";
export const metadata = {
  title: "Start a project",
  description:
    "Discuss a website, application, or technical collaboration with Bakki Mahesh. Share your project scope, budget range and preferred timeline.",
  alternates: { canonical: `${siteUrl()}/start-project` },
};
export default function Page() {
  return <ConnectionPage kind="project" />;
}
