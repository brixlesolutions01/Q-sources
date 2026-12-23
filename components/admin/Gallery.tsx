"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import { api, type GalleryInput, type GalleryItem } from "./api";
import { useConfirm } from "./Dialog";
import { defaultVideoPoster } from "@/lib/img";

/* ============ Admin: gallery photos and videos ============
   Photos are uploaded straight into the gallery (several at once); a video
   is a YouTube link or an MP4/WebM file. Each item has a title, caption and
   alt text, can be hidden, and keeps the order set here. */

type Props = {
  onError: (e: unknown) => void;
  onNotice: (s: string) => void;
  /* an open form tells the panel about unsaved changes; leave() asks before dropping them */
  onDirty: (dirty: boolean) => void;
  leave: (go: () => void) => void;
};

const YT_RE = /^https?:\/\/(?:(?:www\.|m\.)?youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
const ytId = (url: string) => YT_RE.exec(url.trim())?.[1] ?? "";

/* the picture shown for an item in the admin list */
const thumbOf = (g: Pick<GalleryItem, "kind" | "src" | "poster" | "youtube">) =>
  g.kind === "image" ? g.src : g.poster || (g.youtube ? defaultVideoPoster : "");

const inputOf = (g: GalleryItem): GalleryInput => ({
  kind: g.kind,
  src: g.src,
  poster: g.poster,
  title: g.title,
  caption: g.caption,
  alt: g.alt,
  published: g.published,
});

type Filter = "all" | "image" | "video" | "hidden";

/* A camera's or phone's own file name ("IMG_2041", "WhatsApp Image 2026...")
   says nothing about the equipment, so it is not used as the title. */
const CAMERA_NAME = /^((img|dsc|dscn|dscf|pxl|mvimg|image|photo|picture|screenshot|signal|fb img|whatsapp image|p)\b|[a-z]{0,4} ?\d+$|[\d ().]+$|[\da-f ]{16,}$)/i;
const titleFromFile = (name: string) => {
  const t = name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  return CAMERA_NAME.test(t) ? "" : t;
};

/* Where a shown item appears on the gallery page. */
const placeOf = (g: GalleryItem) => (g.kind === "video" ? "Videos" : "Previously handled");

export default function GalleryManager({ onError, onNotice, onDirty, leave }: Props) {
  const confirm = useConfirm();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<GalleryItem | "new-video" | null>(null);
  const [uploading, setUploading] = useState({ done: 0, total: 0 });
  const photoInput = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      setItems((await api.gallery.list()).items);
    } catch (e) {
      onError(e);
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(
    () =>
      items.filter((g) => {
        if (filter === "hidden") return !g.published;
        if (filter === "image" || filter === "video") return g.kind === filter;
        return true;
      }),
    [items, filter],
  );
  const photos = items.filter((g) => g.kind === "image").length;
  /* each shown item's section on the website, and its place among the photos or videos added here */
  const site = useMemo(() => {
    const m = new Map<number, { no: number; place: string }>();
    const count = { image: 0, video: 0 };
    items.filter((g) => g.published).forEach((g) => m.set(g.id, { no: ++count[g.kind], place: placeOf(g) }));
    return m;
  }, [items]);
  const [dragOver, setDragOver] = useState(false);

  /* photos go straight into the gallery, one item each, at the top */
  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    setUploading({ done: 0, total: list.length });
    let added = 0;
    for (const file of list) {
      try {
        const { url } = await api.upload(file);
        const title = titleFromFile(file.name);
        const { item } = await api.gallery.create({ kind: "image", src: url, poster: "", title, caption: "", alt: title, published: true });
        setItems((xs) => [item, ...xs]);
        added++;
      } catch (e) {
        onError(new Error(`${file.name}: ${(e as Error).message}`));
      } finally {
        setUploading((u) => ({ ...u, done: u.done + 1 }));
      }
    }
    setUploading({ done: 0, total: 0 });
    if (photoInput.current) photoInput.current.value = "";
    if (added) onNotice(`Added ${added} photo${added === 1 ? "" : "s"} to the gallery. Give each a title and alt text with Edit.`);
  };

  /* dir: -1 / 1 moves one place; "first" moves it to the start */
  const move = async (g: GalleryItem, dir: -1 | 1 | "first") => {
    const i = items.findIndex((x) => x.id === g.id);
    const next = [...items];
    if (dir === "first") {
      if (i <= 0) return;
      next.splice(i, 1);
      next.unshift(g);
    } else {
      const j = i + dir;
      if (j < 0 || j >= items.length) return;
      [next[i], next[j]] = [next[j], next[i]];
    }
    setItems(next);
    try {
      await api.gallery.order(next.map((x) => x.id));
    } catch (e) {
      onError(e);
      load();
    }
  };

  const toggle = async (g: GalleryItem) => {
    try {
      const { item } = await api.gallery.update(g.id, { ...inputOf(g), published: !g.published });
      setItems((xs) => xs.map((x) => (x.id === g.id ? item : x)));
    } catch (e) {
      onError(e);
    }
  };

  const remove = async (g: GalleryItem) => {
    const name = g.title || (g.kind === "video" ? "this video" : "this photo");
    const ok = await confirm({
      title: g.kind === "video" ? "Delete video" : "Delete photo",
      message: (
        <>
          <p>
            Delete <b>{name}</b> from the gallery?
          </p>
          <p>It will be removed from the website. This cannot be undone.</p>
        </>
      ),
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await api.gallery.remove(g.id);
      setItems((xs) => xs.filter((x) => x.id !== g.id));
      onNotice(`Deleted "${name}".`);
    } catch (e) {
      onError(e);
    }
  };

  const saved = (item: GalleryItem, isNew: boolean) => {
    setItems((xs) => (isNew ? [item, ...xs] : xs.map((x) => (x.id === item.id ? item : x))));
    setEditing(null);
    onNotice(isNew ? "Video added to the gallery." : "Saved. The website updates within a few seconds.");
  };

  if (editing)
    return (
      <GalleryEditor
        item={editing === "new-video" ? null : editing}
        onCancel={() => leave(() => setEditing(null))}
        onSaved={saved}
        onError={onError}
        onDirty={onDirty}
      />
    );

  const busy = uploading.total > 0;
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (busy) return;
    const files = Array.from(e.dataTransfer.files).filter((x) => /^image\/(jpeg|png|webp|gif)$/.test(x.type));
    if (!files.length) return onError(new Error("Drop JPG, PNG, WebP or GIF photos here. Add videos with + Add video."));
    const dt = new DataTransfer();
    files.forEach((x) => dt.items.add(x));
    addPhotos(dt.files);
  };
  return (
    <div
      className={`adm-gal-wrap${dragOver ? " is-drop" : ""}`}
      onDragOver={(e) => {
        if (Array.from(e.dataTransfer.types).includes("Files")) {
          e.preventDefault();
          setDragOver(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragOver(false);
      }}
      onDrop={onDrop}
    >
      <div className="adm-gal-dropmsg" aria-hidden="true">
        Drop photos to add them to the gallery
      </div>
      <div className="adm-bar">
        <h1>Gallery</h1>
        <div className="adm-bar-btns">
          <label className={`adm-btn primary${busy ? " is-busy" : ""}`}>
            {busy ? `Uploading ${uploading.done + 1} of ${uploading.total}…` : "+ Add photos"}
            <input
              ref={photoInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              hidden
              disabled={busy}
              onChange={(e) => addPhotos(e.target.files)}
            />
          </label>
          <button className="adm-btn primary" type="button" onClick={() => setEditing("new-video")}>
            + Add video
          </button>
        </div>
      </div>
      <p className="adm-muted adm-gal-note">
        Products show in the gallery by themselves, so add only extra pictures here. <b>Photos</b> show under “Previously Handled Equipment”: use equipment that is no longer for sale. <b>Videos</b> show under “Equipment Videos”, in place of the two already there.
      </p>
      <div className="adm-gal-tabs" role="tablist" aria-label="Show">
        {(
          [
            ["all", `All (${items.length})`],
            ["image", `Photos (${photos})`],
            ["video", `Videos (${items.length - photos})`],
            ["hidden", "Hidden"],
          ] as [Filter, string][]
        ).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={filter === k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="adm-muted">Loading…</p>
      ) : items.length === 0 ? (
        <div className="adm-gal-empty">
          <b>The gallery is empty.</b>
          <p>Add photos (JPG, PNG, WebP, up to 15 MB each, or drag them here) or a video (a YouTube link, or an MP4 file up to 50 MB).</p>
        </div>
      ) : shown.length === 0 ? (
        <p className="adm-muted">Nothing here.</p>
      ) : (
        <ul className="adm-gal">
          {shown.map((g) => {
            const thumb = thumbOf(g);
            return (
              <li key={g.id} className={g.published ? "" : "is-hidden"}>
                <span className="adm-gal-media">
                  {thumb ? (
                    <img src={thumb} alt="" loading="lazy" />
                  ) : g.kind === "video" && !g.youtube ? (
                    <video src={`${g.src}#t=0.5`} preload="metadata" muted playsInline />
                  ) : null}
                  {g.kind === "video" ? <span className="adm-gal-kind">▶ {g.youtube ? "YouTube" : "Video"}</span> : null}
                  {site.has(g.id) ? (
                    <span className="adm-gal-pos" title="Its section on the gallery page, and its order there">
                      {String(site.get(g.id)!.no).padStart(2, "0")}
                      <em>{site.get(g.id)!.place}</em>
                    </span>
                  ) : null}
                </span>
                <span className="adm-gal-body">
                  <b>{g.title || <em>No title</em>}</b>
                  {!g.alt ? <small className="adm-gal-warn">No alt text</small> : null}
                  <span className="adm-tags">
                    <button type="button" className={`adm-chip ${g.published ? "on" : ""}`} onClick={() => toggle(g)} title="Show or hide on the website">
                      {g.published ? "On website" : "Hidden"}
                    </button>
                  </span>
                  <span className="adm-actions">
                    {filter === "all" ? (
                      <>
                        <button type="button" className="adm-icon" aria-label="Move to first" title="Move to first" onClick={() => move(g, "first")}>
                          ⇤
                        </button>
                        <button type="button" className="adm-icon" aria-label="Move earlier" onClick={() => move(g, -1)}>
                          ←
                        </button>
                        <button type="button" className="adm-icon" aria-label="Move later" onClick={() => move(g, 1)}>
                          →
                        </button>
                      </>
                    ) : null}
                    <button type="button" className="adm-btn" onClick={() => setEditing(g)}>
                      Edit
                    </button>
                    <button type="button" className="adm-btn danger" onClick={() => remove(g)}>
                      Delete
                    </button>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {filter !== "all" && items.length ? <p className="adm-muted">Choose “All” to change the order with ⇤ ← →.</p> : null}
    </div>
  );
}

/* ---------- add / edit one item ---------- */

function GalleryEditor({
  item,
  onCancel,
  onSaved,
  onError,
  onDirty,
}: {
  item: GalleryItem | null;
  onCancel: () => void;
  onSaved: (g: GalleryItem, isNew: boolean) => void;
  onError: (e: unknown) => void;
  onDirty: (dirty: boolean) => void;
}) {
  const isNew = !item;
  const [f, setF] = useState<GalleryInput>(
    item ? inputOf(item) : { kind: "video", src: "", poster: "", title: "", caption: "", alt: "", published: true },
  );
  const [opened] = useState(() => JSON.stringify(f));
  const changed = JSON.stringify(f) !== opened;
  useEffect(() => {
    onDirty(changed);
    return () => onDirty(false);
  }, [changed, onDirty]);
  const [source, setSource] = useState<"youtube" | "file">(item && item.kind === "video" && !item.youtube ? "file" : "youtube");
  const [busy, setBusy] = useState("");
  const [formError, setFormError] = useState("");
  const set = <K extends keyof GalleryInput>(k: K, v: GalleryInput[K]) => setF((x) => ({ ...x, [k]: v }));

  const yt = f.kind === "video" ? ytId(f.src) : "";
  const isFile = /^\/uploads\//.test(f.src);

  const upload = async (file: File | undefined, what: "photo" | "video" | "poster") => {
    if (!file) return;
    setFormError("");
    setBusy(what === "video" ? "Uploading the video…" : "Uploading the picture…");
    try {
      const { url } = await api.upload(file, what === "video" ? "video" : "photo");
      if (what === "poster") set("poster", url);
      else set("src", url);
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setBusy("");
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (f.kind === "video" && source === "youtube" && !yt) return setFormError("Paste a YouTube link, for example https://www.youtube.com/watch?v=…");
    if (f.kind === "video" && source === "file" && !isFile) return setFormError("Upload an MP4 or WebM video first.");
    if (f.kind === "image" && !isFile) return setFormError("Upload a photo first.");
    setBusy("Saving…");
    try {
      const r = item ? await api.gallery.update(item.id, f) : await api.gallery.create(f);
      onSaved(r.item, isNew);
    } catch (err) {
      if ((err as { status?: number }).status === 401) onError(err);
      else setFormError((err as Error).message);
    } finally {
      setBusy("");
    }
  };

  const heading = isNew ? "Add video" : f.kind === "video" ? "Edit video" : "Edit photo";
  return (
    <form onSubmit={submit}>
      <div className="adm-bar">
        <h1>{heading}</h1>
        <div className="adm-bar-btns">
          <button type="button" className="adm-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="adm-btn primary" disabled={!!busy}>
            {busy === "Saving…" ? "Saving…" : isNew ? "Add to gallery" : "Save"}
          </button>
        </div>
      </div>
      {formError ? <p className="adm-err">{formError}</p> : null}

      <div className="adm-grid">
        <div className="adm-panel">
          {f.kind === "image" ? (
            <>
              <div className="adm-gal-preview">{f.src ? <img src={f.src} alt="" /> : null}</div>
              <label className="adm-btn">
                {busy && busy !== "Saving…" ? busy : "Replace photo"}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => upload(e.target.files?.[0], "photo")} />
              </label>
            </>
          ) : (
            <>
              <fieldset className="adm-fieldset">
                <legend>Video</legend>
                <div className="adm-seg" role="radiogroup" aria-label="Video source">
                  <button type="button" role="radio" aria-checked={source === "youtube"} className={source === "youtube" ? "on" : ""} onClick={() => setSource("youtube")}>
                    YouTube link
                  </button>
                  <button type="button" role="radio" aria-checked={source === "file"} className={source === "file" ? "on" : ""} onClick={() => setSource("file")}>
                    Upload a file
                  </button>
                </div>
              </fieldset>
              {source === "youtube" ? (
                <label className="adm-field">
                  <span>YouTube link</span>
                  <input
                    type="url"
                    inputMode="url"
                    placeholder="https://www.youtube.com/watch?v=…"
                    value={isFile ? "" : f.src}
                    onChange={(e) => set("src", e.target.value)}
                  />
                  <small className="adm-muted">{f.src && !isFile ? (yt ? "Found the video." : "This is not a YouTube video link.") : "Watch, Shorts and youtu.be links all work."}</small>
                </label>
              ) : (
                <div className="adm-field">
                  <span>Video file (MP4 or WebM, up to 50 MB)</span>
                  <label className="adm-btn">
                    {busy === "Uploading the video…" ? busy : isFile ? "Replace video" : "Choose video"}
                    <input type="file" accept="video/mp4,video/webm" hidden onChange={(e) => upload(e.target.files?.[0], "video")} />
                  </label>
                  <small className="adm-muted">Longer videos: put them on YouTube and paste the link instead.</small>
                </div>
              )}
              <div className="adm-gal-preview">
                {source === "youtube" && yt ? (
                  <img src={f.poster || defaultVideoPoster} alt="" />
                ) : source === "file" && isFile ? (
                  <video src={f.src} poster={f.poster || undefined} controls preload="metadata" playsInline />
                ) : (
                  <span className="adm-muted">The video shows here.</span>
                )}
              </div>
              {f.kind === "video" ? (
                <div className="adm-field">
                  <span>Cover picture (optional{source === "youtube" ? ", otherwise YouTube's picture is used" : ""})</span>
                  <div className="adm-bar-btns">
                    <label className="adm-btn">
                      {busy === "Uploading the picture…" ? busy : f.poster ? "Replace cover" : "Upload cover"}
                      <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e.target.files?.[0], "poster")} />
                    </label>
                    {f.poster ? (
                      <button type="button" className="adm-btn" onClick={() => set("poster", "")}>
                        Remove cover
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>

        <div className="adm-panel">
          <label className="adm-field">
            <span>{f.kind === "video" ? "Title (shown under the video)" : "Title (shown under the photo, for example “Cased hole truck, 2013 Peterbilt”)"}</span>
            <input value={f.title} maxLength={255} onChange={(e) => set("title", e.target.value)} />
          </label>
          <label className="adm-field">
            <span>{f.kind === "video" ? "Description (shown under the title)" : "Caption (optional, shown when the photo is opened)"}</span>
            <textarea rows={3} maxLength={2000} value={f.caption} onChange={(e) => set("caption", e.target.value)} />
          </label>
          <label className="adm-field">
            <span>Alt text (describes the {f.kind === "video" ? "video's picture" : "photo"} for Google and screen readers)</span>
            <input value={f.alt} maxLength={300} onChange={(e) => set("alt", e.target.value)} />
          </label>
          <label className="adm-check">
            <input type="checkbox" checked={f.published} onChange={(e) => set("published", e.target.checked)} />
            Show on the website
          </label>
        </div>
      </div>
    </form>
  );
}
