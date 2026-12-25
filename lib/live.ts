/* The website's real address. Only a live build (npm run build:live) sets
   NEXT_PUBLIC_SITE_LIVE=1; every other build is staging and stays hidden from search engines. */
export const LIVE = process.env.NEXT_PUBLIC_SITE_LIVE === "1";
export const LIVE_URL = "https://www.q-resources.com";

/* pages that stay out of search engines on the live site too */
export const HIDDEN_PAGE = LIVE ? { robots: { index: false, follow: false }, alternates: { canonical: null } } : {};
