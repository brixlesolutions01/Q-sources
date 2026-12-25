import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Gallery from "@/components/Gallery";
import { breadcrumbData } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Oilfield Equipment Gallery | Q-Resources",
  description:
    "Explore Q-Resources' past and present oilfield equipment portfolio, featuring slickline units, E-Line equipment, authentic photography, and equipment videos.",
  path: "/gallery/",
});

/* Photos come from the CMS products (current and sold units); photos and
   videos from Admin > Gallery are added to them. */
export default function GalleryPage() {
  return (
    <>
      <main>
        <Gallery />
      </main>
      <JsonLd data={breadcrumbData([{ label: "Gallery", href: "/gallery/" }])} />
    </>
  );
}
