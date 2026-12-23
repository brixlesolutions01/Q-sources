/* Gets a photo ready before it is uploaded: turned the right way up (phones
   save portrait photos sideways with a note to turn them), at most 2000px on
   the long side, and without the location a phone stores in it. Big phone
   photos also upload much faster this way and stay under the server's limit. */

const MAX_SIDE = 2000;
/* PNG and WebP pictures below this size are sent as they are */
const SMALL = 1.5 * 1024 * 1024;

export async function readyPhoto(file: File): Promise<File> {
  if (/\.(heic|heif)$/i.test(file.name) || /hei[cf]/i.test(file.type))
    throw new Error("This is an iPhone HEIC photo, which websites cannot show. Save it as JPG first, or add it from the iPhone itself.");
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  let pic: ImageBitmap;
  try {
    pic = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    /* the browser cannot read it: the server checks it and says why */
    return file;
  }
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(pic.width, pic.height));
    if (file.type !== "image/jpeg" && scale === 1 && file.size <= SMALL) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(pic.width * scale);
    canvas.height = Math.round(pic.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(pic, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, file.type, 0.88));
    if (!blob) return file;
    const ext = blob.type === "image/jpeg" ? ".jpg" : blob.type === "image/webp" ? ".webp" : ".png";
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ext, { type: blob.type });
  } finally {
    pic.close();
  }
}

/* A camera's or phone's own file name ("IMG_2041", "WhatsApp Image 2026...")
   says nothing about the equipment, so it is not used as the title. */
const CAMERA_NAME = /^((img|dsc|dscn|dscf|pxl|mvimg|image|photo|picture|screenshot|signal|fb img|whatsapp image|p)\b|[a-z]{0,4} ?\d+$|[\d ().]+$|[\da-f ]{16,}$)/i;
export const titleFromFile = (name: string) => {
  const t = name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  return CAMERA_NAME.test(t) ? "" : t;
};
