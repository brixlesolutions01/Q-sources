# Q-sources

This is the **staging** website, not the live one. It must never be indexed by search engines.

- Keep the noindex/nofollow robots meta tags (robots, googlebot, bingbot, etc.) in the `<head>` of `index.html`, and add the same tags to every new HTML page.
- Keep `.htaccess`, which sends the `X-Robots-Tag: noindex, nofollow` header on every response.
- Never add a sitemap, and never remove or weaken these tags.
- Don't add `Disallow: /` to a robots.txt: it stops crawlers from reading the noindex tags, so pages already indexed would stay in search results.
