/* Image from the live site at a smaller size, through the same wp.com
   image CDN the live site itself uses. Other URLs are returned as-is. */
export const sized = (url: string, w: number) =>
  url.startsWith("https://www.q-resources.com/") ? `https://i0.wp.com/${url.replace(/^https:\/\//, "")}?w=${w}&ssl=1` : url;
