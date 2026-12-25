import type { Metadata } from "next";
import EquipmentPage from "@/components/EquipmentPage";
import { ProductScreen } from "@/components/ProductView";
import { DEFAULT_CATEGORIES, SEED_SLUGS } from "@/lib/data";
import seed from "@/public/api/seed.json";

type Props = { params: Promise<{ slug: string }> };

const categoryOf = (slug: string) => DEFAULT_CATEGORIES.find((c) => c.key === slug);

export const dynamicParams = false;

/* /all-equipment/<category>/ and /all-equipment/<product>/. Products and
   categories added later in the admin panel open through /equipment-view/ (see public/.htaccess). */
export function generateStaticParams() {
  return [...DEFAULT_CATEGORIES.map((c) => c.key), ...SEED_SLUGS].map((slug) => ({ slug }));
}

/* each category and product has its own title, so search engines can tell them apart */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const name = categoryOf(slug)?.label ?? seed.products.find((x) => x.slug === slug)?.title;
  return { title: `${name ?? "All Equipment"} | Quantum Resource Facilius` };
}

export default async function EquipmentSlugPage({ params }: Props) {
  const { slug } = await params;
  return categoryOf(slug) ? <EquipmentPage /> : <ProductScreen slug={slug} />;
}
