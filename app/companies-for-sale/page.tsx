import type { Metadata } from "next";
import Listing from "@/components/Listing";
import PageHead from "@/components/PageHead";
import { COMPANIES_KEY } from "@/lib/data";

export const metadata: Metadata = { title: "Companies for Sale — Quantum Resource Facilius" };

export default function CompaniesPage() {
  return (
    <main>
      <PageHead title="Companies for Sale" crumbs={[{ href: "/companies-for-sale/", label: "Companies for Sale" }]} />
      <section className="block list-page">
        <div className="wrap">
          <Listing scope={COMPANIES_KEY} />
        </div>
      </section>
    </main>
  );
}
