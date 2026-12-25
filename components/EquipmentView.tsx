"use client";

import { useEffect, useState } from "react";
import { useCatalog } from "./CatalogContext";
import EquipmentPage from "./EquipmentPage";
import { ProductScreen } from "./ProductView";

/* An address added in the admin panel after the last build: a category's page
   or a product's page, read from /all-equipment/<address>/. */
export default function EquipmentView() {
  const { categories } = useCatalog();
  const [key, setKey] = useState("");
  useEffect(() => setKey(window.location.pathname.match(/^\/all-equipment\/([^/]+)/)?.[1] ?? ""), []);
  return categories.some((c) => c.key === key) ? <EquipmentPage /> : <ProductScreen />;
}
