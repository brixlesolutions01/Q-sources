import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServicesPage from "@/components/ServicesPage";
import { SERVICE_PAGES } from "@/lib/data";
import { metadata as services } from "../page";

type Props = { params: Promise<{ service: string }> };

/* Not separate pages: each service's address opens the Services page at that
   section, and search engines are pointed to /services/. */
export const metadata: Metadata = { ...services, alternates: { canonical: "/services/" } };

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
