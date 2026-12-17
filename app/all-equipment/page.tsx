import type { Metadata } from "next";
import Listing from "@/components/Listing";
import EquipmentHero from "@/components/EquipmentHero";
import EquipmentCta from "@/components/EquipmentCta";

export const metadata: Metadata = {
  title: "Used Oilfield Equipment for Sale — Quantum Resource Facilius",
  description:
    "Explore our inventory of used oilfield equipment, including slickline trucks, E-Line units, cased hole equipment, pressure control systems, downhole tooling and other well intervention equipment.",
};

export default function AllEquipmentPage() {
  return (
    <main>
      <section className="block list-page">
        <div className="wrap">
          <EquipmentHero />
          <Listing scope="all" sidebar />
          <EquipmentCta />
        </div>
      </section>
    </main>
  );
}
