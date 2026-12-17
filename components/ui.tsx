"use client";

import { useCallback, useEffect, useState, type AnchorHTMLAttributes, type ElementType, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONTACT_FORM_URL } from "@/lib/data";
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

/* Jump to a section of the same page without putting "#id" in the address. */
export function scrollToId(e: { preventDefault: () => void }, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* Link to the request form. It presets "I want to" and, for a product, the
   details box and category. On the home page it scrolls to the form at the
   bottom; elsewhere it opens the form on the Contact page. */
export function IntentLink({
  intent,
  details,
  cat,
  onClick,
  ...rest
}: { intent: string; details?: string; cat?: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const { presetIntent } = useSite();
  const onHome = usePathname() === "/";
  return (
    <Link
      {...rest}
      href={onHome ? "#contact" : CONTACT_FORM_URL}
      onClick={(e) => {
        presetIntent(intent, details, cat);
        if (onHome) scrollToId(e, "contact");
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
