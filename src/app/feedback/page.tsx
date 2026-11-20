import { ConnectionPage } from "@/components/connection-page";
import { siteUrl } from "@/lib/http";
export const metadata = {
  title: "Share feedback",
  description:
    "Share a private suggestion, report an issue, or leave feedback for Bakki Mahesh. Contact details are optional.",
  alternates: { canonical: `${siteUrl()}/feedback` },
};
export default function Page() {
  return <ConnectionPage kind="feedback" />;
}
