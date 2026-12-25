import type { Metadata } from "next";
import EquipmentPage from "@/components/EquipmentPage";
import JsonLd from "@/components/JsonLd";
import { breadcrumbData } from "@/lib/schema";
import { categoryMeta, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ ...categoryMeta("all", ""), path: "/all-equipment/" });

export default function AllEquipmentPage() {
  return (
    <>
      <EquipmentPage />
      <JsonLd data={breadcrumbData([{ label: "All Equipment", href: "/all-equipment/" }])} />
    </>
  );
}
