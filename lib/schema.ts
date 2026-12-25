/* Structured data (schema.org) for search engines: who the company is, where a
   page sits on the website, and priced listings. Never shown on the page. */

import { CONTACT_EMAIL, CONTACT_PHONE, productUrl, type Product } from "./data";
import { SITE_URL } from "./seo";

const NAME = "Quantum Resource Facilius, LLC";
const ORG = `${SITE_URL}/#organization`;
const abs = (path: string) => (path.startsWith("/") ? SITE_URL + path : path);

/* home page */
export function companyData(profiles: string[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG,
        name: NAME,
        alternateName: ["Q-Resources", "Quantum Resource Facilius"],
        url: abs("/"),
        logo: abs("/assets/images/apple-touch-icon.png"),
        image: abs("/assets/images/oilfield-rig-hero.webp"),
        email: CONTACT_EMAIL,
        telephone: CONTACT_PHONE.href.replace("tel:", ""),
        address: { "@type": "PostalAddress", addressLocality: "Providence", addressRegion: "UT", postalCode: "84332", addressCountry: "US" },
        founder: { "@type": "Person", name: "Russ Porath" },
        sameAs: profiles,
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: abs("/"), name: "Quantum Resource Facilius", alternateName: "Q-Resources", inLanguage: "en", publisher: { "@id": ORG } },
    ],
  };
}

/* Home / ... / this page */
export function breadcrumbData(trail: { label: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ label: "Home", href: "/" }, ...trail].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: abs(c.href) })),
  };
}

/* A listing with a price. Search engines reject a product without one, so
   "ask for the price" listings have none of this. */
export function productData(p: Product, description: string) {
  const price = /^\s*(?:US)?\$?\s*(\d[\d,]*(?:\.\d{1,2})?)\s*(?:USD)?\s*$/i.exec(p.price)?.[1].replace(/,/g, "");
  if (!price || !Number(price)) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description,
    ...(p.sku.trim() ? { sku: p.sku.trim() } : {}),
    image: p.images.slice(0, 5).map(abs),
    offers: {
      "@type": "Offer",
      url: abs(productUrl(p.slug)),
      price,
      priceCurrency: "USD",
      availability: `https://schema.org/${p.sold ? "SoldOut" : "InStock"}`,
      itemCondition: "https://schema.org/UsedCondition",
      seller: { "@type": "Organization", "@id": ORG, name: NAME },
    },
  };
}
