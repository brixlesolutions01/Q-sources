"use client";

import { useEffect, useRef, useState } from "react";
import { SERVICE_PAGES } from "@/lib/data";
import { SectionLink, ServiceLink } from "./ui";

/* Services page: a bar of section links that sticks under the header while
   the page scrolls, and underlines the section being read. It also keeps
   --head on <html> set to the header's height: the bar sticks there, and
   sections scroll to just below the header and the bar (globals.css). */
export default function ServicesNav({ items, start }: { items: { id: string; label: string }[]; start?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");
  const key = items.map((i) => i.id).join("|");

  useEffect(() => {
    const ids = key.split("|");
    const root = document.documentElement;
    let raf = 0;
    const measure = () => {
      const head = document.querySelector<HTMLElement>("header.site")?.offsetHeight ?? 0;
      if (head) root.style.setProperty("--head", `${head}px`);
    };
    /* the section being read: the last one whose top has passed the bar */
    const check = () => {
      raf = 0;
      const line = (ref.current?.getBoundingClientRect().bottom ?? 120) + 24;
      let cur = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) cur = id;
      }
      setActive(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [key]);

  /* opened at one service's address: start at its section */
  useEffect(() => {
    if (start) document.getElementById(start)?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [start]);

  /* keep the underlined link in view when the bar scrolls sideways (phones) */
  useEffect(() => {
    const bar = ref.current;
    const link = active ? bar?.querySelector<HTMLElement>(`a[data-section="${active}"]`) : null;
    if (!bar || !link) return;
    const left = link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2;
    bar.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [active]);

  return (
    <nav className="svp-nav" aria-label="On this page" ref={ref}>
      <div className="wrap">
        {items.map((i) => {
          const on = active === i.id;
          const props = { "data-section": i.id, className: on ? "on" : undefined, "aria-current": on ? ("true" as const) : undefined };
          return SERVICE_PAGES[i.id] ? (
            <ServiceLink key={i.id} id={i.id} {...props}>
              {i.label}
            </ServiceLink>
          ) : (
            <SectionLink key={i.id} page="/services/" section={i.id} {...props}>
              {i.label}
            </SectionLink>
          );
        })}
      </div>
    </nav>
  );
}
