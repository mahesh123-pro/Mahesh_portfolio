import { ConnectionPage } from "@/components/connection-page";
import { siteUrl } from "@/lib/http";
export const metadata = {
  title: "Request a meeting",
  description:
    "Suggest a time to discuss a project, collaboration, or opportunity with Bakki Mahesh. Meeting requests require personal confirmation.",
  alternates: { canonical: `${siteUrl()}/meet` },
};
export default function Page() {
  return <ConnectionPage kind="meeting" />;
}
