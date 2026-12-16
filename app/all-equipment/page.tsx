import type { Metadata } from "next";
import Listing from "@/components/Listing";
import EquipmentHero from "@/components/EquipmentHero";

export const metadata: Metadata = { title: "All Equipment — Quantum Resource Facilius" };

export default function AllEquipmentPage() {
  return (
    <main>
      <EquipmentHero />
      <section className="block list-page">
        <div className="wrap">
          <Listing scope="all" sidebar />
        </div>
      </section>
    </main>
  );
}
