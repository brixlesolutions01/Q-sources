"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Modal } from "./Dialog";

/* Allowed formatting — the same list the API keeps (public/api/_lib.php clean_html). */
const KEEP = new Set(["P", "BR", "STRONG", "B", "EM", "I", "U", "H2", "H3", "H4", "UL", "OL", "LI", "BLOCKQUOTE", "A"]);
const RENAME: Record<string, string> = { B: "strong", I: "em", DIV: "p" };
const SAFE_URL = /^(https?:\/\/|mailto:|tel:|\/)/i;

/* Cleans pasted or typed HTML in the browser so the editor shows what the
   website will show: unknown tags are unwrapped, attributes removed (a link
   keeps its address and "open in a new tab"). */
export function cleanHtml(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const walk = (node: Node, into: Node) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        into.appendChild(document.createTextNode(child.textContent ?? ""));
        return;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) return;
      const el = child as HTMLElement;
      if (["SCRIPT", "STYLE", "TEMPLATE", "IFRAME", "OBJECT", "SVG", "MATH"].includes(el.tagName)) return;
      const name = RENAME[el.tagName] ?? (KEEP.has(el.tagName) ? el.tagName.toLowerCase() : null);
      if (!name) {
        walk(el, into);
        return;
      }
      const out = document.createElement(name);
      if (name === "a") {
        const href = (el.getAttribute("href") ?? "").trim();
        if (SAFE_URL.test(href)) out.setAttribute("href", href);
        if (el.getAttribute("target") === "_blank") out.setAttribute("target", "_blank");
      }
      walk(el, out);
      into.appendChild(out);
    });
  };
  const root = document.createElement("div");
  walk(doc.body.firstChild ?? doc.body, root);
  return root.innerHTML;
}

/* "www.site.com" → "https://www.site.com"; "name@x.com" → "mailto:name@x.com" */
function fixUrl(raw: string): string {
  const url = raw.trim();
  if (!url || SAFE_URL.test(url)) return url;
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(url)) return `mailto:${url}`;
  if (/^\+?[\d\s()-]{6,}$/.test(url)) return `tel:${url.replace(/[\s()-]/g, "")}`;
  return `https://${url.replace(/^\/+/, "")}`;
}

/* ---------- toolbar icons (24×24, drawn with the text colour) ---------- */

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const I = {
  bold: <Icon d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />,
  italic: <Icon d="M19 4h-9M14 20H5M15 4 9 20" />,
  underline: <Icon d="M6 4v6a6 6 0 0 0 12 0V4M4 20h16" />,
  bullets: <Icon d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  numbers: <Icon d="M10 6h10M10 12h10M10 18h10M4 5l1-1v5M4 14.5c.5-.7 2-.8 2 .3 0 .8-2 1.7-2 3.2h2" />,
  quote: <Icon d="M4 17c2.5 0 4-1.6 4-4.5V7H4v5h3M14 17c2.5 0 4-1.6 4-4.5V7h-4v5h3" />,
  link: <Icon d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" />,
  unlink: <Icon d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2M3 3l18 18" />,
  clear: <Icon d="M5 6V4h14v2M9.5 20h5M12 4l-2.5 16M4 4l16 16" />,
  undo: <Icon d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />,
  redo: <Icon d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />,
};

type Btn = { key: string; title: string; icon: ReactNode; run: () => void; on?: boolean };

type LinkForm = { url: string; text: string; newTab: boolean; picked: boolean; editing: HTMLAnchorElement | null; selected: string };

/* pages of this website open in the same tab, other websites in a new one */
const isOwnPage = (url: string) => url.trim().startsWith("/");

/* A small Word-like editor for the product description. */
export default function RichText({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const saved = useRef<Range | null>(null);
  const [state, setState] = useState({ bold: false, italic: false, underline: false, ul: false, ol: false, block: "p", link: false });
  const [linkForm, setLinkForm] = useState<LinkForm | null>(null);
  const [linkError, setLinkError] = useState("");
  const urlInput = useRef<HTMLInputElement>(null);

  /* the starting text is set once; after that the editor owns its content */
  useEffect(() => {
    if (box.current) box.current.innerHTML = value;
    /* Enter makes a new <p> (not a <div>) */
    document.execCommand("defaultParagraphSeparator", false, "p");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = useCallback(() => onChange(box.current?.innerHTML ?? ""), [onChange]);

  const inBox = (node: Node | null) => !!node && !!box.current && box.current.contains(node);
  const currentLink = (): HTMLAnchorElement | null => {
    const node = window.getSelection()?.anchorNode ?? null;
    if (!inBox(node)) return null;
    const el = node?.nodeType === Node.ELEMENT_NODE ? (node as Element) : node?.parentElement;
    const a = el?.closest("a");
    return a && inBox(a) ? (a as HTMLAnchorElement) : null;
  };

  /* which buttons are "on" for the text under the cursor */
  const refresh = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || !inBox(sel.anchorNode)) return;
    setState({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      ul: document.queryCommandState("insertUnorderedList"),
      ol: document.queryCommandState("insertOrderedList"),
      block: String(document.queryCommandValue("formatBlock") || "p").toLowerCase(),
      link: !!currentLink(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", refresh);
    return () => document.removeEventListener("selectionchange", refresh);
  }, [refresh]);

  const exec = (command: string, arg?: string) => {
    box.current?.focus();
    document.execCommand(command, false, arg);
    emit();
    refresh();
  };
  /* clicking an active heading or quote again turns it back into normal text */
  const block = (tag: string) => exec("formatBlock", state.block === tag ? "<p>" : `<${tag}>`);

  /* ---------- link box ---------- */

  const openLink = () => {
    const sel = window.getSelection();
    saved.current = sel && sel.rangeCount && inBox(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
    const a = currentLink();
    const selected = a ? "" : (saved.current?.toString() ?? "");
    setLinkError("");
    setLinkForm({
      url: a?.getAttribute("href") ?? "",
      text: a ? (a.textContent ?? "") : selected,
      newTab: a ? a.getAttribute("target") === "_blank" : true,
      picked: !!a,
      editing: a,
      selected,
    });
  };

  const restore = () => {
    box.current?.focus();
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      if (saved.current) sel.addRange(saved.current);
      else if (box.current) {
        /* no cursor in the editor yet: add at the end */
        const r = document.createRange();
        r.selectNodeContents(box.current);
        r.collapse(false);
        sel.addRange(r);
      }
    }
  };

  const done = () => {
    setLinkForm(null);
    box.current?.focus();
    emit();
    refresh();
  };

  const closeLink = () => {
    setLinkForm(null);
    restore();
  };

  const applyLink = () => {
    if (!linkForm) return;
    const url = fixUrl(linkForm.url);
    if (!url || !SAFE_URL.test(url)) {
      setLinkError("Please enter a web address, e.g. https://www.q-resources.com");
      urlInput.current?.focus();
      return;
    }
    const text = linkForm.text.trim();
    const setTarget = (a: HTMLAnchorElement) => {
      if (linkForm.newTab) a.setAttribute("target", "_blank");
      else a.removeAttribute("target");
    };

    if (linkForm.editing) {
      /* change an existing link */
      const a = linkForm.editing;
      a.setAttribute("href", url);
      if (text && text !== a.textContent) a.textContent = text;
      setTarget(a);
    } else if (linkForm.selected.trim() && (!text || text === linkForm.selected.trim())) {
      /* link the selected text, keeping its formatting */
      restore();
      document.execCommand("createLink", false, url);
      const sel = window.getSelection();
      const range = sel?.rangeCount ? sel.getRangeAt(0) : null;
      box.current?.querySelectorAll("a").forEach((a) => {
        if (a.getAttribute("href") === url && (!range || range.intersectsNode(a))) setTarget(a);
      });
    } else {
      /* nothing selected (or the text was changed): put a new link at the cursor */
      restore();
      const a = document.createElement("a");
      a.setAttribute("href", url);
      a.textContent = text || url.replace(/^(https?:\/\/|mailto:|tel:)/, "");
      setTarget(a);
      document.execCommand("insertHTML", false, a.outerHTML);
    }
    done();
  };

  const removeLink = () => {
    const a = linkForm?.editing;
    if (a) a.replaceWith(...Array.from(a.childNodes));
    done();
  };

  const groups: Btn[][] = [
    [
      { key: "bold", title: "Bold (Ctrl+B)", icon: I.bold, run: () => exec("bold"), on: state.bold },
      { key: "italic", title: "Italic (Ctrl+I)", icon: I.italic, run: () => exec("italic"), on: state.italic },
      { key: "underline", title: "Underline (Ctrl+U)", icon: I.underline, run: () => exec("underline"), on: state.underline },
    ],
    [
      { key: "h2", title: "Heading", icon: <b className="adm-rte-txt">H2</b>, run: () => block("h2"), on: state.block === "h2" },
      { key: "h3", title: "Sub-heading", icon: <b className="adm-rte-txt">H3</b>, run: () => block("h3"), on: state.block === "h3" },
      { key: "p", title: "Normal text", icon: <b className="adm-rte-txt">¶</b>, run: () => exec("formatBlock", "<p>"), on: state.block === "p" && !state.ul && !state.ol },
    ],
    [
      { key: "ul", title: "Bullet list", icon: I.bullets, run: () => exec("insertUnorderedList"), on: state.ul },
      { key: "ol", title: "Numbered list", icon: I.numbers, run: () => exec("insertOrderedList"), on: state.ol },
      { key: "quote", title: "Quote", icon: I.quote, run: () => block("blockquote"), on: state.block === "blockquote" },
    ],
    [
      { key: "link", title: state.link ? "Edit link (Ctrl+K)" : "Insert link (Ctrl+K)", icon: I.link, run: openLink, on: state.link },
      { key: "unlink", title: "Remove link", icon: I.unlink, run: () => exec("unlink") },
    ],
    [
      { key: "clear", title: "Clear formatting", icon: I.clear, run: () => exec("removeFormat") },
      { key: "undo", title: "Undo (Ctrl+Z)", icon: I.undo, run: () => exec("undo") },
      { key: "redo", title: "Redo (Ctrl+Y)", icon: I.redo, run: () => exec("redo") },
    ],
  ];

  return (
    <div className="adm-rte">
      <div className="adm-rte-bar" role="toolbar" aria-label="Description formatting">
        {groups.map((g, gi) => (
          <div className="adm-rte-group" key={gi}>
            {g.map((b) => (
              <button
                key={b.key}
                type="button"
                title={b.title}
                aria-label={b.title}
                aria-pressed={b.on === undefined ? undefined : b.on}
                className={b.on ? "is-on" : undefined}
                disabled={b.key === "unlink" && !state.link}
                /* keep the text selection in the editor while clicking */
                onMouseDown={(e) => e.preventDefault()}
                onClick={b.run}
              >
                {b.icon}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div
        ref={box}
        className="adm-rte-box rich"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Description"
        data-placeholder="Write the product description…"
        onInput={() => {
          /* text typed straight into an empty editor becomes a paragraph */
          const el = box.current;
          if (el && Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())) {
            document.execCommand("formatBlock", false, "<p>");
          }
          emit();
        }}
        onBlur={emit}
        onKeyUp={refresh}
        onMouseUp={refresh}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            openLink();
          }
        }}
        onClick={(e) => {
          /* links in the editor are edited, not followed */
          if ((e.target as HTMLElement).closest("a")) e.preventDefault();
        }}
        onPaste={(e) => {
          e.preventDefault();
          const html = e.clipboardData.getData("text/html");
          const text = e.clipboardData.getData("text/plain");
          if (html) document.execCommand("insertHTML", false, cleanHtml(html));
          else document.execCommand("insertText", false, text);
          emit();
        }}
      />

      {linkForm ? (
        <Modal
          title={linkForm.editing ? "Edit link" : "Insert link"}
          labelId="adm-link-title"
          onClose={closeLink}
          footer={
            <>
              {linkForm.editing ? (
                <button type="button" className="adm-btn danger" onClick={removeLink}>
                  Remove link
                </button>
              ) : (
                <span />
              )}
              <div className="adm-bar-btns">
                <button type="button" className="adm-btn" onClick={closeLink}>
                  Cancel
                </button>
                <button type="button" className="adm-btn primary" onClick={applyLink}>
                  {linkForm.editing ? "Save link" : "Insert link"}
                </button>
              </div>
            </>
          }
        >
          <div
            className="adm-modal-body"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.target as HTMLInputElement).type === "text") {
                e.preventDefault();
                applyLink();
              }
            }}
          >
            <label className="adm-field">
              <span>Link address (URL)</span>
              <input
                ref={urlInput}
                type="text"
                data-autofocus
                value={linkForm.url}
                onChange={(e) => {
                  setLinkError("");
                  const url = e.target.value;
                  /* until the admin picks one, the choice follows the address */
                  setLinkForm({ ...linkForm, url, newTab: linkForm.picked ? linkForm.newTab : !isOwnPage(url) });
                }}
                placeholder="https://www.example.com"
                inputMode="url"
                spellCheck={false}
                aria-invalid={!!linkError}
              />
              <small className="adm-hint">A website, a page of this site (e.g. /contact/), an email or a phone number.</small>
            </label>
            <label className="adm-field">
              <span>Text to show</span>
              <input type="text" value={linkForm.text} onChange={(e) => setLinkForm({ ...linkForm, text: e.target.value })} placeholder="Leave empty to show the address" />
            </label>

            <fieldset className="adm-linkopen">
              <legend>Open the link in</legend>
              <label className={!linkForm.newTab ? "is-on" : undefined}>
                <input type="radio" name="adm-link-open" checked={!linkForm.newTab} onChange={() => setLinkForm({ ...linkForm, newTab: false, picked: true })} />
                <span>
                  <b>Same tab</b>
                  <small>Best for pages on this website</small>
                </span>
              </label>
              <label className={linkForm.newTab ? "is-on" : undefined}>
                <input type="radio" name="adm-link-open" checked={linkForm.newTab} onChange={() => setLinkForm({ ...linkForm, newTab: true, picked: true })} />
                <span>
                  <b>New tab</b>
                  <small>Best for other websites</small>
                </span>
              </label>
            </fieldset>

            {linkError ? <p className="adm-err">{linkError}</p> : null}
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
