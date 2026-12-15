import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";

export const metadata: Metadata = { title: "Login — Quantum Resource Facilius" };

/* The log-in screen (the site's Login button opens it). After logging in
   you are taken to the panel at /admin/. */
export default function LoginPage() {
  return <AdminApp page="login" />;
}
