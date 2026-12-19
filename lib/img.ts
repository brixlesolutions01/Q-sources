import largeImages from "./large-images.json";

const catalog = "/assets/images/catalog/";
const large = new Set(largeImages);

export function sized(url: string, width: number) {
  if (!url.startsWith(catalog)) return url;
  const file = url.slice(catalog.length);
  if (width > 600) {
    return width === 1400 && large.has(file) ? catalog + "1400/" + file : url;
  }
  const size = width <= 240 ? 240 : 600;
  return catalog + size + "/" + file;
}
