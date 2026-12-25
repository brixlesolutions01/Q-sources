import type { Metadata } from "next";
import EquipmentView from "@/components/EquipmentView";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Equipment Details | Quantum Resource Facilius",
  description:
    "Photos, details and price of this used oilfield equipment listing from Quantum Resource Facilius.",
  path: null,
});

/* Page for products and categories added in the admin panel after the last
   build. Apache serves it for /all-equipment/<address>/ when no pre-built page
   exists (public/.htaccess); it reads the address. */
export default EquipmentView;
