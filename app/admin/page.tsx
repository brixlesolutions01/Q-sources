import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";
import { HIDDEN_PAGE } from "@/lib/live";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Admin | Quantum Resource Facilius",
    description:
      "Website management for Quantum Resource Facilius staff.",
    path: null,
  }),
  ...HIDDEN_PAGE,
};

/* The CMS admin panel. Everything happens in the browser against the PHP
   API in /api/admin/; only a logged-in admin can see or change anything.
   Logged-out visitors are sent to /login/. */
export default function AdminPage() {
  return <AdminApp page="panel" />;
}
