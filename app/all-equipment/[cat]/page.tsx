import { notFound } from "next/navigation";
import Listing from "@/components/Listing";
import EquipmentHero from "@/components/EquipmentHero";
import EquipmentCta from "@/components/EquipmentCta";
import { AE_FILTERS, categoryOf, COMPANIES_KEY, COMPANIES_LABEL } from "@/lib/data";

type Props = { params: Promise<{ cat: string }> };

const labelOf = (key: string) => (key === COMPANIES_KEY ? COMPANIES_LABEL : categoryOf(key)?.label);

export function generateStaticParams() {
  return AE_FILTERS.map((cat) => ({ cat }));
}

/* the same title and description as /all-equipment/, as the page does not
   change when a category is picked there */
export { metadata } from "../page";

/* All Equipment with one category picked: the same page as /all-equipment/
   (same title, text and breadcrumb), its list starting on that category. */
export default async function AllEquipmentCategoryPage({ params }: Props) {
  const { cat } = await params;
  if (!labelOf(cat)) notFound();
  return (
    <main>
      <section className="block list-page">
        <div className="wrap">
          <EquipmentHero />
          <Listing scope="all" sidebar initialCat={cat} />
          <EquipmentCta />
        </div>
      </section>
    </main>
  );
}
