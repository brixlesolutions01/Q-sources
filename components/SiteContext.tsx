"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { translatePage } from "@/lib/translate";
import { CATEGORIES } from "@/lib/data";
import { I18N, RTL_LANGS, type Dict } from "@/lib/i18n";

export type Status = "all" | "available" | "sold";
export type Intent = "Buy equipment" | "Sell equipment" | "Project management";

export type FormState = {
  intent: string;
  category: string;
  details: string;
  name: string;
  company: string;
  email: string;
  phone: string;
};

type Site = {
  /* language */
  lang: string;
  langReady: boolean;
  setLang: (lang: string) => void;
  t: (key: string) => string;
  catLabel: (key: string) => string;
  /* inventory filters */
  cat: string;
  status: Status;
  q: string;
  expanded: boolean;
  setCat: (cat: string) => void;
  setStatus: (s: Status) => void;
  setQ: (q: string) => void;
  setExpanded: (v: boolean) => void;
  resetFilters: () => void;
  goCategory: (cat: string) => void;
  /* header menus */
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  megaOpen: boolean;
  setMegaOpen: (v: boolean) => void;
  /* contact form */
  form: FormState;
  setForm: (patch: Partial<FormState>) => void;
  presetIntent: (intent: string, details?: string, cat?: string) => void;
};

const SiteCtx = createContext<Site | null>(null);

export function useSite() {
  const s = useContext(SiteCtx);
  if (!s) throw new Error("useSite must be used inside <SiteProvider>");
  return s;
}

/* A saved choice wins; otherwise the browser's two-letter language code; else English. */
function detectLang() {
  try {
    const saved = localStorage.getItem("q-lang");
    if (saved && I18N[saved]) return saved;
  } catch {}
  const code = (navigator.language || "en").toLowerCase().slice(0, 2);
  return I18N[code] ? code : "en";
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState("en");
  const [langReady, setLangReady] = useState(false);
  const [cat, setCatState] = useState("all");
  const [status, setStatusState] = useState<Status>("all");
  const [q, setQState] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [form, setFormState] = useState<FormState>({
    intent: "Buy equipment",
    category: CATEGORIES[0].label,
    details: "",
    name: "",
    company: "",
    email: "",
    phone: "",
  });

  const applyLang = useCallback((next: string, save: boolean) => {
    if (!I18N[next]) next = "en";
    setLangState(next);
    document.documentElement.lang = next;
    document.documentElement.dir = RTL_LANGS.includes(next) ? "rtl" : "ltr";
    /* the whole page is translated by Google; our text stays English underneath */
    translatePage(next, save);
    if (save) {
      try {
        localStorage.setItem("q-lang", next);
      } catch {}
    }
  }, []);

  useEffect(() => {
    applyLang(detectLang(), false);
    setLangReady(true);
  }, [applyLang]);

  /* the page is written in English and Google translates all of it, so our own
     phrase list stays English (mixing the two would make Google re-translate
     already-translated words) */
  const dict: Dict = I18N.en;
  const t = useCallback((key: string) => dict[key] || I18N.en[key] || key, [dict]);
  const catLabel = useCallback(
    (key: string) => CATEGORIES.find((c) => c.key === key)?.label || key,
    [],
  );

  const setCat = useCallback((c: string) => {
    setCatState(c);
    setExpanded(false);
  }, []);
  const setStatus = useCallback((s: Status) => {
    setStatusState(s);
    setExpanded(false);
  }, []);
  const setQ = useCallback((v: string) => {
    setQState(v);
    setExpanded(false);
  }, []);
  const resetFilters = useCallback(() => {
    setCatState("all");
    setStatusState("all");
    setQState("");
    setExpanded(false);
  }, []);

  /* pick a category anywhere on the page: filter the yard and scroll to it */
  const goCategory = useCallback(
    (c: string) => {
      setMobileOpen(false);
      setMegaOpen(false);
      setCat(c);
      document.getElementById("yard")?.scrollIntoView({ behavior: "smooth" });
    },
    [setCat],
  );

  const setForm = useCallback((patch: Partial<FormState>) => setFormState((f) => ({ ...f, ...patch })), []);

  /* every call to action presets the form's "I want to"; a product's Enquire Now
     also names the product in the details box. Text the visitor typed there is
     kept: only an empty box, or one still holding the last preset, changes. */
  const lastPreset = useRef("");
  const presetIntent = useCallback((intent: string, details = "", cat?: string) => {
    const prev = lastPreset.current;
    lastPreset.current = details;
    /* a product's Enquire Now also picks its category in the form */
    const category = CATEGORIES.find((c) => c.key === cat)?.label;
    setFormState((f) => ({ ...f, intent, ...(category ? { category } : {}), details: !f.details || f.details === prev ? details : f.details }));
  }, []);

  const value = useMemo<Site>(
    () => ({
      lang,
      langReady,
      setLang: (l: string) => applyLang(l, true),
      t,
      catLabel,
      cat,
      status,
      q,
      expanded,
      setCat,
      setStatus,
      setQ,
      setExpanded,
      resetFilters,
      goCategory,
      mobileOpen,
      setMobileOpen,
      megaOpen,
      setMegaOpen,
      form,
      setForm,
      presetIntent,
    }),
    [lang, langReady, applyLang, t, catLabel, cat, status, q, expanded, setCat, setStatus, setQ, resetFilters, goCategory, mobileOpen, megaOpen, form, setForm, presetIntent],
  );

  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>;
}
