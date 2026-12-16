import type { Metadata } from "next";
import Listing from "@/components/Listing";
import EquipmentHero from "@/components/EquipmentHero";

export const metadata: Metadata = { title: "All Equipment — Quantum Resource Facilius" };

export default function AllEquipmentPage() {
  return (
    <main>
      <section className="block list-page">
        <div className="wrap">
          <EquipmentHero />
          <Listing scope="all" sidebar />
        </div>
      </section>
    </main>
  );
}
