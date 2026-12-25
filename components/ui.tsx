"use client";

import { useCallback, useEffect, useState, type AnchorHTMLAttributes, type ElementType, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONTACT_FORM_URL, serviceUrl } from "@/lib/data";
import { useSite } from "./SiteContext";

const reducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Fade-and-rise once when the element scrolls into view (CSS: .rv / .rv.in).
   Reduced motion or no IntersectionObserver shows it at once; a 5s safety
   net makes sure nothing stays hidden. Returns a ref callback + "in" flag. */
export function useReveal(): [(node: Element | null) => void, boolean] {
  const [node, setNode] = useState<Element | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!node || shown) return;
    if (reducedMotion() || !("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -4% 0px" },
    );
    io.observe(node);
    const safety = window.setTimeout(() => setShown(true), 5000);
    return () => {
      io.disconnect();
      window.clearTimeout(safety);
    };
  }, [node, shown]);

  const ref = useCallback((n: Element | null) => setNode(n), []);
  return [ref, shown];
}

export const rvClass = (base: string, shown: boolean) => `${base ? base + " " : ""}rv${shown ? " in" : ""}`;

/* Any element that reveals on scroll: <Reveal as="div" className="sec-head">…</Reveal> */
export function Reveal({
  as: Tag = "div",
  className = "",
  children,
  ...rest
}: { as?: ElementType; className?: string; children?: ReactNode } & Record<string, unknown>) {
  const [ref, shown] = useReveal();
  return (
    <Tag ref={ref} className={rvClass(className, shown)} {...rest}>
      {children}
    </Tag>
  );
}

/* A link to a section of a page. The address stays the page's own, without
   "#id": on the same page it scrolls there; from another page it opens that
   page first and SiteChrome scrolls to the section (takeSection). */
let waiting: { page: string; id: string } | null = null;
export function takeSection(pathname: string) {
  const id = waiting?.page === pathname ? waiting.id : "";
  waiting = null;
  return id;
}

export function SectionLink({
  page,
  section,
  onClick,
  ...rest
}: { page?: string; section: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const pathname = usePathname();
  const to = page ?? pathname;
  return (
    <Link
      {...rest}
      href={to}
      onClick={(e) => {
        onClick?.(e);
        /* a new tab or window opens the page as usual */
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const here = to === pathname || (to === "/services/" && pathname.startsWith(to));
        const el = here ? document.getElementById(section) : null;
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else waiting = { page: to, id: section };
      }}
    />
  );
}

/* A link to one service. Its address (/services/sell-equipment/) opens the
   Services page at that section; already on that page, it scrolls there. */
export function ServiceLink({ id, onClick, ...rest }: { id: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "id">) {
  const pathname = usePathname();
  const to = serviceUrl(id);
  return (
    <Link
      {...rest}
      href={to}
      onClick={(e) => {
        onClick?.(e);
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const el = pathname.startsWith("/services/") ? document.getElementById(id) : null;
        if (!el) return;
        e.preventDefault();
        window.history.replaceState(null, "", to);
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    />
  );
}

/* Link to the request form on the Contact page, from any page. It presets
   "I want to" and, for a product, the details box. */
export function IntentLink({
  intent,
  details,
  cat,
  onClick,
  ...rest
}: { intent: string; details?: string; cat?: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const { presetIntent } = useSite();
  return (
    <Link
      {...rest}
      href={CONTACT_FORM_URL}
      onClick={(e) => {
        presetIntent(intent, details, cat);
        onClick?.(e);
      }}
    />
  );
}

/* Text that follows the selected language. */
export function T({ k }: { k: string }) {
  const { t } = useSite();
  return <>{t(k)}</>;
}

/* A big figure such as "25+", with a little space before the plus. */
export function Figure({ n }: { n: string }) {
  if (!n.endsWith("+")) return <>{n}</>;
  return (
    <>
      {n.slice(0, -1)}
      <i className="plus">+</i>
    </>
  );
}

/* The site's arrow: used in every round orange prev/next button */
export function Arrow({ dir = "right" }: { dir?: "left" | "right" }) {
  return (
    <svg className="arrow-ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d={dir === "left" ? "M19 12H6M11 6l-6 6 6 6" : "M5 12h13M13 6l6 6-6 6"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
