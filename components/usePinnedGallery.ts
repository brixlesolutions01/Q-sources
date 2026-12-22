import { useEffect, type RefObject } from "react";

/* On wide screens the product photos stay pinned under the header while the
   details beside them scroll (globals.css). This measures, for the panel in
   gridRef:
     --stick     where the photo stops: just under the header
     --main-max  the tallest the photo can be, so it and what sits under it
                 (film strip, enquiry box) fit in the window
   and, on every screen size, --head on <html>: the sticky header's height
   (the jump bar sticks under it; sections scroll to just below both)
   Phones and tablets show the photos above the details, unpinned. */

const GAP = 18; /* space between the header and the pinned photo, and at the bottom */

export function usePinnedGallery(gridRef: RefObject<HTMLDivElement | null>, key: string) {
  useEffect(() => {
    const grid = gridRef.current;
    const gallery = grid?.querySelector<HTMLElement>(".pd-gallery");
    const main = gallery?.querySelector<HTMLElement>(".pd-main");
    if (!grid || !gallery || !main) return;
    const wide = window.matchMedia("(min-width:1021px)");

    const root = document.documentElement;
    const measure = () => {
      const head = document.querySelector<HTMLElement>("header.site")?.offsetHeight ?? 0;
      if (head) root.style.setProperty("--head", `${head}px`);
      if (!wide.matches) {
        grid.style.removeProperty("--stick");
        grid.style.removeProperty("--main-max");
        return;
      }
      const stick = head + GAP;
      const pad = getComputedStyle(gallery);
      /* everything under the photo, inside the gallery's padding */
      const under = gallery.offsetHeight - main.offsetHeight - parseFloat(pad.paddingTop) - parseFloat(pad.paddingBottom);
      const max = `${Math.max(260, Math.floor(window.innerHeight - stick - GAP - under))}px`;
      grid.style.setProperty("--stick", `${stick}px`);
      if (grid.style.getPropertyValue("--main-max") !== max) grid.style.setProperty("--main-max", max);
    };

    measure();
    /* the film strip and the enquiry box get their height once fonts and photos load */
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    ro?.observe(gallery);
    window.addEventListener("resize", measure);
    wide.addEventListener("change", measure);
    return () => {
      root.style.removeProperty("--head");
      ro?.disconnect();
      window.removeEventListener("resize", measure);
      wide.removeEventListener("change", measure);
    };
  }, [gridRef, key]);
}
