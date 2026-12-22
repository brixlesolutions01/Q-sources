import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const directory = "/assets/images/catalog/";
const manifest = "public/api/image-map.json";

// Hash the complete URL because WordPress can serve multiple crops of one photo.
async function savePhoto(url, key) {
  const name = path.parse(new URL(url).pathname).name.replace(/[^a-z0-9-]/gi, "-");
  const file = name + "-" + key.slice(0, 10) + ".webp";
  const response = await fetch(url, { signal: AbortSignal.timeout(90000) });
  if (!response.ok) throw new Error(`Image download failed (${response.status}): ${url}`);
  const source = sharp(Buffer.from(await response.arrayBuffer())).autoOrient();
  await source
    .resize(1400, 1400, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78, effort: 3 })
    .toFile("public" + directory + file);
  return directory + file;
}

export async function localizeImages(data) {
  const images = JSON.parse(fs.readFileSync(manifest, "utf8"));
  const replacements = new Map();
  const json = JSON.stringify(data);
  const sources = new Set(json.match(/https:\/\/(?:i\d\.wp\.com\/)?www\.q-resources\.com\/wp-content\/uploads\/[^"]+/g));
  for (const url of sources) {
    const key = createHash("sha256").update(url).digest("hex");
    if (!images[key] || !fs.existsSync("public" + images[key])) {
      images[key] = await savePhoto(url, key);
    }
    replacements.set(url, images[key]);
  }

  for (const url of Object.values(images)) {
    const file = path.basename(url);
    const photo = sharp("public" + url);
    const { width } = await photo.metadata();
    for (const size of [240, 600, 1000]) {
      const dest = `public${directory}${size}/${file}`;
      if (fs.existsSync(dest)) continue;
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      if (width <= size) fs.copyFileSync("public" + url, dest);
      else await photo.clone().resize(size).webp({ quality: size > 600 ? 80 : 84, effort: size > 600 ? 4 : 2 }).toFile(dest);
    }
  }
  fs.writeFileSync(manifest, JSON.stringify(images, null, 2) + "\n");
  return JSON.parse(json, (_, value) => replacements.get(value) ?? value);
}
