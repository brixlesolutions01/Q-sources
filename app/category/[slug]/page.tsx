import type { Metadata } from "next";
import Forward from "@/components/Forward";
import { ALL_CATEGORY_CHOICES, allEquipmentUrl } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

/* every category that ever had a /category/ page, so old links still work */
export function generateStaticParams() {
  return ALL_CATEGORY_CHOICES.map((c) => ({ slug: c.key }));
}

export const metadata: Metadata = { title: "All Equipment | Quantum Resource Facilius" };

/* A category's address is now /all-equipment/<key>/ (All Equipment with that
   category picked): this old address sends visitors there. A category that is
   hidden for now opens All Equipment. */
export default async function OldCategoryPage({ params }: Props) {
  const { slug } = await params;
  const label = ALL_CATEGORY_CHOICES.find((c) => c.key === slug)?.label ?? "All Equipment";
  return <Forward to={allEquipmentUrl(slug)} label={label} />;
}
