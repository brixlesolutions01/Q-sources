# Photo copies: the extra ~22 MB

Commit `03375b5` (product page redesign) added a folder of smaller copies of
the catalog photos. This note explains what they are, why they exist, and
what they cost.

## What was added

`public/assets/images/catalog/1000/`: a 1000px-wide copy of each of the
214 catalog photos, 22 MB in total.

The catalog folder now holds:

| Folder | What | Size |
|---|---|---|
| `catalog/` | the photos themselves, at most 1400px wide | 31 MB |
| `catalog/1000/` | 1000px copies, **new** | 22 MB |
| `catalog/600/` | 600px copies (already there) | 13 MB |
| `catalog/240/` | thumbnails (already there) | 3 MB |

## Why

The big photo on a product page used to load the full 1400px photo on
every screen, up to about 420 KB each (150 KB on average). Most screens
show that photo at about 600–1000 real pixels, so they downloaded more
than they could show.

The page now gives the browser all three sizes (`srcset` in
`lib/img.ts`), and the browser picks the smallest one that is still sharp
on that screen:

| Screen | File it loads | Average size |
|---|---|---|
| Phone with a normal screen | 600px | about 60 KB |
| Laptop / desktop, and most phones | 1000px | about 105 KB |
| Phones with very sharp screens | the 1400px photo | about 150 KB |

Most visitors now load about 30% less per big photo. Photos are also
fetched ahead while someone browses a listing, so the saving adds up
across a 20-photo listing.

## What it costs

- **The repository** is 22 MB bigger, once.
- **The next deploy** uploads those 22 MB once, so it takes a few minutes
  longer. The FTP step (`SamKirkland/FTP-Deploy-Action`) remembers what is
  already on the server and only uploads changed files, so later deploys
  are not slower.
- **The server** uses 22 MB more disk space.

## Photos uploaded in the admin panel

These are separate from the catalog photos above: they are not in the
repository and are not part of the deploy.

- From now on, each new photo uploaded in the admin panel also gets 600px
  and 1200px copies, saved on the server next to it
  (`/uploads/YYYY/MM/600/` and `/uploads/YYYY/MM/1200/`), by
  `public/api/admin/upload.php`. This needs PHP's GD extension, which
  cPanel hosts normally have.
- Photos uploaded before this change have no copies. The page notices the
  missing copy and shows the full photo instead, so nothing breaks; those
  photos just load at full size as before.

## Check after the next deploy

1. Open a product page: the big photo shows, and in the browser's Network
   tab its address contains `/catalog/1000/` or `/catalog/600/`.
2. In the admin panel, upload one photo to a product: on the server,
   `600/` and `1200/` folders appear next to it.

## New catalog photos

`scripts/localize-images.mjs` (run by `npm run import`) now makes the
240, 600 and 1000px copies for any photo it imports. If a photo is added
to `public/assets/images/catalog/` by hand, it needs the three copies
too, or that photo will be missing at those sizes.

## To undo

Delete `public/assets/images/catalog/1000/`, and in `lib/img.ts` remove
the 1000 size from `sized()` and `srcSetFor()`. The page then uses the
600px copy and the full photo, as before.
