import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EquipmentPage from "@/components/EquipmentPage";
import { CATEGORIES, categoryOf } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.key }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = categoryOf((await params).slug);
  return { title: `${c?.label ?? "Category"} | Quantum Resource Facilius` };
}

/* One page per menu category: All Equipment showing that category. */
export default async function CategoryPage({ params }: Props) {
  if (!categoryOf((await params).slug)) notFound();
  return <EquipmentPage />;
}
