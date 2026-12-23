import type { Metadata } from "next";
import Gallery from "@/components/Gallery";

export const metadata: Metadata = {
  title: "Oilfield Equipment Gallery | Q-Resources",
  description:
    "Explore Q-Resources' past and present oilfield equipment portfolio, featuring slickline units, E-Line equipment, authentic photography, and equipment videos.",
};

/* Photos come from the CMS products (current and sold units); photos and
   videos from Admin > Gallery are added to them. */
export default function GalleryPage() {
  return (
    <main>
      <Gallery />
    </main>
  );
}
