import type { Metadata } from "next";
import { ProductScreen } from "@/components/ProductView";
import { SEED_SLUGS } from "@/lib/data";
import seed from "@/public/api/seed.json";

type Props = { params: Promise<{ slug: string }> };

/* Pages for the starting listings are pre-built; listings added later in
   the admin panel open through /equipment-view/ (see public/.htaccess). */
export function generateStaticParams() {
  return SEED_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const p = seed.products.find((x) => x.slug === slug);
  return { title: `${p?.title ?? "Equipment"} — Quantum Resource Facilius` };
}

export default async function ProductPage({ params }: Props) {
  return <ProductScreen slug={(await params).slug} />;
}
