import type { Metadata } from "next";
import { ProductScreen } from "@/components/ProductView";
import { LIVE } from "@/lib/live";

export const metadata: Metadata = {
  title: "Equipment | Quantum Resource Facilius",
  /* served under many addresses, so it names none as its own */
  ...(LIVE ? { alternates: { canonical: null } } : {}),
};

/* Product page for listings added in the admin panel after the last build.
   Apache serves this page for /equipment/<slug>/ when no pre-built page
   exists (public/.htaccess); it reads the slug from the address. */
export default function EquipmentView() {
  return <ProductScreen />;
}
