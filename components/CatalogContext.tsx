"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SEED_PRODUCTS, buildCatalog, type Catalog, type Product } from "@/lib/data";

/* Where the CMS API lives. Same site by default; NEXT_PUBLIC_API_BASE can
   point `next dev` at a separately running PHP server. */
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "/api";

/* how often an open page checks for changes made in the admin panel */
const REFRESH_MS = 15000;

type CatalogState = Catalog & { loaded: boolean; live: boolean };

const Ctx = createContext<CatalogState | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [loaded, setLoaded] = useState(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let stop = false;
    let last = "";
    const load = async () => {
      try {
        const res = await fetch(`${API_BASE}/products.php`, { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const text = await res.text();
        const data = JSON.parse(text) as { products?: Product[] };
        if (!stop && Array.isArray(data.products) && text !== last) {
          last = text;
          setProducts(data.products);
        }
        if (!stop) setLive(true);
      } catch {
        /* no API (local `next dev`, or the CMS is not set up yet): keep the seed list */
      } finally {
        if (!stop) setLoaded(true);
      }
    };
    load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stop = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const value = useMemo(() => ({ ...buildCatalog(products), loaded, live }), [products, loaded, live]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalog(): CatalogState {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCatalog must be used inside CatalogProvider");
  return c;
}
