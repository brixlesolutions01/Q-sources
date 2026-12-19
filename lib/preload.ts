import { useEffect, type RefObject } from "react";

/* Background photo loading: photos that appear only after a click, swipe or
   carousel scroll are fetched ahead, so they show at once instead of loading
   when asked for. Each address is fetched once per visit; the browser then
   keeps it (the server lets it cache photos for a week). */

const fetched = new Set<string>();
const held: HTMLImageElement[] = [];

export function preload(urls: (string | undefined | null)[]) {
  if (typeof window === "undefined") return;
  for (const src of urls) {
    if (!src || fetched.has(src)) continue;
    fetched.add(src);
    const im = new Image();
    im.decoding = "async";
    im.src = src;
    held.push(im);
  }
}

/* fetch `urls` once the element comes within about one screen of view, so a
   first visit is not slowed by photos far down the page */
export function usePreloadNear(ref: RefObject<HTMLElement | null>, urls: string[]) {
  const key = urls.filter(Boolean).join("|");
  useEffect(() => {
    const el = ref.current;
    if (!el || !key) return;
    const list = key.split("|");
    if (typeof IntersectionObserver === "undefined") {
      preload(list);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        preload(list);
      },
      { rootMargin: "1200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, key]);
}
