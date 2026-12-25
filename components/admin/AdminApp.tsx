"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import { COMPANIES_KEY, productUrl, type Product } from "@/lib/data";
import { productMeta } from "@/lib/seo";
import { sized } from "@/lib/img";
import { productSections, QTY } from "@/lib/productSections";
import { ApiError, api, type AdminCategory, type AdminProduct, type Message, type ProductInput, type Seo } from "./api";
import { cleanHtml } from "@/lib/sanitize";
import RichText from "./RichText";
import { ConfirmProvider, useConfirm } from "./Dialog";
import CategoryManager from "./Categories";
import GalleryManager from "./Gallery";
import Messages from "./Messages";

/* ============ Admin panel: log in, then manage the products ============ */

/* Two addresses: /login/ shows the log-in screen, /admin/ the panel.
   Logged in on /login/ goes to /admin/; logged out on /admin/ goes to /login/. */
const LOGIN_PATH = "/login/";
const PANEL_PATH = "/admin/";

export default function AdminApp({ page }: { page: "login" | "panel" }) {
  const [admin, setAdmin] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [setupError, setSetupError] = useState("");

  useEffect(() => {
    api
      .me()
      .then((r) => setAdmin(r.admin?.username ?? null))
      .catch((e: ApiError) => setSetupError(e.message))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (checking || setupError) return;
    if (page === "login" && admin) window.location.replace(PANEL_PATH);
    if (page === "panel" && !admin) window.location.replace(LOGIN_PATH);
  }, [checking, setupError, admin, page]);

  if (checking) return <div className="adm-shell" />;
  if (setupError && !admin)
    return (
      <div className="adm-shell adm-center">
        <div className="adm-card">
          <h1>Log in</h1>
          <p className="adm-err">{setupError}</p>
          <p>
            If the CMS has not been set up yet, open <a href="/api/install.php">/api/install.php</a>.
          </p>
        </div>
      </div>
    );
  if (page === "login") return admin ? <div className="adm-shell" /> : <Login onIn={() => window.location.assign(PANEL_PATH)} />;
  if (!admin) return <div className="adm-shell" />;
  return (
    <ConfirmProvider>
      <Dashboard admin={admin} onOut={() => setAdmin(null)} />
    </ConfirmProvider>
  );
}

/* ---------- login ---------- */

function Login({ onIn }: { onIn: (name: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api.login(username.trim(), password);
      onIn(r.admin.username);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-shell adm-center">
      <form className="adm-card" onSubmit={submit}>
        <div className="adm-brand">
          <img className="adm-logo" src="/assets/images/q-resources-logo.webp" alt="" width={44} height={44} />
          <span className="adm-bname">
            <span>Quantum Resource</span>
            <span>Facilius</span>
          </span>
        </div>
        <h1 className="adm-login-title">Log in</h1>
        <label className="adm-field">
          <span>Email or username</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" inputMode="email" required autoFocus />
        </label>
        <label className="adm-field">
          <span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        {error ? <p className="adm-err">{error}</p> : null}
        <button className="adm-btn primary wide" type="submit" disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
    </div>
  );
}

/* ---------- product list ---------- */

type View = { mode: "list" } | { mode: "edit"; product: AdminProduct | null } | { mode: "password" };

const catName = (cats: AdminCategory[], key: string) => cats.find((c) => c.key === key)?.label ?? key;

function Dashboard({ admin, onOut }: { admin: string; onOut: () => void }) {
  const confirm = useConfirm();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  /* after a save: the page where the product can be seen */
  const [seeUrl, setSeeUrl] = useState("");
  const [view, setView] = useState<View>({ mode: "list" });
  /* a form opens at its top; closing it goes back to the product it was about */
  const lastId = useRef(0);
  useEffect(() => {
    if (view.mode === "edit") {
      lastId.current = view.product?.id ?? 0;
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (view.mode === "list" && lastId.current) {
      document.getElementById(`adm-p-${lastId.current}`)?.scrollIntoView({ block: "center", behavior: "instant" });
      lastId.current = 0;
    } else window.scrollTo({ top: 0, behavior: "instant" });
  }, [view]);
  /* which part of the site is being managed */
  const [section, setSection] = useState<"products" | "categories" | "gallery" | "messages">("products");
  const [cats, setCats] = useState<AdminCategory[]>([]);
  /* requests from the contact form, loaded at once so the tab can show how many are new */
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const unread = messages.filter((m) => !m.seen).length;
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");

  /* an open form with changes that are not saved yet: ask before leaving it */
  const dirty = useRef(false);
  const onDirty = useCallback((d: boolean) => {
    dirty.current = d;
  }, []);
  const leave = async (go: () => void) => {
    if (
      dirty.current &&
      !(await confirm({
        title: "Leave without saving?",
        message: <p>Your changes on this page are not saved yet.</p>,
        confirmLabel: "Leave without saving",
        cancelLabel: "Keep editing",
        danger: true,
      }))
    )
      return;
    dirty.current = false;
    go();
  };
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  /* a 401 anywhere means the session ended: back to the login screen */
  const handle = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) onOut();
      else setError((e as Error).message);
    },
    [onOut],
  );

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([api.list(), api.categories.list()]);
      setProducts(p.products);
      setCats(c.categories);
      setError("");
    } catch (e) {
      handle(e);
    } finally {
      setLoading(false);
    }
  }, [handle]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api.messages
      .list()
      .then((r) => setMessages(r.items), handle)
      .finally(() => setMessagesLoading(false));
  }, [handle, section]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(
      () => {
        setNotice("");
        setSeeUrl("");
      },
      seeUrl ? 10000 : 4000,
    );
    return () => window.clearTimeout(t);
  }, [notice, seeUrl]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === "live" && !p.published) return false;
      if (filter === "hidden" && p.published) return false;
      if (filter === "featured" && !p.featured) return false;
      if (filter !== "all" && !["live", "hidden", "featured"].includes(filter) && !p.categories.includes(filter)) return false;
      if (needle && !`${p.title} ${p.sku} ${p.price}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [products, q, filter]);

  /* dir: -1 / 1 moves one place; "first" moves it to the top */
  const move = async (p: AdminProduct, dir: -1 | 1 | "first") => {
    const i = products.findIndex((x) => x.id === p.id);
    const j = dir === "first" ? 0 : i + dir;
    if (j < 0 || j >= products.length || i === j) return;
    const next = [...products];
    next.splice(i, 1);
    next.splice(j, 0, p);
    setProducts(next);
    try {
      await api.order(next.map((x) => x.id));
    } catch (e) {
      handle(e);
      load();
    }
  };

  const remove = async (p: AdminProduct) => {
    const ok = await confirm({
      title: "Delete product",
      message: (
        <>
          <p>
            Delete <b>{p.title}</b>?
          </p>
          <p>It will be removed from the website and its page will stop working. This cannot be undone.</p>
        </>
      ),
      confirmLabel: "Delete product",
      danger: true,
    });
    if (!ok) return;
    try {
      await api.remove(p.id);
      setProducts((list) => list.filter((x) => x.id !== p.id));
      setNotice(`Deleted "${p.title}".`);
    } catch (e) {
      handle(e);
    }
  };

  const toggle = async (p: AdminProduct, field: "published" | "featured" | "sold") => {
    const { id, slug, sort, updated_at, ...input } = p;
    void slug;
    void sort;
    void updated_at;
    try {
      const r = await api.update(id, { ...input, [field]: !p[field] });
      setProducts((list) => list.map((x) => (x.id === id ? r.product : x)));
    } catch (e) {
      handle(e);
    }
  };

  const saved = (p: AdminProduct, isNew: boolean) => {
    setProducts((list) => (isNew ? [p, ...list] : list.map((x) => (x.id === p.id ? p : x))));
    dirty.current = false;
    lastId.current = p.id;
    setView({ mode: "list" });
    setSeeUrl(p.published ? productUrl(p.slug) : "");
    setNotice(isNew ? `Added "${p.title}". It is ${p.published ? "now on the website" : "saved but hidden"}.` : `Saved "${p.title}". The website updates within a few seconds.`);
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      onOut();
    }
  };

  return (
    <div className="adm-shell">
      <header className="adm-top">
        <div className="adm-brand">
          <img className="adm-logo" src="/assets/images/q-resources-logo.webp" alt="" width={44} height={44} />
          <span className="adm-bname">
            <span>Quantum Resource</span>
            <span>Facilius</span>
          </span>
          <span className="adm-tagpill">Admin</span>
        </div>
        <nav className="adm-topnav">
          <a href="/" target="_blank" rel="noopener">
            View website ↗
          </a>
          <button type="button" onClick={() => leave(() => setView({ mode: "password" }))}>
            Change password
          </button>
          <button type="button" onClick={() => leave(logout)}>
            Log out ({admin})
          </button>
        </nav>
      </header>

      <main className="adm-main">
        {view.mode !== "password" ? (
          <nav className="adm-sections" aria-label="Manage">
            {(
              [
                ["products", "Products"],
                ["categories", "Categories"],
                ["gallery", "Gallery"],
                ["messages", unread ? `Messages (${unread})` : "Messages"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={section === k ? "on" : ""}
                aria-current={section === k ? "page" : undefined}
                onClick={() =>
                  leave(() => {
                    setSection(k);
                    setView({ mode: "list" });
                    setError("");
                  })
                }
              >
                {label}
              </button>
            ))}
          </nav>
        ) : null}
        {/* saved / deleted / error messages pop up in the corner, in the admin's own style */}
        <div className="adm-toasts">
          {notice ? (
            <div className="adm-toast ok" role="status" key={"n" + notice}>
              <span className="adm-toast-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <p>
                {notice}
                {seeUrl ? (
                  <a href={seeUrl} target="_blank" rel="noopener">
                    See it on the website ↗
                  </a>
                ) : null}
              </p>
              <button type="button" className="adm-toast-x" aria-label="Close message" onClick={() => setNotice("")}>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ) : null}
          {error ? (
            <div className="adm-toast bad" role="alert" key={"e" + error}>
              <span className="adm-toast-ico" aria-hidden="true">!</span>
              <p>{error}</p>
              <button type="button" className="adm-toast-x" aria-label="Close message" onClick={() => setError("")}>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ) : null}
        </div>

        {view.mode === "password" ? (
          <PasswordForm onDone={() => setView({ mode: "list" })} onError={handle} onNotice={setNotice} />
        ) : section === "categories" ? (
          <CategoryManager
            items={cats}
            loading={loading}
            setItems={setCats}
            products={products}
            onError={handle}
            onNotice={(text, url = "") => {
              setError("");
              setSeeUrl(url);
              setNotice(text);
            }}
            onDirty={onDirty}
            leave={leave}
          />
        ) : section === "gallery" ? (
          <GalleryManager onError={handle} onNotice={setNotice} onDirty={onDirty} leave={leave} />
        ) : section === "messages" ? (
          <Messages items={messages} loading={messagesLoading} setItems={setMessages} onError={handle} onNotice={setNotice} />
        ) : view.mode === "edit" ? (
          <Editor product={view.product} cats={cats} onCancel={() => leave(() => setView({ mode: "list" }))} onSaved={saved} onError={handle} onDirty={onDirty} />
        ) : (
          <>
            <div className="adm-bar">
              <h1>Products</h1>
              <button className="adm-btn primary" type="button" onClick={() => setView({ mode: "edit", product: null })}>
                + Add product
              </button>
            </div>
            <div className="adm-filters">
              <input type="search" placeholder="Search title, SKU or price" value={q} onChange={(e) => setQ(e.target.value)} />
              <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">
                <option value="all">All products ({products.length})</option>
                <option value="live">On the website</option>
                <option value="hidden">Hidden</option>
                <option value="featured">Featured on home page</option>
                {cats.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <p className="adm-muted">Loading…</p>
            ) : shown.length === 0 ? (
              <p className="adm-muted">No products match.</p>
            ) : (
              <ul className="adm-list">
                {shown.map((p) => {
                  const canMove = filter === "all" && !q;
                  return (
                    <li key={p.id} id={`adm-p-${p.id}`} className={p.published ? "" : "is-hidden"}>
                      <span className="adm-thumb">{p.images[0] ? <img src={sized(p.images[0], 200)} alt="" loading="lazy" /> : null}</span>
                      <span className="adm-info">
                        <b>{p.title}</b>
                        <small>{p.categories.map((k) => catName(cats, k)).join(" · ") || "No category"}</small>
                        <span className="adm-tags">
                          <button type="button" className={`adm-chip ${p.published ? "on" : ""}`} onClick={() => toggle(p, "published")} title="Show or hide on the website">
                            {p.published ? "On website" : "Hidden"}
                          </button>
                          <button type="button" className={`adm-chip ${p.sold ? "sold" : "on"}`} onClick={() => toggle(p, "sold")} title="Mark available or sold">
                            {p.sold ? "Sold" : "Available"}
                          </button>
                          <button type="button" className={`adm-chip ${p.featured ? "star" : ""}`} onClick={() => toggle(p, "featured")} title="Show in Featured Equipment on the home page">
                            {p.featured ? "★ Featured" : "☆ Feature"}
                          </button>
                          {p.price ? <span className="adm-price">{p.price}</span> : null}
                        </span>
                      </span>
                      <span className="adm-actions">
                        {canMove ? (
                          <>
                            <button type="button" className="adm-icon" aria-label="Move to the top" title="Move to the top" onClick={() => move(p, "first")}>
                              ⤒
                            </button>
                            <button type="button" className="adm-icon" aria-label="Move up" onClick={() => move(p, -1)}>
                              ↑
                            </button>
                            <button type="button" className="adm-icon" aria-label="Move down" onClick={() => move(p, 1)}>
                              ↓
                            </button>
                          </>
                        ) : null}
                        {p.published ? (
                          <a className="adm-btn" href={productUrl(p.slug)} target="_blank" rel="noopener">
                            View
                          </a>
                        ) : null}
                        <button type="button" className="adm-btn" onClick={() => setView({ mode: "edit", product: p })}>
                          Edit
                        </button>
                        <button type="button" className="adm-btn danger" onClick={() => remove(p)}>
                          Delete
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            {filter !== "all" || q ? <p className="adm-muted">Clear the search and filter to change the order with ⤒ ↑ ↓.</p> : null}
          </>
        )}
      </main>
    </div>
  );
}

/* ---------- add / edit form ---------- */

const EMPTY: AdminProduct = {
  id: 0,
  slug: "",
  title: "",
  sku: "",
  price: "",
  was: "",
  sold: false,
  published: true,
  featured: false,
  categories: [],
  summary: [],
  description: [],
  description_html: "",
  meta_title: "",
  meta_description: "",
  seo: { enabled: false, focus_keyword: "", canonical: "", og_title: "", og_description: "", og_image: "" },
  tags: [],
  images: [],
  image_alts: [],
  specs: [],
  sort: 0,
  updated_at: "",
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/* imported listings have plain paragraphs: shown in the editor as <p>s */
const startHtml = (p: AdminProduct) => p.description_html || p.description.map((l) => `<p>${esc(l)}</p>`).join("");
/* what the address part becomes (same rule as the API) */
const toSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/^.*\/(?:all-)?equipment\//, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
const plain = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

function Counter({ n, max }: { n: number; max: number }) {
  return (
    <small className={`adm-count${n > max ? " over" : ""}`}>
      {n} / {max}
    </small>
  );
}

function Editor({
  product,
  cats,
  onCancel,
  onSaved,
  onError,
  onDirty,
}: {
  product: AdminProduct | null;
  cats: AdminCategory[];
  onCancel: () => void;
  onSaved: (p: AdminProduct, isNew: boolean) => void;
  onError: (e: unknown) => void;
  onDirty: (dirty: boolean) => void;
}) {
  const confirm = useConfirm();
  const start = product ?? EMPTY;
  const [f, setF] = useState({
    title: start.title,
    slug: start.slug,
    sku: start.sku,
    price: start.price,
    was: start.was,
    sold: start.sold,
    published: start.published,
    featured: start.featured,
    categories: start.categories,
    summary: start.summary.join("\n"),
    html: startHtml(start),
    meta_title: start.meta_title,
    meta_description: start.meta_description,
    seo: { ...EMPTY.seo, ...start.seo },
    tags: start.tags.join(", "),
    photos: start.images.map((url, i) => ({ url, alt: start.image_alts[i] ?? "" })),
    /* saved as the "Quantity" spec, but edited in its own box beside the SKU */
    quantity: productSections(start as unknown as Product).quantity,
    specs: (start.specs ?? []).filter((x) => !QTY.test(x.label.trim())).map((x) => ({ ...x })),
  });
  /* the form as it was opened, to know if something changed */
  const [opened] = useState(() => JSON.stringify(f));
  const changed = JSON.stringify(f) !== opened;
  useEffect(() => {
    onDirty(changed);
    return () => onDirty(false);
  }, [changed, onDirty]);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [formError, setFormError] = useState("");
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const setSeo = <K extends keyof Seo>(k: K, v: Seo[K]) => setF((x) => ({ ...x, seo: { ...x.seo, [k]: v } }));

  const toggleCat = (key: string) => set("categories", f.categories.includes(key) ? f.categories.filter((c) => c !== key) : [...f.categories, key]);

  const addFiles = async (list: File[]) => {
    if (!list.length) return;
    setFormError("");
    setUploading((n) => n + list.length);
    for (const file of list) {
      try {
        const r = await api.upload(file, "photo", f.title);
        setF((x) => ({ ...x, photos: [...x.photos, { url: r.url, alt: "" }] }));
      } catch (e) {
        setFormError(`${file.name}: ${(e as Error).message}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const moveImg = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= f.photos.length) return;
    const next = [...f.photos];
    [next[i], next[j]] = [next[j], next[i]];
    set("photos", next);
  };
  const makeMain = (i: number) => set("photos", [f.photos[i], ...f.photos.filter((_, k) => k !== i)]);
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes("Files");
  const dropPhotos = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    addFiles(Array.from(e.dataTransfer.files));
  };
  const setAlt = (i: number, alt: string) => set("photos", f.photos.map((ph, k) => (k === i ? { ...ph, alt } : ph)));

  /* technical specs: rows of a name and a value */
  const setSpec = (i: number, k: "label" | "value", v: string) => set("specs", f.specs.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const moveSpec = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= f.specs.length) return;
    const next = [...f.specs];
    [next[i], next[j]] = [next[j], next[i]];
    set("specs", next);
  };
  /* the specs the website reads from the summary and description today */
  const readSpecs = () => {
    const paragraphs = f.html.split(/<\/(?:p|li|h[2-4])>|<br\s*\/?>/i).map(plain).filter(Boolean);
    const draft = { title: f.title, price: f.price, summary: f.summary.split("\n"), description: paragraphs, specs: [] } as unknown as Product;
    const sec = productSections(draft);
    return sec.specs;
  };
  const found = f.specs.length ? [] : readSpecs();

  /* what the URL, title and description will be on the website */
  const slugNow = toSlug(f.slug) || toSlug(f.title) || "…";
  const seoNow = productMeta(
    { slug: slugNow, title: f.title.trim() || "Product title", sku: f.sku, sold: f.sold, summary: f.summary.split("\n"), seo: { enabled: true }, meta_title: f.meta_title, meta_description: f.meta_description },
    [],
  );
  const seoTitle = seoNow.title;
  const seoDesc = seoNow.description;
  /* the SEO checklist */
  const kw = f.seo.focus_keyword.trim().toLowerCase();
  const has = (text: string) => !!kw && text.toLowerCase().includes(kw);
  const kwSlug = toSlug(kw);
  const words = plain(f.html).split(" ").filter(Boolean).length;
  const mt = (f.meta_title.trim() || f.title.trim()).length;
  const md = f.meta_description.trim().length;
  const checks = [
    { ok: !!kw, label: "Focus keyword is set" },
    { ok: mt >= 30 && mt <= 60, label: `Meta title is 30–60 characters (now ${mt})` },
    { ok: md >= 70 && md <= 160, label: `Meta description is 70–160 characters (now ${md})` },
    { ok: has(f.meta_title || f.title), label: "Focus keyword is in the meta title" },
    { ok: has(f.meta_description), label: "Focus keyword is in the meta description" },
    { ok: !!kwSlug && slugNow.includes(kwSlug), label: "Focus keyword is in the page address (URL)" },
    { ok: has(plain(f.html)), label: "Focus keyword is in the description" },
    { ok: words >= 100, label: `Description has at least 100 words (now ${words})` },
    { ok: /<h[23]>/.test(f.html), label: "Description has a heading (H2 or H3)" },
    { ok: f.photos.length > 0, label: "Product has at least one photo" },
    { ok: f.photos.length > 0 && f.photos.every((ph) => ph.alt.trim()), label: "Every photo has alt text" },
    { ok: f.photos.some((ph) => has(ph.alt)), label: "Focus keyword is in a photo’s alt text" },
  ];
  /* where the product shows on the website with the choices made now */
  const company = f.categories.includes(COMPANIES_KEY);
  const shownCats = cats.filter((c) => c.published && f.categories.includes(c.key));
  const photo = f.photos.length > 0;
  const places: { ok: boolean; text: string }[] = !f.published
    ? [{ ok: false, text: "Nowhere yet: it is saved but hidden" }]
    : [
        !f.categories.length
          ? { ok: false, text: "Choose a category" }
          : { ok: true, text: `All Equipment${shownCats.length ? `, under ${shownCats.map((c) => c.label).join(", ")}` : ""}` },
        ...(f.categories.length && !shownCats.length ? [{ ok: false, text: "Its category is hidden, so it is not in the menus" }] : []),
        { ok: true, text: "Its own product page" },
        ...(company
          ? []
          : [photo ? { ok: true, text: f.sold ? "Gallery, under Previously Handled Equipment" : "Gallery, under Equipment in Focus" } : { ok: false, text: "Gallery: add a photo first" }]),
        ...(f.featured ? [photo ? { ok: true, text: "Home page, in the featured equipment" } : { ok: false, text: "Home page: add a photo first" }] : []),
      ];
  const slugChanged = !!product && toSlug(f.slug) !== product.slug && toSlug(f.slug) !== "";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!f.title.trim()) return setFormError("Please enter a title.");
    if (f.categories.length === 0) return setFormError("Please choose at least one category.");
    if (uploading) return setFormError("Please wait until the photos finish uploading.");
    if (
      slugChanged &&
      !(await confirm({
        title: "Change page address",
        message: (
          <>
            <p>The product page will move to:</p>
            <p className="adm-modal-code">/all-equipment/{toSlug(f.slug)}/</p>
            <p>The old address /all-equipment/{product?.slug}/ will stop working, so links to it elsewhere will break.</p>
          </>
        ),
        confirmLabel: "Change address",
      }))
    )
      return;
    const input: ProductInput = {
      title: f.title,
      slug: toSlug(f.slug) || undefined,
      sku: f.sku,
      price: f.price,
      was: f.was,
      sold: f.sold,
      published: f.published,
      featured: f.featured,
      categories: f.categories,
      summary: f.summary.split("\n"),
      /* the editor's text replaces the old plain paragraphs */
      description: [],
      description_html: cleanHtml(f.html),
      meta_title: f.meta_title,
      meta_description: f.meta_description,
      seo: f.seo,
      tags: f.tags.split(","),
      images: f.photos.map((ph) => ph.url),
      image_alts: f.photos.map((ph) => ph.alt),
      specs: f.specs.map((x) => ({ label: x.label.trim(), value: x.value.trim() })).filter((x) => x.label && x.value),
    };
    /* the Quantity box wins over a "Quantity" row typed in the specs */
    const quantity = f.quantity.trim();
    if (quantity) input.specs = [{ label: "Quantity", value: quantity }, ...input.specs.filter((x) => !QTY.test(x.label))];
    setBusy(true);
    try {
      const r = product ? await api.update(product.id, input) : await api.create(input);
      onSaved(r.product, !product);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onError(err);
      else setFormError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="adm-editor" onSubmit={submit}>
      <div className="adm-bar">
        <h1>{product ? "Edit product" : "Add product"}</h1>
        <div className="adm-bar-btns">
          <button type="button" className="adm-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="adm-btn primary" disabled={busy || uploading > 0}>
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      <div className="adm-grid">
        <section className="adm-panel">
          <label className="adm-field">
            <span>Title *</span>
            <input value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Cased Hole Truck – 2015 Kenworth T800" required />
          </label>
          <div className="adm-row2">
            <label className="adm-field">
              <span>Price</span>
              <input value={f.price} onChange={(e) => set("price", e.target.value)} placeholder="$225,000" />
            </label>
            <label className="adm-field">
              <span>Old price (shown crossed out)</span>
              <input value={f.was} onChange={(e) => set("was", e.target.value)} placeholder="$265,000" />
            </label>
            <label className="adm-field">
              <span>SKU</span>
              <input value={f.sku} onChange={(e) => set("sku", e.target.value)} />
            </label>
            <label className="adm-field">
              <span>Quantity</span>
              <input value={f.quantity} onChange={(e) => set("quantity", e.target.value)} placeholder="1" inputMode="numeric" maxLength={20} />
            </label>
          </div>
          <label className="adm-field">
            <span>Summary — one per line. Until specs are entered below, lines written as “Name: value” are shown as spec rows.</span>
            <textarea rows={8} value={f.summary} onChange={(e) => set("summary", e.target.value)} placeholder={"Cased Hole Truck\nVIN: 1XKDD49X…\nMiles: 63,785\nHours: 8,128"} />
          </label>
          <div className="adm-field">
            <span>Technical specs — shown as rows on the product page, in this order.</span>
            {f.specs.length ? (
              <ul className="adm-specs">
                {f.specs.map((x, i) => (
                  <li key={i}>
                    <input value={x.label} onChange={(e) => setSpec(i, "label", e.target.value)} placeholder="Name, e.g. Cable" aria-label={`Spec ${i + 1} name`} maxLength={60} />
                    <input value={x.value} onChange={(e) => setSpec(i, "value", e.target.value)} placeholder="Value, e.g. 17,000 ft of 5/16”" aria-label={`Spec ${i + 1} value`} maxLength={300} />
                    <span className="adm-spec-ctl">
                      <button type="button" aria-label="Move up" onClick={() => moveSpec(i, -1)} disabled={i === 0}>
                        ↑
                      </button>
                      <button type="button" aria-label="Move down" onClick={() => moveSpec(i, 1)} disabled={i === f.specs.length - 1}>
                        ↓
                      </button>
                      <button type="button" aria-label="Remove spec" onClick={() => set("specs", f.specs.filter((_, k) => k !== i))}>
                        ✕
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <small className="adm-hint">
                No specs entered: the website reads them from the summary and description
                {found.length ? ` (${found.length} found now). Use “Fill from the text” to edit them here.` : "."}
              </small>
            )}
            <div className="adm-spec-btns">
              <button type="button" className="adm-btn" onClick={() => set("specs", [...f.specs, { label: "", value: "" }])}>
                + Add spec
              </button>
              {!f.specs.length && found.length ? (
                <button type="button" className="adm-btn" onClick={() => set("specs", found.map((x) => ({ ...x })))}>
                  Fill from the text
                </button>
              ) : null}
            </div>
          </div>
          <div className="adm-field">
            <span>Description</span>
            <RichText value={f.html} onChange={(html) => set("html", html)} />
          </div>
          {/* rarely needed, so closed until opened */}
          <details className="adm-more">
            <summary>More options: page address and tags</summary>
            <label className="adm-field">
              <span>Page address (URL)</span>
              <span className="adm-url">
                <em>/all-equipment/</em>
                <input value={f.slug} onChange={(e) => set("slug", e.target.value)} placeholder={toSlug(f.title) || "made-from-the-title"} />
                <em>/</em>
              </span>
              <small className="adm-hint">
                Leave empty to make it from the title. Only letters, numbers and dashes: it will be <b>/all-equipment/{slugNow}/</b>
                {slugChanged ? ". The old address will stop working." : ""}
              </small>
            </label>
            <label className="adm-field">
              <span>Tags, separated by commas</span>
              <input value={f.tags} onChange={(e) => set("tags", e.target.value)} />
            </label>
          </details>
        </section>

        <div className="adm-side">
          <section className="adm-panel">
            <fieldset className="adm-fieldset">
              <legend>Category * (choose one or more)</legend>
              {cats.map((c) => (
                <label key={c.key} className="adm-check">
                  <input type="checkbox" checked={f.categories.includes(c.key)} onChange={() => toggleCat(c.key)} />
                  <span>
                    {c.label}
                    {c.published ? "" : " (hidden)"}
                  </span>
                </label>
              ))}
              <small className="adm-hint">Add or rename categories in the Categories section.</small>
            </fieldset>

            <fieldset className="adm-fieldset">
              <legend>Status</legend>
              <label className="adm-check">
                <input type="radio" name="sold" checked={!f.sold} onChange={() => set("sold", false)} />
                <span>Available</span>
              </label>
              <label className="adm-check">
                <input type="radio" name="sold" checked={f.sold} onChange={() => set("sold", true)} />
                <span>Sold</span>
              </label>
            </fieldset>

            <fieldset className="adm-fieldset">
              <legend>On the website</legend>
              <label className="adm-check">
                <input type="checkbox" checked={f.published} onChange={(e) => set("published", e.target.checked)} />
                <span>Show this product on the website</span>
              </label>
              <label className="adm-check">
                <input type="checkbox" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} />
                <span>Feature it on the home page (needs a photo)</span>
              </label>
            </fieldset>
          </section>

          <section className="adm-panel adm-places" aria-live="polite">
            <h2>Where it will show</h2>
            <ul>
              {places.map((x) => (
                <li key={x.text} className={x.ok ? "ok" : ""}>
                  <span aria-hidden="true">{x.ok ? "✓" : "!"}</span> {x.text}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section
          className={`adm-panel adm-photos${dragOver ? " is-drop" : ""}`}
          onDragOver={(e) => {
            if (!hasFiles(e)) return;
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(false);
          }}
          onDrop={dropPhotos}
        >
          <div className="adm-photos-head">
            <h2>Photos</h2>
            <label className="adm-btn primary">
              {uploading ? `Uploading ${uploading}…` : "+ Upload photos"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                hidden
                onChange={(e) => {
                  addFiles(Array.from(e.target.files ?? []));
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <p className="adm-muted">Choose photos or drag them here from your computer. The first photo is the main one: press ★ on another photo to make it the main one, or ← → to change the order. Alt text describes the photo for search engines and screen readers; if empty, the product title is used.</p>
          {f.photos.length ? (
            <ul className="adm-imgs">
              {f.photos.map((ph, i) => (
                <li key={ph.url + i}>
                  <span className="adm-img">
                    <img src={sized(ph.url, 300)} alt={ph.alt || `Photo ${i + 1}`} loading="lazy" />
                    {i === 0 ? <span className="adm-main-tag">Main</span> : null}
                    <span className="adm-img-btns">
                      {i > 0 ? (
                        <button type="button" aria-label="Make this the main photo" title="Make this the main photo" onClick={() => makeMain(i)}>
                          ★
                        </button>
                      ) : null}
                      <button type="button" aria-label="Move left" onClick={() => moveImg(i, -1)} disabled={i === 0}>
                        ←
                      </button>
                      <button type="button" aria-label="Move right" onClick={() => moveImg(i, 1)} disabled={i === f.photos.length - 1}>
                        →
                      </button>
                      <button type="button" aria-label="Remove photo" onClick={() => set("photos", f.photos.filter((_, k) => k !== i))}>
                        ✕
                      </button>
                    </span>
                  </span>
                  <input className="adm-alt" value={ph.alt} onChange={(e) => setAlt(i, e.target.value)} placeholder="Alt text" aria-label={`Alt text for photo ${i + 1}`} maxLength={250} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="adm-muted">No photos yet.</p>
          )}
        </section>

        <section className="adm-panel adm-seo">
          <label className="adm-check adm-seo-toggle">
            <input type="checkbox" checked={f.seo.enabled} onChange={(e) => setSeo("enabled", e.target.checked)} />
            <span>
              <b>Set SEO for this product</b>
              <small>Meta title, meta description, focus keyword, canonical URL and social sharing. Leave unticked to use the product title and description.</small>
            </span>
          </label>

          {f.seo.enabled ? (
            <div className="adm-seo-body">
              <div className="adm-seo-fields">
                <label className="adm-field">
                  <span>Focus keyword</span>
                  <input value={f.seo.focus_keyword} onChange={(e) => setSeo("focus_keyword", e.target.value)} placeholder="e.g. cased hole truck for sale" />
                </label>
                <label className="adm-field">
                  <span className="adm-label-row">
                    Meta title <Counter n={f.meta_title.length} max={60} />
                  </span>
                  <input value={f.meta_title} onChange={(e) => set("meta_title", e.target.value)} placeholder={f.title || "Leave empty to use the product title"} />
                </label>
                <label className="adm-field">
                  <span className="adm-label-row">
                    Meta description <Counter n={f.meta_description.length} max={160} />
                  </span>
                  <textarea rows={3} value={f.meta_description} onChange={(e) => set("meta_description", e.target.value)} placeholder="Leave empty to make it from the name, SKU and details" />
                </label>
                <label className="adm-field">
                  <span>Canonical URL (optional)</span>
                  <input value={f.seo.canonical} onChange={(e) => setSeo("canonical", e.target.value)} placeholder="https://…  — only if this product’s main page is another address" />
                </label>

                <h3 className="adm-h3">Social sharing (Facebook, LinkedIn, WhatsApp)</h3>
                <label className="adm-field">
                  <span>Share title</span>
                  <input value={f.seo.og_title} onChange={(e) => setSeo("og_title", e.target.value)} placeholder="Leave empty to use the meta title" />
                </label>
                <label className="adm-field">
                  <span>Share description</span>
                  <textarea rows={2} value={f.seo.og_description} onChange={(e) => setSeo("og_description", e.target.value)} placeholder="Leave empty to use the meta description" />
                </label>
                <label className="adm-field">
                  <span>Share image</span>
                  <select value={f.seo.og_image} onChange={(e) => setSeo("og_image", e.target.value)}>
                    <option value="">Main photo</option>
                    {f.photos.map((ph, i) => (
                      <option key={ph.url + i} value={ph.url}>
                        Photo {i + 1}
                        {ph.alt ? ` — ${ph.alt}` : ""}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="adm-seo-side">
                <div className="adm-serp" aria-label="Google result preview">
                  <small>Google preview</small>
                  <small>q-resources.com › equipment › {slugNow}</small>
                  <b>{seoTitle}</b>
                  <p>{seoDesc || "—"}</p>
                </div>
                <div className="adm-checks" aria-label="SEO checklist">
                  <small>
                    SEO checklist — {checks.filter((c) => c.ok).length} of {checks.length} done
                  </small>
                  <ul>
                    {checks.map((c) => (
                      <li key={c.label} className={c.ok ? "ok" : ""}>
                        <span aria-hidden="true">{c.ok ? "✓" : "✗"}</span> {c.label}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </div>

      {formError ? <p className="adm-err">{formError}</p> : null}
      <div className="adm-bar-btns end">
        <button type="button" className="adm-btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="adm-btn primary" disabled={busy || uploading > 0}>
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}

/* ---------- change password ---------- */

function PasswordForm({ onDone, onError, onNotice }: { onDone: () => void; onError: (e: unknown) => void; onNotice: (s: string) => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg("");
    if (next.length < 10) return setMsg("The new password must be at least 10 characters.");
    if (next !== again) return setMsg("The two new passwords do not match.");
    setBusy(true);
    try {
      await api.password(current, next);
      onNotice("Password changed.");
      onDone();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onError(err);
      else setMsg((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="adm-card" onSubmit={submit}>
      <h1>Change password</h1>
      <label className="adm-field">
        <span>Current password</span>
        <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />
      </label>
      <label className="adm-field">
        <span>New password (at least 10 characters)</span>
        <input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" required />
      </label>
      <label className="adm-field">
        <span>New password again</span>
        <input type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" required />
      </label>
      {msg ? <p className="adm-err">{msg}</p> : null}
      <div className="adm-bar-btns">
        <button type="button" className="adm-btn" onClick={onDone}>
          Cancel
        </button>
        <button className="adm-btn primary" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Change password"}
        </button>
      </div>
    </form>
  );
}
