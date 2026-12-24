"use client";

import Link from "next/link";
import { categoryUrl } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import CatIcon from "./CatIcon";
import { Arrow, IntentLink } from "./ui";

/* Equipment Q can source besides Slickline and E-Line. "cat" is the matching
   category page, when the site has one. */
const EQUIPMENT: { name: string; icon: string; cat?: string }[] = [
  { name: "Pressure Control Equipment (PCE)", icon: "pce", cat: "pce" },
  { name: "Cased Hole Equipment", icon: "cased-hole", cat: "e-line-cased-hole" },
  { name: "Open Hole Equipment", icon: "open-hole" },
  { name: "Coiled Tubing Equipment", icon: "coiled-tubing", cat: "coiled-tubing" },
  { name: "Swab Rigs", icon: "swab-rigs", cat: "swab-rigs" },
  { name: "Downhole Tooling", icon: "downhole-tooling", cat: "downhole-tooling" },
  { name: "Frac Equipment", icon: "frac" },
  { name: "Workover Rigs", icon: "workover" },
  { name: "Drilling Rigs", icon: "drilling" },
  { name: "Hot Oil Units", icon: "hot-oil" },
  { name: "Pump Hoists", icon: "pump-hoists" },
  { name: "Oilfield Support Equipment", icon: "support-equipment", cat: "support-equipment" },
  { name: "Support Vehicles", icon: "vehicles" },
];

/* A category links to its listings only while something in it is available
   (from the CMS). Everything else opens the request form with the equipment
   already written in, so nothing here reads as stock Q does not have. */
export default function SourcingList() {
  const { products } = useCatalog();
  const inStock = (cat?: string) => !!cat && products.some((p) => !p.sold && p.categories.includes(cat));
  return (
    <ul className="svp-more">
      {EQUIPMENT.map((e) => {
        const listed = inStock(e.cat);
        const inner = (
          <>
            <CatIcon cat={e.icon} />
            <span className="svp-more-name">{e.name}</span>
            <span className="svp-more-go">
              {listed ? "View listings" : "Request"} <Arrow />
            </span>
          </>
        );
        return (
          <li key={e.name}>
            {listed && e.cat ? (
              <Link href={categoryUrl(e.cat)}>{inner}</Link>
            ) : (
              <IntentLink intent="Buy equipment" cat={e.cat} details={`Looking for: ${e.name}`}>
                {inner}
              </IntentLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}
