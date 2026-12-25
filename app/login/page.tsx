import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Login | Quantum Resource Facilius",
  description:
    "Staff login for the Quantum Resource Facilius website.",
  path: null,
});

/* The log-in screen (opened by its address, /login/; the website has no link to it). After logging in
   you are taken to the panel at /admin/. */
export default function LoginPage() {
  return <AdminApp page="login" />;
}
