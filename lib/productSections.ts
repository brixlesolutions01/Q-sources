import type { Product } from "./data";

/* Sorts a listing's own lines (as typed in the CMS) into the boxes of the
   product page. Nothing is written here: every value shown is the listing's
   text, only the box it goes in is chosen. */

export type Spec = { label: string; value: string };
type ProductSections = {
  /* the starred small print about the price */
  notes: string[];
  /* the short description under the title; "" when the listing has none */
  intro: string;
  /* how many there are, shown beside the SKU */
  quantity: string;
  /* first line is shown, the rest opens with Read more */
  why: string[];
  specs: Spec[];
  featuresTitle: string;
  features: string[];
  applications: string[];
};

/* left over from the contact form of the page the text was first copied from */
const FORM = /^(name\s*\(required\)|email\s*\(required\)|website|message|submit)$/i;
/* a heading typed as a line of its own: the boxes have their own headings */
const HEADING = /^(features|key (specifications|features|details)\b.*|why this .* stands out)$/i;

/* words that say nothing about the unit itself */
const FILLER = new Set(["a", "an", "the", "and", "with", "for", "of", "in", "by", "sale", "used", "unit"]);
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter((w) => w.length > 1 && !FILLER.has(w));

/* the line only names the unit again: every word of it is in the title */
function onlyTitle(line: string, title: string): boolean {
  const have = new Set(words(title));
  return words(line).every((w) => have.has(w));
}

/* The first paragraph of the description, without a "... for Sale –" headline
   in front. A listing without a description has none. */
function introOf(p: Product, why: string[]): string {
  const html = (p.description_html ?? "").match(/<p\b[^>]*>(.*?)<\/p>/is)?.[1] ?? "";
  const typed = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  const choices = [typed, why[0] ?? ""];
  return choices.map((l) => l.replace(/^qty\s*:?\s*\d+\s*/i, "").replace(/^.{0,80}\bfor sale\s+[–-]\s+/i, "")).find((l) => l && !onlyTitle(l, p.title)) ?? "";
}

function toSpec(line: string): Spec | null {
  let m = line.match(/^([^:]{1,30}):\s*(.+)$/);
  if (m && m[2].length <= 90) return { label: m[1].trim(), value: m[2].trim() };
  /* "9/32 Line – 20,000’" */
  m = line.match(/^(.{2,30}?)\s+[–-]\s+(\d[\d,.]*\s*\S{0,4})$/);
  if (m) return { label: m[1].trim(), value: m[2].trim() };
  m = line.match(/^(Manufactured by)\s+(.+)$/i);
  if (m) return { label: m[1], value: m[2] };
  if (/\b(damaged|needs repair|not working)\b/i.test(line)) return { label: "Condition note", value: line };
  if (/^(cased hole|slickline|swab|wireline) (truck|rig|unit)$/i.test(line)) return { label: "Equipment type", value: line };
  if (/^(19|20)\d\d\s/.test(line)) return { label: /chassis$/i.test(line) ? "Chassis" : "Year / make", value: line.replace(/\s+chassis$/i, "") };
  if (/^split drum\b/i.test(line)) return { label: "Drum", value: line };
  if (/\d.*\bcable\b/i.test(line)) return { label: "Cable", value: line };
  if (/^\S+ \d+ crane$/i.test(line)) return { label: "Crane", value: line.replace(/\s+crane$/i, "") };
  return null;
}

export const QTY = /^(quantity|qty)\.?$/i;

/* "Quantity" typed as a spec, else the number the listing's own text gives
   ("there are 2 available", "QTY: 5 ..."), else one */
function quantityOf(p: Product, typed?: string): string {
  if (typed) return typed;
  const text = [...p.summary, ...p.description, p.description_html ?? ""].join("\n");
  return (text.match(/\bthere (?:are|is) (\d+) available\b/i) ?? text.match(/\bqty\s*:?\s*(\d+)/i))?.[1] ?? "1";
}

export function productSections(p: Product): ProductSections {
  const out: ProductSections = { notes: [], intro: "", quantity: "1", why: [], specs: [], featuresTitle: "Features", features: [], applications: [] };
  /* specs typed in the admin panel replace the ones read from the text */
  const rows = (p.specs ?? []).filter((x) => x.label.trim() && x.value.trim()).map((x) => ({ label: x.label.trim(), value: x.value.trim() }));
  const typed = rows.filter((x) => !QTY.test(x.label));
  out.quantity = quantityOf(p, rows.find((x) => QTY.test(x.label))?.value);
  const lines = [...p.summary, ...p.description].map((l) => l.trim()).filter(Boolean);
  const seen = new Set<string>();
  let headline = false; /* the first "... for sale" line only names the unit */

  for (const raw of lines) {
    const line = raw.replace(/\*+/g, "").trim();
    const key = line.toLowerCase();
    if (!line || seen.has(key) || FORM.test(line) || HEADING.test(line.replace(/:$/, ""))) continue;
    seen.add(key);
    /* said again, with more detail, by another line */
    if (lines.some((l) => l !== raw && l.toLowerCase().startsWith(`${key} –`))) continue;

    if (/^make offer$/i.test(line)) continue;
    if (raw.startsWith("*")) out.notes.push(line);
    else if (/includes:$/i.test(line)) out.featuresTitle = "What's Included";
    else if (/^for sale:|\bfor sale\b(\s*\||$)|\bpackage available$/i.test(line) && line.length < 130) {
      if (headline) out.why.push(line);
      headline = true;
    } else if (line.length > 100 || /^(📞|don.t miss|contact us)/iu.test(line)) out.why.push(line.replace(/^📞\s*/u, ""));
    else {
      const spec = toSpec(line);
      if (spec && QTY.test(spec.label)) continue; /* shown beside the SKU */
      if (spec && typed.length) continue; /* the same fact, now typed as a spec */
      if (spec && !out.specs.some((s) => s.label.toLowerCase() === spec.label.toLowerCase())) out.specs.push(spec);
      else if (/\b(applications|operations|service equipment)$/i.test(line)) out.applications.push(line);
      else out.features.push(line);
    }
  }
  /* the description says it best, then the summary; a repeated sale line goes last */
  const rank = (l: string) => (/for sale$/i.test(l) ? 2 : p.description.some((d) => d.includes(l)) ? 0 : 1);
  out.why.sort((a, b) => rank(a) - rank(b));
  if (typed.length) out.specs = typed;
  out.intro = introOf(p, out.why);
  return out;
}
