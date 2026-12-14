import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import ProductView from "@/components/ProductView";
import { PRODUCTS, getProduct } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return { title: `${p?.title ?? "Equipment"} — Quantum Resource Facilius` };
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  return (
    <main>
      <PageHead title={p.title} crumbs={[{ href: "/all-equipment/", label: "All Equipment" }, { href: `/equipment/${p.slug}/`, label: p.title }]} />
      <ProductView p={p} />
    </main>
  );
}
