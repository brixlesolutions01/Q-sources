import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EquipmentPage from "@/components/EquipmentPage";
import { AE_FILTERS, categoryOf, COMPANIES_KEY, COMPANIES_LABEL } from "@/lib/data";

type Props = { params: Promise<{ cat: string }> };

const labelOf = (key: string) => (key === COMPANIES_KEY ? COMPANIES_LABEL : categoryOf(key)?.label);

export const dynamicParams = false;

export function generateStaticParams() {
  return AE_FILTERS.map((cat) => ({ cat }));
}

/* each category has its own title, so search engines can tell them apart */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${labelOf((await params).cat) ?? "All Equipment"} | Quantum Resource Facilius` };
}

/* All Equipment showing one category. The old addresses, /category/<key>/ and
   /companies-for-sale/, forward here (public/.htaccess). */
export default async function CategoryPage({ params }: Props) {
  if (!labelOf((await params).cat)) notFound();
  return <EquipmentPage />;
}
