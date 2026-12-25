import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServicesPage from "@/components/ServicesPage";
import { SERVICE_PAGES } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ service: string }> };

/* Not separate pages: each service's address opens the Services page at that
   section, and search engines are pointed to /services/. */
const META: Record<string, { title: string; description: string }> = {
  "sell-equipment": {
    title: "Sell Your Used Oilfield Equipment | Q-Resources",
    description: "Sell used slickline, E-Line and oilfield equipment through Q-Resources. We list it, market it worldwide and represent you to interested buyers.",
  },
  "find-equipment": {
    title: "Find Used Oilfield Equipment | Q-Resources",
    description: "Need a unit that is not listed? Q-Resources searches its network of oilfield suppliers and sellers and helps you procure the right equipment.",
  },
  "project-management": {
    title: "Oilfield Project Management | Q-Resources",
    description: "Project management from Q-Resources, backed by 25+ years of project management experience and ISO 9001, 14001 and 45001 auditing.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service } = await params;
  return META[service] ? pageMeta({ ...META[service], path: "/services/" }) : {};
}

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.values(SERVICE_PAGES).map((service) => ({ service }));
}

export default async function Page({ params }: Props) {
  const { service } = await params;
  const id = Object.keys(SERVICE_PAGES).find((k) => SERVICE_PAGES[k] === service);
  if (!id) notFound();
  return <ServicesPage section={id} />;
}
