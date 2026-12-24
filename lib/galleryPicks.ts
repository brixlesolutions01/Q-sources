/* The photos chosen for the Gallery page, best first. Which section a photo
   goes in is not written here: the page looks up the unit it belongs to in
   the CMS, so marking a unit as sold moves its photos from "Equipment in
   Focus" to "Previously Handled Equipment" by itself. */
/* pastOnly: this truck was sold, but a listing still for sale also uses the
   photo, so it may never show as current equipment.
   detail: a close-up (drum, panel, tool) rather than a whole truck: the page
   shows these smaller, in rows of four between the bigger truck rows. */
export type Pick = { src: string; w: number; h: number; caption: string; alt: string; pastOnly?: boolean; detail?: boolean };

const c = "/assets/images/catalog/";

export const PICKS: Pick[] = [
  { src: c + "slickline-truck-with-crane-2012-kenworth-t440-04.webp", w: 1400, h: 1050, caption: "Slickline truck with its crane mast stowed, 2012 Kenworth T440", alt: "White slickline truck on a Kenworth T440 with a long crane mast over the cab" },
  { src: c + "cased-hole-truck-2009-peterbilt-01.webp", w: 1400, h: 1047, caption: "E-Line cased hole truck, 2009 Peterbilt", alt: "Grey Peterbilt cased hole truck with a red stripe, seen from the front corner" },
  { src: c + "cased-hole-truck-2008-peterbilt-08.webp", w: 814, h: 1086, caption: "Wireline drum, 2008 Peterbilt cased hole truck", alt: "Drum wound with electric line cable inside a cased hole truck", detail: true },
  { src: c + "slickline-truck-with-crane-2010-kenworth-t800-02.webp", w: 1400, h: 1050, caption: "Slickline truck with crane, 2010 Kenworth T800", alt: "Side view of a slickline truck on a Kenworth T800 with its crane folded along the roof" },
  { src: c + "benchmark-am3k-measuring-head-01.webp", w: 1050, h: 1400, caption: "BenchMark AM3K measuring head", alt: "BenchMark AM3K measuring head with its guide wheels, standing on a workbench", detail: true },
  { src: c + "slickline-truck-with-crane-2005-international-4400-01.webp", w: 1400, h: 1050, caption: "Slickline truck with crane, 2005 International 4400", alt: "White slickline truck on an International 4400 with side steps down" },
  { src: c + "slickline-truck-with-crane-2010-kenworth-t800-04.webp", w: 1400, h: 1050, caption: "Rear deck and mast, 2010 Kenworth T800 slickline truck", alt: "Rear corner of a slickline truck showing the mast, platform and open side compartments", detail: true },
  { src: c + "cased-hole-truck-2011-peterbilt-348-05.webp", w: 1067, h: 823, caption: "Drum and guard, 2011 Peterbilt 348 cased hole truck", alt: "Electric line drum behind a perforated steel guard inside a cased hole truck", detail: true },
  { src: c + "slickline-truck-with-crane-2012-kenworth-t440-08.webp", w: 1400, h: 1050, caption: "Operator controls facing the drum window, slickline truck", alt: "Slickline operator control panel with gauges under the drum viewing window", detail: true },
  { src: c + "swab-rig-2015-kenworth-t800-03.webp", w: 1050, h: 1400, caption: "Swab rig from the front, 2015 Kenworth T800", alt: "Front view of a Kenworth T800 swab rig with its derrick laid over the cab" },
  { src: c + "cased-hole-truck-2008-peterbilt-01.webp", w: 1400, h: 1050, caption: "E-Line cased hole truck, 2008 Peterbilt", alt: "Side view of a white Peterbilt cased hole truck in a gravel yard" },
  { src: c + "swab-rig-2014-kenworth-t800-01.webp", w: 1400, h: 1050, caption: "Swab rig, 2014 Kenworth T800", alt: "Side view of a Kenworth T800 swab rig with yellow handrails" },
  { src: c + "2-warrior-7-system-panels-01.webp", w: 1400, h: 788, caption: "Warrior 7 logging system panel", alt: "Warrior 7 logging panel and power supply in a rack", detail: true },

  { src: c + "cased-hole-truck-2015-kenworth-t800-02.webp", w: 1400, h: 1050, caption: "E-Line cased hole truck, 2015 Kenworth T800", alt: "White Kenworth T800 cased hole truck with blue graphics, seen from the rear corner" },
  { src: c + "cased-hole-truck-107-01.webp", w: 1050, h: 1400, caption: "Cased hole truck #107", alt: "Black and white cased hole truck seen from the front corner" },
  { src: c + "slickline-truck-with-crane-2011-kenworth-t440-03.webp", w: 1400, h: 1050, caption: "Slickline truck with crane, 2011 Kenworth T440", alt: "White Kenworth T440 slickline truck with crane inside a workshop" },
  { src: c + "cased-hole-truck-2015-kenworth-t800-10.webp", w: 1400, h: 1050, caption: "Wireline drum, 2015 Kenworth T800 cased hole truck", alt: "Full drum of electric line cable inside a cased hole truck", detail: true },
  { src: c + "cased-hole-truck-2013-peterbilt-01.webp", w: 1253, h: 940, caption: "Cased hole truck, 2013 Peterbilt", alt: "White and grey Peterbilt cased hole truck in a gravel yard" },
  { src: c + "cased-hole-truck-2013-peterbilt-05.webp", w: 806, h: 1075, caption: "Cable reel, 2013 Peterbilt cased hole truck", alt: "Reel of heavy cable in a side compartment of a cased hole truck", detail: true },
  { src: c + "slickline-company-assets-02.webp", w: 1400, h: 1050, caption: "Slickline truck with crane, 2010 Kenworth T800", alt: "White Kenworth T800 slickline truck with its crane folded over the roof", pastOnly: true },
  { src: c + "cased-hole-truck-2015-kenworth-t800-18.webp", w: 640, h: 480, caption: "Winch controls, 2015 Kenworth T800 cased hole truck", alt: "Winch control panel with buttons, a display and a joystick", detail: true },
  { src: c + "slickline-truck-with-crane-2011-kenworth-t440-02.webp", w: 1400, h: 1050, caption: "Enclosed cab side, 2011 Kenworth T440 slickline truck", alt: "Side of a Kenworth T440 slickline truck in a workshop" },

  /* Slickline Company Assets (a company for sale): its own vehicles, yard and tools */
  { src: c + "slickline-company-assets-11.webp", w: 1400, h: 1050, caption: "Slickline trucks and pickups, Slickline Company Assets", alt: "Two white slickline trucks with cranes parked beside white pickup trucks in a gravel yard" },
  { src: c + "slickline-company-assets-16.webp", w: 1400, h: 1050, caption: "RAM 2500 work pickup, Slickline Company Assets", alt: "White RAM 2500 crew cab pickup with a long bed, parked in a gravel yard" },
  { src: c + "slickline-company-assets-37.webp", w: 1050, h: 1400, caption: "Tool bench, Slickline Company Assets", alt: "Workbench covered with slickline tools, sinker bars and fittings", detail: true },
  { src: c + "slickline-company-assets-24.webp", w: 1400, h: 1050, caption: "Spare parts wall, Slickline Company Assets", alt: "Pegboard wall of bagged spare parts and seals above a workbench", detail: true },
  { src: c + "slickline-company-assets-20.webp", w: 1400, h: 1050, caption: "Ford F-250 work pickup, Slickline Company Assets", alt: "White Ford F-250 crew cab pickup seen from the front corner" },
  { src: c + "slickline-company-assets-35.webp", w: 1400, h: 1050, caption: "Hyster 50 forklift, Slickline Company Assets", alt: "Yellow Hyster 50 forklift inside a workshop" },
  { src: c + "slickline-company-assets-36.webp", w: 1050, h: 1400, caption: "Tool shelves, Slickline Company Assets", alt: "Metal shelves holding slickline tools and blue-capped tool sections", detail: true },
  { src: c + "slickline-company-assets-33.webp", w: 1050, h: 1400, caption: "Cable spools in the yard, Slickline Company Assets", alt: "Large blue cable spools standing in an open yard", detail: true },
];
