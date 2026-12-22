export const defaultVideoPoster = "/assets/images/about-video-poster.webp";
const catalog = "/assets/images/catalog/";
/* photos uploaded in the admin panel: /uploads/YYYY/MM/name.ext */
const upload = /^(\/uploads\/\d{4}\/\d{2}\/)([^/]+)$/;

/* Catalog photos come in 240, 600 and 1000px wide copies beside the
   original (at most 1400px): the smallest copy at least `width` wide. */
export function sized(url: string, width: number) {
  if (!url.startsWith(catalog) || width > 1000) return url;
  const file = url.slice(catalog.length);
  const size = width <= 240 ? 240 : width <= 600 ? 600 : 1000;
  return catalog + size + "/" + file;
}

/* For a big photo: every copy the browser may choose from, so a phone loads a
   smaller file than a wide screen. Catalog photos have 600/1000px copies;
   photos uploaded in the admin panel get 600/1200px copies (api/admin/
   upload.php). Uploads older than those copies have none: show such a photo
   with onError={noCopies}, which falls back to the original. */
export function srcSetFor(url: string): string | undefined {
  if (url.startsWith(catalog)) return `${sized(url, 600)} 600w, ${sized(url, 1000)} 1000w, ${url} 1400w`;
  const m = url.match(upload);
  if (m) return `${m[1]}600/${m[2]} 600w, ${m[1]}1200/${m[2]} 1200w, ${url} 2000w`;
  return undefined;
}

/* an <img> whose srcset copies are missing shows the original instead */
export function noCopies(e: { currentTarget: HTMLImageElement }) {
  const im = e.currentTarget;
  const original = im.dataset.src;
  if (im.srcset && original) {
    im.removeAttribute("srcset");
    im.src = original;
  }
}
