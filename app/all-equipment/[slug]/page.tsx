import type { Metadata } from "next";
import EquipmentPage from "@/components/EquipmentPage";
import { ProductScreen } from "@/components/ProductView";
import { AE_FILTERS, categoryOf, COMPANIES_KEY, COMPANIES_LABEL, SEED_SLUGS } from "@/lib/data";
import seed from "@/public/api/seed.json";

type Props = { params: Promise<{ slug: string }> };

const isCategory = (slug: string) => AE_FILTERS.includes(slug);
const labelOf = (key: string) => (key === COMPANIES_KEY ? COMPANIES_LABEL : categoryOf(key)?.label);

export const dynamicParams = false;

/* /all-equipment/<category>/ and /all-equipment/<product>/. Products added later
   in the admin panel open through /equipment-view/ (see public/.htaccess). */
export function generateStaticParams() {
  return [...AE_FILTERS, ...SEED_SLUGS].map((slug) => ({ slug }));
}

/* each category and product has its own title, so search engines can tell them apart */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const name = isCategory(slug) ? labelOf(slug) : seed.products.find((x) => x.slug === slug)?.title;
  return { title: `${name ?? "All Equipment"} | Quantum Resource Facilius` };
}

export default async function EquipmentSlugPage({ params }: Props) {
  const { slug } = await params;
  return isCategory(slug) ? <EquipmentPage /> : <ProductScreen slug={slug} />;
}
