/* Formatted product descriptions (written in the admin editor).
   The API already cleans them; the browser cleans them again before showing
   them, so only simple formatting and safe links can ever reach a page. */

/* Allowed formatting — the same list the API keeps (public/api/_lib.php clean_html). */
const KEEP = new Set(["P", "BR", "STRONG", "B", "EM", "I", "U", "H2", "H3", "H4", "UL", "OL", "LI", "BLOCKQUOTE", "A"]);
const RENAME: Record<string, string> = { B: "strong", I: "em", DIV: "p" };
const SAFE_URL = /^(https?:\/\/|mailto:|tel:|\/)/i;

/* Cleans pasted or typed HTML in the browser so the editor shows what the
   website will show: unknown tags are unwrapped, attributes removed (a link
   keeps its address and "open in a new tab"). */
export function cleanHtml(html: string): string {
  /* needs the browser's HTML parser; on the server nothing is shown */
  if (!html || typeof DOMParser === "undefined") return "";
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
        if (el.getAttribute("target") === "_blank") {
          out.setAttribute("target", "_blank");
          out.setAttribute("rel", "noopener noreferrer");
        }
      }
      walk(el, out);
      into.appendChild(out);
    });
  };
  const root = document.createElement("div");
  walk(doc.body.firstChild ?? doc.body, root);
  return root.innerHTML;
}
