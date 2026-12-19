export const defaultVideoPoster = "/assets/images/about-video-poster.webp";
const catalog = "/assets/images/catalog/";

export function sized(url: string, width: number) {
  if (!url.startsWith(catalog) || width > 600) return url;
  const file = url.slice(catalog.length);
  const size = width <= 240 ? 240 : 600;
  return catalog + size + "/" + file;
}
