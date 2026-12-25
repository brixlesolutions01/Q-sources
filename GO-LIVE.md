# Replacing the WordPress site with this one

The new site goes into the folder WordPress uses now. The domain, its DNS and
its SSL certificate stay as they are. Pick a quiet time; visitors may see
errors for about 10 to 15 minutes.

## Before the day

1. The contact form email arrives in a test from staging.
2. The client has approved the Privacy Policy page and the product list
   (prices, sold units).
3. In cPanel, **Domains**: note the *document root* of `q-resources.com`
   (usually `public_html`) and of `staging.q-resources.com`. The staging
   folder may be inside the live one.
4. In cPanel, **FTP Accounts**: make an account whose folder is exactly the
   live document root. Add it in GitHub (Settings → Secrets → Actions) as
   `LIVE_FTP_SERVER`, `LIVE_FTP_USERNAME`, `LIVE_FTP_PASSWORD`.
5. `LIVE_CONTACT_TO` (the client's email address) is saved in GitHub. Contact
   form requests on the live site go there; staging keeps its test address.
6. In GoDaddy DNS, add for the main domain (only if no TXT record starting
   with `v=spf1` exists there; there must never be two):
   Type `TXT`, Name `@`, Value `v=spf1 a ip4:68.178.244.11 include:secureserver.net ~all`

## On the day

1. **Back up**: cPanel → Backup → download the home directory AND the
   WordPress database. Check that both files downloaded completely.
2. In File Manager (turn on "Show Hidden Files"), make a folder
   `wordpress-old` **outside** the live document root, and move the WordPress
   files into it: `index.php`, `.htaccess`, `wp-config.php`, every `wp-*`
   file and folder, `xmlrpc.php`, `license.txt`, `readme.html`.
   **Leave** the staging folder, `.well-known`, `cgi-bin` and anything you
   don't recognise. Don't delete anything, and don't touch the database.
3. GitHub → Actions → **Deploy to LIVE website** → Run workflow on `main`,
   type `LIVE`.
4. If photos were uploaded in the staging admin, copy the contents of
   staging's `uploads` folder into the live `uploads` folder.

## Check straight away

- https://www.q-resources.com opens the new site, and http:// and the address
  without www forward to it.
- Old addresses open the new pages: https://www.q-resources.com/product/pf2013-817/
  and https://www.q-resources.com/product-category/slickline/
- `/admin/` login works, and a contact form request arrives by email.
- https://www.q-resources.com/sitemap.xml opens; submit it in Google Search
  Console.

## Going back

Move the new site's files out of the live folder and move the contents of
`wordpress-old` back. The WordPress database was never changed, so the old
site works as before. Keep `wordpress-old` and the backup for at least a month.

## Good to know

- Staging and live share one CMS database: a product changed in either admin
  changes on both sites. Use only the live admin after the launch.
- Don't delete `staging-ssl.yml` and the `CPANEL_*` secrets until staging is
  switched off: staging's certificate depends on them.
