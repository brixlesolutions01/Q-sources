import { useEffect, useRef, type RefObject } from "react";

/* A sideways swipe on a laptop touchpad (or a sideways mouse wheel) over the
   element calls onSwipe once: 1 for the next photo, -1 for the previous.
   One swipe is one step: after a step, the rest of that swipe (the touchpad
   keeps sending it for a moment) is ignored until it stops. */
export function useWheelSwipe(ref: RefObject<HTMLElement | null>, onSwipe: (dir: 1 | -1) => void, enabled = true) {
  const cb = useRef(onSwipe);
  useEffect(() => {
    cb.current = onSwipe;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let sum = 0;
    let locked = false;
    let quiet = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      /* no sideways page scroll, and no browser back/forward gesture */
      e.preventDefault();
      window.clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        sum = 0;
        locked = false;
      }, 220);
      if (locked) return;
      sum += e.deltaMode === 1 ? e.deltaX * 32 : e.deltaX;
      if (Math.abs(sum) > 50) {
        const rtl = getComputedStyle(el).direction === "rtl";
        cb.current((sum > 0) !== rtl ? 1 : -1);
        sum = 0;
        locked = true;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(quiet);
    };
  }, [ref, enabled]);
}
