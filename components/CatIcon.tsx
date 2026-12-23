import type { ReactNode } from "react";

/* Line icons for each equipment category (24×24, stroke = currentColor). */
const PATHS: Record<string, ReactNode> = {
  companies: (
    <>
      <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16" />
      <path d="M14 9h5a1 1 0 0 1 1 1v11" />
      <path d="M2 21h20" />
      <path d="M7.5 8h3M7.5 12h3M7.5 16h3" />
    </>
  ),
  /* slickline unit: a wire drum feeding over the mast sheave down the well */
  slickline: (
    <>
      <circle cx="6.5" cy="14.5" r="4" />
      <circle cx="6.5" cy="14.5" r="1.2" />
      <path d="M6.5 10.5L15.4 4.6" />
      <path d="M14 21l3-15 3 15" />
      <circle cx="17" cy="5" r="1.7" />
      <path d="M17 6.7v8.3" />
      <path d="M16.2 15h1.6v3h-1.6z" />
      <path d="M2 21h20" />
    </>
  ),
  /* e-line / cased hole: cable over a sheave, down the cased well to the tool */
  "e-line-cased-hole": (
    <>
      <circle cx="12" cy="5.5" r="2.5" />
      <path d="M12 8v7.5" />
      <path d="M10.6 15.5h2.8v4.5h-2.8z" />
      <path d="M8 11v10M16 11v10" />
      <path d="M4.5 11h15" />
    </>
  ),
  /* support equipment: a toolbox */
  "support-equipment": (
    <>
      <path d="M3 9h18v10H3z" />
      <path d="M9 9V6.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V9" />
      <path d="M3 13.5h18" />
      <path d="M11 12.5h2v2h-2z" />
    </>
  ),
  "cased-hole": (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21" />
    </>
  ),
  "open-hole": (
    <>
      <path d="M9.5 3h5v8L12 21l-2.5-10z" />
      <path d="M9.5 7.5h5M10.2 12h3.6" />
    </>
  ),
  "coiled-tubing": (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5.8" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  "swab-rigs": (
    <>
      <path d="M2 8h11v8H2z" />
      <path d="M13 11h4.5L21 14.5V16h-8" />
      <circle cx="6.5" cy="18" r="1.9" />
      <circle cx="16.5" cy="18" r="1.9" />
      <path d="M2 16h2.6M8.4 16h6.2M18.4 16H22" />
    </>
  ),
  "downhole-tooling": (
    <path d="M15.5 5.6a4.6 4.6 0 0 0-6.2 5.6L3 17.5V21h3.5l6.3-6.3a4.6 4.6 0 0 0 5.6-6.2l-3 3-2.5-.7-.7-2.5z" />
  ),
  pce: (
    <>
      <path d="M4 15a8 8 0 1 1 16 0" />
      <path d="M12 15l4.2-4.2" />
      <circle cx="12" cy="15" r="1.3" />
      <path d="M2.5 19.5h19" />
    </>
  ),
  frac: (
    <>
      <path d="M12 3.2s6.3 6.9 6.3 11.1a6.3 6.3 0 1 1-12.6 0C5.7 10.1 12 3.2 12 3.2z" />
      <path d="M9.3 14.5a2.8 2.8 0 0 0 2 3.4" />
    </>
  ),
  workover: (
    <>
      <path d="M9.5 21L12 3.5 14.5 21" />
      <path d="M7 21h10" />
      <path d="M10.3 14.5h3.4M11 9h2" />
    </>
  ),
  /* drilling rig: a derrick with its cross bracing over the bit */
  drilling: (
    <>
      <path d="M6 18L10.5 3h3L18 18" />
      <path d="M9 8h6M7.6 12.6h8.8M9 8l7.4 4.6M15 8l-7.4 4.6" />
      <path d="M3.5 18h17M12 18v3.5" />
    </>
  ),
  "hot-oil": (
    <>
      <path d="M10 13.6V5a2 2 0 1 1 4 0v8.6a4.2 4.2 0 1 1-4 0z" />
      <circle cx="12" cy="17.8" r="1.5" />
      <path d="M12 17.8V9" />
    </>
  ),
  "pump-hoists": (
    <>
      <path d="M3.5 3.5h17" />
      <path d="M12 3.5V9" />
      <path d="M12 9v2.2c0 2.8-4.6 3-4.6 6.3" />
    </>
  ),
  support: (
    <>
      <circle cx="12" cy="12" r="3.4" />
      <path d="M12 2.6v3.2M12 18.2v3.2M2.6 12h3.2M18.2 12h3.2M5.2 5.2l2.3 2.3M16.5 16.5l2.3 2.3M18.8 5.2l-2.3 2.3M7.5 16.5l-2.3 2.3" />
    </>
  ),
  vehicles: (
    <>
      <path d="M2.5 7.5h11V16h-11z" />
      <path d="M13.5 10.5h4l3.5 3.2V16h-7.5" />
      <circle cx="6.8" cy="18" r="1.9" />
      <circle cx="16.8" cy="18" r="1.9" />
      <path d="M2.5 16h2.4M8.7 16h6.2M18.7 16h2.8" />
    </>
  ),
};

export default function CatIcon({ cat }: { cat: string }) {
  const paths = PATHS[cat];
  if (!paths) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths}
    </svg>
  );
}
