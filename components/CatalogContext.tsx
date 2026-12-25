"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_CATEGORIES, SEED_PRODUCTS, buildCatalog, type Catalog, type Category, type Product } from "@/lib/data";

/* Where the CMS API lives. Same site by default; NEXT_PUBLIC_API_BASE can
   point `next dev` at a separately running PHP server. */
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "/api";

/* how often an open page checks for changes made in the admin panel */
const REFRESH_MS = 15000;

type CatalogState = Catalog & { loaded: boolean; live: boolean };

const Ctx = createContext<CatalogState | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [loaded, setLoaded] = useState(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let stop = false;
    let last = "";
    /* the tag of the list we have: the API answers 304 (no body) while it is
       still current. Only sent to our own server (a custom header would need
       CORS from a separate dev API). */
    let tag = "";
    const sameSite = API_BASE.startsWith("/");
    const load = async () => {
      try {
        const res = await fetch(`${API_BASE}/products.php`, { cache: "no-store", headers: sameSite && tag ? { "If-None-Match": tag } : undefined });
        if (res.status === 304) {
          if (!stop) setLive(true);
          return;
        }
        if (!res.ok) throw new Error(String(res.status));
        const text = await res.text();
        const data = JSON.parse(text) as { products?: Product[]; categories?: Category[] };
        /* only after the list was read whole: a cut-off reply must be asked for again */
        tag = res.headers.get("ETag") ?? "";
        if (!stop && Array.isArray(data.products) && text !== last) {
          last = text;
          setProducts(data.products);
          if (Array.isArray(data.categories)) setCategories(data.categories);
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

  const value = useMemo(() => ({ ...buildCatalog(products, categories), loaded, live }), [products, categories, loaded, live]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalog(): CatalogState {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCatalog must be used inside CatalogProvider");
  return c;
}
