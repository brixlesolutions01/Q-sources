import { useEffect, type RefObject } from "react";

/* The product page's one scroll animation (desktop). Everything is drawn from
   a single number, --p, that follows the scroll position:
     0 = the opening layout, 1 = photos a little smaller and pinned, details a
   little wider. The drawn value eases toward the scroll position over a few
   frames, so the steps of a mouse wheel do not show. Scrolling back up plays
   it in reverse. The photos stay pinned until the details end.
   Phones, tablets and reduced motion keep the plain layout (globals.css). */

const AFTER = 260; /* the change finishes this many px after the photos pin */
const LEAD = 300; /* and starts at most this many px before */
const GAP = 18; /* space between the header and the pinned photos */
const EASE_MS = 90; /* how closely the drawing follows the scroll */

export function useProductScroll(runRef: RefObject<HTMLDivElement | null>, key: string) {
  useEffect(() => {
    const run = runRef.current;
    const gallery = run?.querySelector<HTMLElement>(".pd-gallery");
    if (!run || !gallery) return;
    const wide = window.matchMedia("(min-width:1021px) and (prefers-reduced-motion:no-preference)");

    let live = false;
    let p = -1;
    let stick = 0;
    let lead = 0;
    let frame = 0;
    let last = 0;

    const setP = (v: number) => run.style.setProperty("--p", v.toFixed(4));

    const target = () => Math.min(1, Math.max(0, (stick + lead - run.getBoundingClientRect().top) / (lead + AFTER)));

    const show = (next: number) => {
      if (next === p) return;
      p = next;
      /* smoothstep: starts and ends gently */
      setP(p * p * (3 - 2 * p));
    };
    const step = (now: number) => {
      frame = 0;
      if (!live) return;
      const to = target();
      const dt = last ? Math.min(50, now - last) : 16;
      last = now;
      const next = p + (to - p) * (1 - Math.exp(-dt / EASE_MS));
      if (Math.abs(to - next) < 0.002) {
        last = 0;
        show(to);
      } else {
        show(next);
        frame = requestAnimationFrame(step);
      }
    };
    const draw = () => {
      if (live && !frame) frame = requestAnimationFrame(step);
    };

    const measure = () => {
      live = wide.matches;
      run.toggleAttribute("data-live", live);
      if (!live) {
        for (const v of ["--p", "--stick", "--main-max"]) run.style.removeProperty(v);
        p = -1;
        return;
      }
      const header = document.querySelector<HTMLElement>("header.site");
      stick = (header?.offsetHeight ?? 0) + GAP;
      const room = window.innerHeight - stick - GAP;
      const topDoc = run.getBoundingClientRect().top + window.scrollY;
      run.style.setProperty("--stick", `${stick}px`);
      const strip = gallery.querySelector<HTMLElement>(".pd-thumbs")?.offsetHeight ?? 0;
      run.style.setProperty("--main-max", `${Math.max(260, room - strip)}px`);

      lead = Math.max(0, Math.min(LEAD, topDoc - stick));
      p = -1;
      show(target());
    };

    measure();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", measure);
    wide.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", measure);
      wide.removeEventListener("change", measure);
    };
  }, [runRef, key]);
}
