import type { Metadata } from "next";
import Forward from "@/components/Forward";

export const metadata: Metadata = { title: "Companies for Sale | Quantum Resource Facilius" };

/* Companies for Sale is now a category on All Equipment: this old address sends visitors there. */
export default function CompaniesPage() {
  return <Forward to="/all-equipment/?cat=companies-for-sale" label="Companies for Sale" />;
}
