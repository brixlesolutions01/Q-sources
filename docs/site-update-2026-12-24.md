# Site update, 24 December 2026

This note covers two things:

1. What this update changes on the site.
2. What still has to be done later in the CMS, the database and the
   product listings.

The code and `public/api/seed.json` already have every change below. The
staging database (read through `/api/products.php`) does not yet. Staging
shows what the database says, so until the to-do list is done, staging will
not match the local site.

Listing status comes from the Google Sheet "Q-Resources Equipment
Inventory". When the sheet and anything else disagree, the sheet is right.

## Part 1: What changed

### Listings and status

- These units are now sold, as the sheet says (in `scripts/make-seed.mjs`,
  `SOLD`):
  - Cased Hole Truck – 2008 Peterbilt
  - Cased Hole Truck – 2009 Peterbilt
  - Slickline truck with Crane, 2012 Kenworth T440 (SLK-04)
- 4 listings now sit in the category the sheet gives them
  (`SHEET_CATEGORIES` in `make-seed.mjs`):
  - Warrior panels, BenchMark AM3K and BenchMark winchman panels: Support
    Equipment only.
  - Slickline Company Assets: Companies for Sale only.
- One more tooling listing (2-3/4" probe radials and gamma ray) is hidden,
  like the other tooling listings the client asked to remove.
- Listing names and descriptions are unchanged.

### Sold units

- Sold units never appear on the home page: not in Featured, not in the
  equipment list, not in the category cards, not in the search.
- On All Equipment and on category pages, sold units come after every unit
  for sale. The "Sold" filter lists them.
- The home page counts only units for sale (hero "10 Listings", category
  card counts).

### Order

- Every list is sorted by model year, newest first: for sale first, then
  sold. The year comes from the "Year" spec, else the title, else the
  summary (`modelYear` in `lib/data.ts`).

### Categories

- There are now 5 categories, in this order: E-Line & Cased Hole, Slickline
  Equipment, Swab Rigs, Support Equipment, Companies for Sale. They show on
  the home page, on All Equipment and in the footer.
- Downhole Tooling, Coiled Tubing and PCE are hidden while they have no
  listings. They are kept in `RESTING_CATEGORIES` in `lib/data.ts`, so the
  admin can still choose them. To bring one back, move it into
  `CATEGORIES`.

### Same numbers on every page

- Home, Gallery and All Equipment now all show 10 for sale and 8 sold.
  Before, the Gallery left out Companies for Sale (9 "in stock") and counted
  the removed tooling listings as handled units (14).
- Gallery hero: "10 listings for sale" and "8 previously handled". The
  "2 videos" count is gone; the videos section stays.
- Home hero: "26 Yrs in the field" now reads "26 Yrs in the oilfield", in
  all 17 languages.

### Gallery

- "Equipment in Focus" filters are the site's categories, in the site's
  order. They show no counts, and the "Close-ups" filter is gone.
- A new "Companies for Sale" filter shows 8 photos of Slickline Company
  Assets: the yard, the pickups, the forklift, tools and cable spools
  (`lib/galleryPicks.ts`).
- "Show all photos" is black (orange on hover) in the light section, and
  orange in the dark "Previously Handled" section. Before, the dark one was
  white text on a white button.

### Photos

- 14 new photos from the Drive folder "Slickline Company Assets" were added
  to the Slickline Company Assets listing: `MSC-T1` to `MSC-T14` in
  `public/assets/images/catalog/`, with 240, 600 and 1000px copies.
- One photo that was on that listing twice was taken off the list.
- The listing now has 90 photos (it had 77). Its photos are about 19 MB in
  all; the page loads small copies first.
- The other 21 photos in that Drive folder were already on the listing.

### Buttons

The same button styles are now used everywhere:

| Where | Main button | Second button |
|---|---|---|
| Light section, under a section | Black, orange on hover | — |
| Dark section | Orange, lighter on hover | White outline |
| Cards ("Enquire Now", "Details") | Orange | Black outline |

- All section buttons are one size: 52px high.
- Services page: the buttons in the light sections are black, as on the
  home page. "Browse Available Equipment" matches "Request Equipment" next
  to it. The hero's "Find Equipment" is the white outline button.
- Product page: "View All Equipment" under Related Equipment is black.
- Gallery: "Visit Our YouTube Channel" is black. "Browse Available
  Equipment" in the dark box at the bottom is the white outline button.
- Contact form: "Send request" has square corners like every other button.
- On phones, the two home hero buttons take the full width, as on the
  Services page.
- The old one-off button styles (`gl-btn-line`, `svp-btn-line`) were
  removed.

### Make Offer

- The Featured cards on the home page no longer show "Make Offer". Every
  card now shows only "Enquire Now" and "Details".
- Cards still show a real price when a listing has one.
- The product page still shows "Make Offer" under the title.

### Contact page

- The Location card in the hero now opens the address in Google Maps, and
  has the same hover as the Email and Phone cards.

### Related Equipment (product pages)

One rule for every product page (`components/RelatedSlider.tsx`):

- 4 to 6 listings, only units for sale, never sold ones.
- About 70% from the product's own category, the rest from other
  categories:
  - 4 or more others for sale in its category: 4 of them and 2 from other
    categories (6).
  - 3: those 3 and 1 from another category (4).
  - Fewer: what there is, topped up from other categories to 4.
- Its own category: newest first. Other categories: picked at random. The
  random pick is fixed per product (seeded by its slug), so a page always
  shows the same picks.
- Today E-Line has only one unit for sale, so its page shows 4 units from
  other categories. This fills in by itself as new units are added.

### Category addresses

Every category now has one address: `/all-equipment/<category>/`, for
example `/all-equipment/slickline/`. All Equipment itself stays at
`/all-equipment/`.

- Picking a category on All Equipment changes the address to that
  category's; picking "All" goes back to `/all-equipment/`. The page's
  title, H1, description and breadcrumb do not change.
- Each category's address is a pre-built page
  (`app/all-equipment/[cat]/page.tsx`), so it opens directly and on reload.
- Every category link uses it: the header menu, the mobile menu, the footer,
  the home page category cards and search, All Equipment's search, the
  product page breadcrumb, the Services page and the Gallery. The helper is
  `allEquipmentUrl()` in `lib/data.ts`.
- The footer now lists all 5 categories, Companies for Sale included, so the
  "More" button is gone.
- Old addresses still work and move to the new one: `/category/<key>/`,
  `/all-equipment/?cat=<key>` and `/companies-for-sale/`. Old links to a
  hidden category open `/all-equipment/`.
- The visible breadcrumbs read the same as before; only where the category
  link goes has changed.

## Part 2: To do later (CMS, database, listings)

Do these in `/admin/` when the database is updated for going live. Tick each
one off here when it is done.

Last checked against the staging database: 24 December 2026.

### Mark as Sold

These units are sold in the sheet but still Available in the database:

- [ ] Cased Hole Truck – 2008 Peterbilt (`pf2008-508`, SKU PF2008-508)
- [ ] Cased Hole Truck – 2009 Peterbilt (`pf2009-169`, SKU PF2009-169)
- [ ] Slickline truck with Crane, 2012 Kenworth T440
  (`slickline-truck-with-crane-3`, SKU SLK-04)

Until this is done, staging shows these 3 as for sale. They also stay out
of the Gallery's "Previously Handled" section, and the counts differ from
the local site.

### The 2010 Kenworth T800 test entry

The database has a test listing in place of the real sold unit:

| | Database now | Should be |
|---|---|---|
| Title | Slickline Truck with Crane – 2010 Kenworth T800 | Slickline truck with Crane, 2010 Kenworth T800 |
| Slug | `slickline-truck-with-crane-2010-kenworth-t800` | `slickline-truck-with-mast-crane` |
| SKU | TEST-SLK-001 | SLK-01 |
| Photos | 1 | 12 (see `seed.json`) |
| Featured | yes | no |
| Sold | yes | yes |

- [ ] Replace the test entry with the real listing (slug, SKU, title, 12
  photos and description from `seed.json`), or delete it and add the real
  one.
- [ ] Take it off Featured. The site never shows a sold unit as featured,
  but the database should not say it is.

Don't mix it up with the other 2010 Kenworth T800,
`slickline-truck-with-crane` (SKU SLK-02), which is still for sale.

### Slickline Company Assets

- [ ] Upload the 14 new photos (`MSC-T1` to `MSC-T14`) to this listing.
  Put them after the other MSC (tools and spools) photos.
- [ ] Remove the duplicate photo: IMG_1645 was on the list twice
  (`IMG-1645e-1-…` and `IMG-1645e-…`). The site's list has 90 photos and
  the database has 77. The database's file names differ from the site's,
  so find the duplicate by eye.
- [ ] Check the cover photo. The database's first photo for this listing is
  named `slickline-truck-with-crane-2012-kenworth-t440-02.webp`.
- [ ] 3 more photos in the Drive folder are over 10 MB and could not be
  downloaded: 2 work truck photos and "MSC tools.jpg". Add them if they are
  not already among the listing's photos.

### Gallery photos on staging

The Gallery chooses its photos by file name (`lib/galleryPicks.ts`). The
staging database stores the listings' photos under different file names,
so none of the 30 chosen photos match there. Staging's Gallery falls back
to one photo per unit.

- [ ] Either store the photos in the database under the site's file names
  (`/assets/images/catalog/…`), or update `lib/galleryPicks.ts` to the
  database's names.

### Categories

- [ ] Nothing to change now: no listing in the database uses the hidden
  categories (Downhole Tooling, Coiled Tubing, PCE). A listing given one of
  them later will not show in a category until that category is moved back
  into `CATEGORIES` in `lib/data.ts`.

### Gallery videos

The new videos are in the Drive folder "Intro Videos": 10 files, about
2.7 GB. They are too big to put on the site as files.

- [ ] Upload them to the YouTube channel.
- [ ] Add each one in Admin > Gallery with its YouTube link, title and
  cover.
