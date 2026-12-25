"use client";

import { useEffect, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { categoryUrl } from "@/lib/data";
import { srcSetFor, noCopies } from "@/lib/img";
import { api, type AdminCategory, type AdminProduct, type CategoryInput } from "./api";
import { useConfirm } from "./Dialog";

/* ============ Admin: equipment categories ============
   Add, rename, order, hide or delete a category and choose the photo of its
   home page card. The page address is made from the first name and never
   changes, so links keep working after a rename. */

type Props = {
  items: AdminCategory[];
  loading: boolean;
  setItems: Dispatch<SetStateAction<AdminCategory[]>>;
  /* to count what is in each category */
  products: AdminProduct[];
  onError: (e: unknown) => void;
  onNotice: (text: string, seeUrl?: string) => void;
  /* an open form tells the panel about unsaved changes; leave() asks before dropping them */
  onDirty: (dirty: boolean) => void;
  leave: (go: () => void) => void;
};

const inputOf = (c: AdminCategory): CategoryInput => ({ label: c.label, image: c.image, alt: c.alt, published: c.published });

export default function CategoryManager({ items, loading, setItems, products, onError, onNotice, onDirty, leave }: Props) {
  const confirm = useConfirm();
  const [editing, setEditing] = useState<AdminCategory | "new" | null>(null);
  /* braces: newer browsers return a promise from scrollTo, which React would take for a clean-up */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [editing]);

  const inside = (c: AdminCategory) => products.filter((p) => p.categories.includes(c.key));
  /* the website shows a category once a product in it is on the website */
  const live = (c: AdminCategory) => c.published && inside(c).some((p) => p.published);
  const movable = items.filter((c) => !c.fixed);

  const move = async (c: AdminCategory, dir: -1 | 1) => {
    const i = movable.findIndex((x) => x.id === c.id);
    const j = i + dir;
    if (j < 0 || j >= movable.length) return;
    const next = [...movable];
    [next[i], next[j]] = [next[j], next[i]];
    const before = items;
    const all = [...next, ...items.filter((x) => x.fixed)];
    setItems(all);
    try {
      await api.categories.order(all.map((x) => x.id));
    } catch (e) {
      setItems(before);
      onError(e);
    }
  };

  const toggle = async (c: AdminCategory) => {
    try {
      const { category } = await api.categories.update(c.id, { ...inputOf(c), published: !c.published });
      setItems((xs) => xs.map((x) => (x.id === c.id ? category : x)));
    } catch (e) {
      onError(e);
    }
  };

  const remove = async (c: AdminCategory) => {
    const n = inside(c).length;
    if (n)
      return onError(new Error(`${n === 1 ? "One product is" : `${n} products are`} in “${c.label}”. Move ${n === 1 ? "it" : "them"} to another category first, or hide the category instead.`));
    const ok = await confirm({
      title: "Delete category",
      message: (
        <>
          <p>
            Delete <b>{c.label}</b>?
          </p>
          <p>No product is in it. This cannot be undone.</p>
        </>
      ),
      confirmLabel: "Delete category",
      danger: true,
    });
    if (!ok) return;
    try {
      await api.categories.remove(c.id);
      setItems((xs) => xs.filter((x) => x.id !== c.id));
      onNotice(`Deleted "${c.label}".`);
    } catch (e) {
      onError(e);
    }
  };

  const saved = (c: AdminCategory, isNew: boolean) => {
    setItems((xs) => (isNew ? [...xs.filter((x) => !x.fixed), c, ...xs.filter((x) => x.fixed)] : xs.map((x) => (x.id === c.id ? c : x))));
    onDirty(false);
    setEditing(null);
    if (isNew) onNotice(`Added "${c.label}". It shows on the website once a product is in it: open a product and tick this category.`);
    else onNotice(`Saved "${c.label}". The website updates within a few seconds.`, live(c) ? categoryUrl(c.key) : "");
  };

  if (editing) return <CategoryEditor item={editing === "new" ? null : editing} onCancel={() => leave(() => setEditing(null))} onSaved={saved} onError={onError} onDirty={onDirty} />;

  return (
    <>
      <div className="adm-bar">
        <h1>Categories</h1>
        <button className="adm-btn primary" type="button" onClick={() => setEditing("new")}>
          + Add category
        </button>
      </div>
      <p className="adm-muted adm-gal-note">
        These show in the header and footer menus, on the home page, on All Equipment and in the contact form, in this order. A category with no products on the website stays out of sight until it has one.
      </p>
      {loading ? (
        <p className="adm-muted">Loading…</p>
      ) : (
        <ul className="adm-list">
          {items.map((c) => {
            const n = inside(c).length;
            const i = movable.indexOf(c);
            const photo = c.image || inside(c).find((p) => p.published && p.images.length)?.images[0];
            return (
              <li key={c.id} className={c.published ? "" : "is-hidden"}>
                <span className="adm-thumb">{photo ? <img src={photo} srcSet={srcSetFor(photo)} sizes="96px" data-src={photo} onError={noCopies} alt="" loading="lazy" /> : null}</span>
                <span className="adm-info">
                  <b>{c.label}</b>
                  <small>
                    {n === 0 ? "No products yet" : `${n} product${n === 1 ? "" : "s"}`}
                    {c.published && !live(c) ? (n ? ", none on the website: not shown there" : ": not shown on the website") : ""}
                    {c.fixed ? " · always last" : ""}
                  </small>
                  <span className="adm-tags">
                    <button type="button" className={`adm-chip ${c.published ? "on" : ""}`} onClick={() => toggle(c)} title="Show or hide on the website">
                      {!c.published ? "Hidden" : live(c) ? "On website" : "Ready"}
                    </button>
                  </span>
                </span>
                <span className="adm-actions">
                  {c.fixed ? null : (
                    <>
                      <button type="button" className="adm-icon" aria-label={`Move ${c.label} up`} onClick={() => move(c, -1)} disabled={i === 0}>
                        ↑
                      </button>
                      <button type="button" className="adm-icon" aria-label={`Move ${c.label} down`} onClick={() => move(c, 1)} disabled={i === movable.length - 1}>
                        ↓
                      </button>
                    </>
                  )}
                  {live(c) ? (
                    <a className="adm-btn" href={categoryUrl(c.key)} target="_blank" rel="noopener">
                      View
                    </a>
                  ) : null}
                  <button type="button" className="adm-btn" onClick={() => setEditing(c)}>
                    Edit
                  </button>
                  {c.fixed ? null : (
                    <button type="button" className="adm-btn danger" onClick={() => remove(c)}>
                      Delete
                    </button>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/* ---------- add / edit one category ---------- */

function CategoryEditor({
  item,
  onCancel,
  onSaved,
  onError,
  onDirty,
}: {
  item: AdminCategory | null;
  onCancel: () => void;
  onSaved: (c: AdminCategory, isNew: boolean) => void;
  onError: (e: unknown) => void;
  onDirty: (dirty: boolean) => void;
}) {
  const [f, setF] = useState<CategoryInput>(item ? inputOf(item) : { label: "", image: "", alt: "", published: true });
  const [opened] = useState(() => JSON.stringify(f));
  const changed = JSON.stringify(f) !== opened;
  useEffect(() => {
    onDirty(changed);
    return () => onDirty(false);
  }, [changed, onDirty]);
  const [busy, setBusy] = useState<"" | "photo" | "save">("");
  const [formError, setFormError] = useState("");
  const set = <K extends keyof CategoryInput>(k: K, v: CategoryInput[K]) => setF((x) => ({ ...x, [k]: v }));

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setFormError("");
    setBusy("photo");
    try {
      const { url } = await api.upload(file, "photo", f.label);
      /* the old alt text described the old photo */
      setF((x) => ({ ...x, image: url, alt: "" }));
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy("");
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!f.label.trim()) return setFormError("Please enter a name.");
    setBusy("save");
    try {
      const r = item ? await api.categories.update(item.id, f) : await api.categories.create(f);
      onSaved(r.category, !item);
    } catch (err) {
      if ((err as { status?: number }).status === 401) onError(err);
      else setFormError((err as Error).message);
    } finally {
      setBusy("");
    }
  };

  return (
    <form onSubmit={submit}>
      <div className="adm-bar">
        <h1>{item ? "Edit category" : "Add category"}</h1>
        <div className="adm-bar-btns">
          <button type="button" className="adm-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="adm-btn primary" disabled={!!busy}>
            {busy === "save" ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
      {formError ? (
        <p className="adm-err" role="alert">
          {formError}
        </p>
      ) : null}
      <div className="adm-grid">
        <div className="adm-panel">
          <label className="adm-field">
            <span>Name *</span>
            <input value={f.label} maxLength={60} onChange={(e) => set("label", e.target.value)} placeholder="e.g. Coiled Tubing" required />
            <small className="adm-hint">
              {item ? (
                <>
                  Page address: <b>{categoryUrl(item.key)}</b>. It stays the same when you change the name, so links keep working.
                </>
              ) : (
                "The page address is made from this name. A short name fits the menus best."
              )}
            </small>
          </label>
          <label className="adm-check">
            <input type="checkbox" checked={f.published} onChange={(e) => set("published", e.target.checked)} />
            <span>Show this category on the website</span>
          </label>
          <small className="adm-hint">Hiding a category only takes it out of the menus and filters. Its products stay on All Equipment.</small>
        </div>
        <div className="adm-panel">
          <div className="adm-field">
            <span>Photo for the home page card</span>
            <div className="adm-gal-preview">{f.image ? <img src={f.image} alt="" /> : <span className="adm-muted">No photo: one from a product in this category is used.</span>}</div>
          </div>
          <div className="adm-bar-btns">
            <label className={`adm-btn${busy === "photo" ? " is-busy" : ""}`}>
              {busy === "photo" ? "Uploading…" : f.image ? "Replace photo" : "Upload photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                hidden
                disabled={!!busy}
                onChange={(e) => {
                  upload(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {f.image ? (
              <button type="button" className="adm-btn" onClick={() => setF((x) => ({ ...x, image: "", alt: "" }))}>
                Remove photo
              </button>
            ) : null}
          </div>
          {f.image ? (
            <label className="adm-field">
              <span>Alt text (what the photo shows; the name is used if empty)</span>
              <input value={f.alt} maxLength={250} onChange={(e) => set("alt", e.target.value)} />
            </label>
          ) : null}
        </div>
      </div>
    </form>
  );
}
