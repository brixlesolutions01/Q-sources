import type { Metadata } from "next";
import LostPage from "@/components/LostPage";
import { HIDDEN_PAGE } from "@/lib/live";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Page Not Found | Quantum Resource Facilius",
    description:
      "This page does not exist or has moved. Browse our used oilfield equipment or contact Quantum Resource Facilius for help.",
    path: null,
  }),
  ...HIDDEN_PAGE,
};

/* Shown for every address that doesn't exist (public/.htaccess points the server's
   404 error here), between the site's own header and footer. */
export default function NotFound() {
  return (
    <main>
      <LostPage />
    </main>
  );
}
