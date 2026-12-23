import type { Metadata } from "next";
import ServicesPage from "@/components/ServicesPage";

export const metadata: Metadata = {
  title: "Oilfield Equipment Brokerage & Sourcing Services | Q-Resources",
  description:
    "Sell or source used oilfield equipment with Q-Resources. Specializing in slickline and E-Line equipment, brokerage, and project management services.",
};

export default function Page() {
  return <ServicesPage />;
}
