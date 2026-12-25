/* Calls to the CMS admin API (public/api/admin/*.php). */

import { API_BASE } from "../CatalogContext";
import { readyPhoto, titleFromFile } from "./photo";

export type Seo = {
  enabled: boolean;
  focus_keyword: string;
  canonical: string;
  og_title: string;
  og_description: string;
  og_image: string;
};

export type AdminProduct = {
  id: number;
  slug: string;
  title: string;
  sku: string;
  price: string;
  was: string;
  sold: boolean;
  published: boolean;
  featured: boolean;
  categories: string[];
  summary: string[];
  description: string[];
  description_html: string;
  meta_title: string;
  meta_description: string;
  seo: Seo;
  tags: string[];
  images: string[];
  image_alts: string[];
  /* technical specs, in order: shown as rows on the product page */
  specs: { label: string; value: string }[];
  sort: number;
  updated_at: string;
};

/* a photo or video on the gallery page */
export type GalleryItem = {
  id: number;
  kind: "image" | "video";
  /* photo or video file under /uploads/, or a YouTube link */
  src: string;
  /* YouTube video id when src is a YouTube link */
  youtube: string;
  /* cover picture for an uploaded video */
  poster: string;
  title: string;
  caption: string;
  alt: string;
  published: boolean;
  sort: number;
  updated_at: string;
};

/* an equipment category; key is its page address and never changes */
export type AdminCategory = {
  id: number;
  key: string;
  label: string;
  image: string;
  alt: string;
  published: boolean;
  /* Companies for Sale: always last, cannot be deleted */
  fixed: boolean;
};

export type CategoryInput = Pick<AdminCategory, "label" | "image" | "alt" | "published">;

/* a request sent with the contact form */
export type Message = {
  id: number;
  intent: string;
  category: string;
  details: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  seen: boolean;
  /* false: saved here, but its email did not go out */
  mailed: boolean;
  created_at: string;
};

export type GalleryInput = Pick<GalleryItem, "kind" | "src" | "poster" | "title" | "caption" | "alt" | "published">;

export type ProductInput = Omit<AdminProduct, "id" | "slug" | "sort" | "updated_at"> & { slug?: string };

let csrf = "";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (csrf) headers.set("X-CSRF", csrf);
  if (init.body && typeof init.body === "string") headers.set("Content-Type", "application/json");
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/admin/${path}`, { ...init, headers, credentials: "include", cache: "no-store" });
  } catch {
    throw new ApiError("Could not reach the server. Check your internet connection.", 0);
  }
  let data: Record<string, unknown> = {};
  try {
    data = await res.json();
  } catch {
    /* not JSON: PHP missing or a server error page */
  }
  if (!res.ok) throw new ApiError(typeof data.error === "string" ? data.error : `Server error (${res.status}).`, res.status);
  if (typeof data.csrf === "string") csrf = data.csrf;
  return data as T;
}

export const api = {
  me: () => call<{ admin: { username: string } | null }>("auth.php"),
  login: (username: string, password: string) =>
    call<{ admin: { username: string } }>("auth.php", { method: "POST", body: JSON.stringify({ username, password }) }),
  logout: () => call("auth.php", { method: "DELETE" }).finally(() => (csrf = "")),
  list: () => call<{ products: AdminProduct[] }>("products.php"),
  create: (p: ProductInput) => call<{ product: AdminProduct }>("products.php", { method: "POST", body: JSON.stringify(p) }),
  update: (id: number, p: ProductInput) => call<{ product: AdminProduct }>(`products.php?id=${id}`, { method: "PUT", body: JSON.stringify(p) }),
  remove: (id: number) => call(`products.php?id=${id}`, { method: "DELETE" }),
  order: (ids: number[]) => call("products.php?action=order", { method: "POST", body: JSON.stringify({ ids }) }),
  /* name: the product or title the file is named after */
  upload: async (file: File, media: "photo" | "video" = "photo", name = "") => {
    const fd = new FormData();
    fd.append("file", media === "photo" ? await readyPhoto(file) : file);
    fd.append("name", name.trim() || titleFromFile(file.name));
    return call<{ url: string }>(media === "video" ? "upload.php?media=video" : "upload.php", { method: "POST", body: fd });
  },
  gallery: {
    list: () => call<{ items: GalleryItem[] }>("gallery.php"),
    create: (g: GalleryInput) => call<{ item: GalleryItem }>("gallery.php", { method: "POST", body: JSON.stringify(g) }),
    update: (id: number, g: GalleryInput) => call<{ item: GalleryItem }>(`gallery.php?id=${id}`, { method: "PUT", body: JSON.stringify(g) }),
    remove: (id: number) => call(`gallery.php?id=${id}`, { method: "DELETE" }),
    order: (ids: number[]) => call("gallery.php?action=order", { method: "POST", body: JSON.stringify({ ids }) }),
  },
  categories: {
    list: () => call<{ categories: AdminCategory[] }>("categories.php"),
    create: (c: CategoryInput) => call<{ category: AdminCategory }>("categories.php", { method: "POST", body: JSON.stringify(c) }),
    update: (id: number, c: CategoryInput) => call<{ category: AdminCategory }>(`categories.php?id=${id}`, { method: "PUT", body: JSON.stringify(c) }),
    remove: (id: number) => call(`categories.php?id=${id}`, { method: "DELETE" }),
    order: (ids: number[]) => call("categories.php?action=order", { method: "POST", body: JSON.stringify({ ids }) }),
  },
  messages: {
    list: () => call<{ items: Message[] }>("messages.php"),
    seen: (id: number, seen: boolean) => call(`messages.php?id=${id}`, { method: "PUT", body: JSON.stringify({ seen }) }),
    remove: (id: number) => call(`messages.php?id=${id}`, { method: "DELETE" }),
  },
  password: (current: string, password: string) => call("password.php", { method: "POST", body: JSON.stringify({ current, password }) }),
};
