import type { Metadata } from "next";
import EquipmentView from "@/components/EquipmentView";

export const metadata: Metadata = { title: "Equipment | Quantum Resource Facilius" };

/* Page for products and categories added in the admin panel after the last
   build. Apache serves it for /all-equipment/<address>/ when no pre-built page
   exists (public/.htaccess); it reads the address. */
export default EquipmentView;
