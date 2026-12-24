import EquipmentCta from "./EquipmentCta";
import EquipmentHero from "./EquipmentHero";
import Listing from "./Listing";

/* All Equipment, each category and Companies for Sale: one design; the
   address decides which category shows (useCategory). */
export default function EquipmentPage() {
  return (
    <main>
      <section className="block list-page">
        <div className="wrap">
          <EquipmentHero />
          <Listing />
          <EquipmentCta />
        </div>
      </section>
    </main>
  );
}
