import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Listing from "@/components/Listing";
import PageHead from "@/components/PageHead";
import { CATEGORIES, categoryOf, itemsIn } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.key }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = categoryOf((await params).slug);
  return { title: `${c?.label ?? "Category"} — Quantum Resource Facilius` };
}

/* One page per menu category. Categories with no listings on the live
   site (Coiled Tubing, PCE) stay empty. */
export default async function CategoryPage({ params }: Props) {
  const c = categoryOf((await params).slug);
  if (!c) notFound();
  return (
    <main>
      <PageHead title={c.label} crumbs={[{ href: "/all-equipment/", label: "All Equipment" }, { href: `/category/${c.key}/`, label: c.label }]} />
      <section className="block list-page">
        <div className="wrap">
          <Listing items={itemsIn(c.key)} />
        </div>
      </section>
    </main>
  );
}
