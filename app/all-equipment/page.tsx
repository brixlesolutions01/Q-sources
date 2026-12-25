import type { Metadata } from "next";
import EquipmentPage from "@/components/EquipmentPage";
import { categoryMeta, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ ...categoryMeta("all", ""), path: "/all-equipment/" });

export default EquipmentPage;
