import type { Metadata } from "next";
import LostPage from "@/components/LostPage";

export const metadata: Metadata = { title: "Page Not Found | Quantum Resource Facilius" };

/* Shown for every address that doesn't exist (public/.htaccess points the server's
   404 error here), between the site's own header and footer. */
export default function NotFound() {
  return (
    <main>
      <LostPage />
    </main>
  );
}
