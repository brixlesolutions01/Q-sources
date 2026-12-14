import Link from "next/link";
import type { ReactNode } from "react";

/* Dark title band at the top of every inner page. */
export default function PageHead({
  title,
  crumbs = [],
  children,
}: {
  title: string;
  crumbs?: { href: string; label: string }[];
  children?: ReactNode;
}) {
  return (
    <section className="page-head">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          {crumbs.map((c) => (
            <span key={c.href}>
              <span aria-hidden="true"> / </span>
              <Link href={c.href}>{c.label}</Link>
            </span>
          ))}
        </nav>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}
