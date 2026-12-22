import type { Product } from "./data";

/* Sorts a listing's own lines (as typed in the CMS) into the boxes of the
   product page. Nothing is written here: every value shown is the listing's
   text, only the box it goes in is chosen. */

export type Spec = { label: string; value: string };
export type ProductSections = {
  /* "Make Offer", or "" when the listing has a price or says nothing */
  offer: string;
  /* the starred small print about the price */
  notes: string[];
  lead: string;
  /* the main facts, for the title box */
  highlights: Spec[];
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

export function productSections(p: Product): ProductSections {
  const out: ProductSections = { offer: "", notes: [], lead: "", highlights: [], why: [], specs: [], featuresTitle: "Features", features: [], applications: [] };
  const lines = [...p.summary, ...p.description].map((l) => l.trim()).filter(Boolean);
  const seen = new Set<string>();

  for (const raw of lines) {
    const line = raw.replace(/\*+/g, "").trim();
    const key = line.toLowerCase();
    if (!line || seen.has(key) || FORM.test(line) || HEADING.test(line.replace(/:$/, ""))) continue;
    seen.add(key);
    /* said again, with more detail, by another line */
    if (lines.some((l) => l !== raw && l.toLowerCase().startsWith(`${key} –`))) continue;

    if (/^make offer$/i.test(line)) out.offer = p.price ? "" : line;
    else if (raw.startsWith("*")) out.notes.push(line);
    else if (/includes:$/i.test(line)) out.featuresTitle = "What's Included";
    else if (/^for sale:|\bfor sale\b(\s*\||$)|\bpackage available$/i.test(line) && line.length < 130) {
      if (out.lead) out.why.push(line);
      else out.lead = line.replace(/^for sale:\s*/i, "");
    } else if (line.length > 100 || /^(📞|don.t miss|contact us)/iu.test(line)) out.why.push(line.replace(/^📞\s*/u, ""));
    else {
      const spec = toSpec(line);
      if (spec && !out.specs.some((s) => s.label.toLowerCase() === spec.label.toLowerCase())) out.specs.push(spec);
      else if (/\b(applications|operations|service equipment)$/i.test(line)) out.applications.push(line);
      else out.features.push(line);
    }
  }
  /* the description says it best, then the summary; a repeated sale line goes last */
  const rank = (l: string) => (/for sale$/i.test(l) ? 2 : p.description.some((d) => d.includes(l)) ? 0 : 1);
  out.why.sort((a, b) => rank(a) - rank(b));
  const facts = out.specs.filter((x) => !/^(equipment type|condition note|configuration|model|qty)$/i.test(x.label));
  out.highlights = facts.length > 1 ? facts.slice(0, 5) : out.features.slice(0, 5).map((value) => ({ label: "", value }));
  return out;
}
