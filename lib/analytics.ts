import { LIVE } from "./live";

/* Google Analytics 4 measurement ID ("G-XXXXXXXXXX", from GA4 > Admin > Data
   streams). While it is empty, no tag is added. */
const GA4_ID: string = "G-MFH5682YE5";

/* Only the live website is measured, so staging visits never mix into its numbers. */
export const GA_ID = LIVE ? GA4_ID : "";

/* The admin and login pages are not counted. */
export const GA_SCRIPT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());if(!/^\\/(admin|login)(\\/|$)/.test(location.pathname))gtag('config','${GA_ID}');`;
