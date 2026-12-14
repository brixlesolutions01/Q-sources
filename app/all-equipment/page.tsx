import type { Metadata } from "next";
import Listing from "@/components/Listing";
import PageHead from "@/components/PageHead";
import { ITEMS } from "@/lib/data";

export const metadata: Metadata = { title: "All Equipment — Quantum Resource Facilius" };

export default function AllEquipmentPage() {
  return (
    <main>
      <PageHead title="All Equipment" crumbs={[{ href: "/all-equipment/", label: "All Equipment" }]} />
      <section className="block list-page">
        <div className="wrap">
          <Listing items={ITEMS} withCategory />
        </div>
      </section>
    </main>
  );
}
