/* Whole-page translation through Google's website translator, driven by our
   own language menu (Google's bar and pop-ups are hidden in globals.css).
   The page is written in English; Google translates everything except parts
   marked translate="no" (brand, product names, prices, SKUs).
   The choice is kept in Google's "googtrans" cookie, so every page opens in it. */

const GOOGLE_CODE: Record<string, string> = { zh: "zh-CN" };
const gcode = (lang: string) => GOOGLE_CODE[lang] || lang;

type GoogleWindow = Window & {
  googleTranslateElementInit?: () => void;
  google?: { translate?: { TranslateElement: new (opts: object, id: string) => unknown } };
};

let loading: Promise<void> | null = null;

/* Google wraps translated words in its own tags; React then cannot find the
   text nodes it made and would throw when it updates them. Skip those cases. */
function guardDom() {
  const proto = Node.prototype as Node & { __qGuard?: boolean };
  if (proto.__qGuard) return;
  proto.__qGuard = true;
  const remove = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return remove.call(this, child) as T;
  };
  const insert = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return node;
    return insert.call(this, node, ref) as T;
  };
}

function load(): Promise<void> {
  if (loading) return loading;
  loading = new Promise((resolve) => {
    guardDom();
    const w = window as GoogleWindow;
    w.googleTranslateElementInit = () => {
      const T = w.google?.translate?.TranslateElement;
      if (T) new T({ pageLanguage: "en", autoDisplay: false }, "gt-el");
      resolve();
    };
    if (!document.getElementById("gt-el")) {
      const holder = document.createElement("div");
      holder.id = "gt-el";
      holder.setAttribute("aria-hidden", "true");
      document.body.appendChild(holder);
    }
    const s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.head.appendChild(s);
  });
  return loading;
}

function setCookie(value: string) {
  const host = location.hostname;
  const expire = value ? "" : ";expires=Thu, 01 Jan 1970 00:00:00 GMT";
  for (const domain of ["", `;domain=${host}`, `;domain=.${host}`]) {
    document.cookie = `googtrans=${value};path=/${domain}${expire}`;
  }
}

/* pick Google's hidden language box and switch it */
function choose(lang: string, tries = 40) {
  const box = document.querySelector<HTMLSelectElement>("select.goog-te-combo");
  if (box && box.options.length > 1) {
    if (box.value !== lang) {
      box.value = lang;
      box.dispatchEvent(new Event("change"));
    }
    return;
  }
  if (tries > 0) window.setTimeout(() => choose(lang, tries - 1), 150);
}

/* the admin is never translated */
const skip = () => location.pathname.startsWith("/admin") || location.pathname.startsWith("/login");

export function translatePage(lang: string, userChose: boolean) {
  if (typeof window === "undefined" || skip()) return;
  if (lang === "en") {
    const wasTranslated = document.cookie.includes("googtrans=/en/");
    setCookie("");
    /* back to the original English text: reload once, which Google needs */
    if (userChose && wasTranslated) location.reload();
    return;
  }
  setCookie(`/en/${gcode(lang)}`);
  load().then(() => choose(gcode(lang)));
}
