import type { Metadata } from "next";
import { ProductScreen } from "@/components/ProductView";

export const metadata: Metadata = { title: "Equipment | Quantum Resource Facilius" };

/* Product page for listings added in the admin panel after the last build.
   Apache serves this page for /all-equipment/<slug>/ when no pre-built page
   exists (public/.htaccess); it reads the slug from the address. */
export default function EquipmentView() {
  return <ProductScreen />;
}
