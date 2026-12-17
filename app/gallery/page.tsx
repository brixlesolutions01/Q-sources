import type { Metadata } from "next";
import Gallery from "@/components/Gallery";

export const metadata: Metadata = {
  title: "Gallery | Quantum Resource Facilius",
  description: "Photos and videos of wireline, slickline and oilfield equipment from Quantum Resource Facilius.",
};

/* Photos and videos managed in the CMS (Admin > Gallery). */
export default function GalleryPage() {
  return (
    <main>
      <Gallery />
    </main>
  );
}
