import Link from "next/link";
import type { ReactNode } from "react";

/* Dark title band at the top of every inner page. The last breadcrumb is
   the page you are on (shown in orange), unless "here" is false. */
export default function PageHead({
  title,
  crumbs = [],
  here = true,
  keep = false,
  children,
}: {
  title: string;
  crumbs?: { href: string; label: string }[];
  here?: boolean;
  /* keep: a product name, left untranslated (also in the breadcrumb) */
  keep?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className="page-head">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          {crumbs.map((c, i) => (
            <span key={c.href}>
              <span aria-hidden="true"> / </span>
              <Link href={c.href} aria-current={here && i === crumbs.length - 1 ? "page" : undefined} translate={keep && i === crumbs.length - 1 ? "no" : undefined}>
                {c.label}
              </Link>
            </span>
          ))}
        </nav>
        <h1 translate={keep ? "no" : undefined}>{title}</h1>
        {children}
      </div>
    </section>
  );
}
