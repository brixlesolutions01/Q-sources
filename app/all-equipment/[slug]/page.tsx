import type { Metadata } from "next";
import EquipmentPage from "@/components/EquipmentPage";
import JsonLd from "@/components/JsonLd";
import { ProductScreen } from "@/components/ProductView";
import { DEFAULT_CATEGORIES, SEED_PRODUCTS, categoryUrl, productUrl } from "@/lib/data";
import { breadcrumbData } from "@/lib/schema";
import { categoryMeta, pageMeta, productMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

const categoryOf = (slug: string) => DEFAULT_CATEGORIES.find((c) => c.key === slug);

export const dynamicParams = false;

/* /all-equipment/<category>/ and /all-equipment/<product>/. Products and
   categories added later in the admin panel open through /equipment-view/ (see public/.htaccess). */
export function generateStaticParams() {
  return [...DEFAULT_CATEGORIES.map((c) => c.key), ...SEED_PRODUCTS.map((p) => p.slug)].map((slug) => ({ slug }));
}

/* each category and product has its own title and description, so search engines can tell them apart */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = categoryOf(slug);
  /* a category without listings shows All Equipment, so that is its one address */
  const empty = !SEED_PRODUCTS.some((p) => p.categories.includes(slug));
  if (cat) return pageMeta({ ...categoryMeta(slug, cat.label), path: categoryUrl(empty ? "all" : slug) });
  const p = SEED_PRODUCTS.find((x) => x.slug === slug);
  return p ? pageMeta({ ...productMeta(p, SEED_PRODUCTS), path: productUrl(slug), image: p.images[0] }) : {};
}

export default async function EquipmentSlugPage({ params }: Props) {
  const { slug } = await params;
  const cat = categoryOf(slug);
  if (!cat) return <ProductScreen slug={slug} />;
  return (
    <>
      <EquipmentPage />
      <JsonLd data={breadcrumbData([{ label: "All Equipment", href: "/all-equipment/" }, { label: cat.label, href: categoryUrl(slug) }])} />
    </>
  );
}
