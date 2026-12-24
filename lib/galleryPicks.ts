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
  { src: c + "SL-13-78c5cac68d.webp", w: 1400, h: 1050, caption: "Slickline truck with its crane mast stowed, 2012 Kenworth T440", alt: "White slickline truck on a Kenworth T440 with a long crane mast over the cab" },
  { src: c + "2006-Peterbuilt-169-1-b9eb77271c.webp", w: 1400, h: 1047, caption: "E-Line cased hole truck, 2009 Peterbilt", alt: "Grey Peterbilt cased hole truck with a red stripe, seen from the front corner" },
  { src: c + "2008-Peterbuilt-508-17-a1f68a8381.webp", w: 814, h: 1086, caption: "Wireline drum, 2008 Peterbilt cased hole truck", alt: "Drum wound with electric line cable inside a cased hole truck", detail: true },
  { src: c + "IMG-1666e-9160c06d97.webp", w: 1400, h: 1050, caption: "Slickline truck with crane, 2010 Kenworth T800", alt: "Side view of a slickline truck on a Kenworth T800 with its crane folded along the roof" },
  { src: c + "MZAC7303-scaled-c87f3ea1be.webp", w: 1050, h: 1400, caption: "BenchMark AM3K measuring head", alt: "BenchMark AM3K measuring head with its guide wheels, standing on a workbench", detail: true },
  { src: c + "SLK6-I4-6-ec8a29d52c.webp", w: 1400, h: 1050, caption: "Slickline truck with crane, 2005 International 4400", alt: "White slickline truck on an International 4400 with side steps down" },
  { src: c + "IMG-1667e-0675c9ce3e.webp", w: 1400, h: 1050, caption: "Rear deck and mast, 2010 Kenworth T800 slickline truck", alt: "Rear corner of a slickline truck showing the mast, platform and open side compartments", detail: true },
  { src: c + "2011-Synergy-Peterbilt-6-e27abac277.webp", w: 1067, h: 823, caption: "Drum and guard, 2011 Peterbilt 348 cased hole truck", alt: "Electric line drum behind a perforated steel guard inside a cased hole truck", detail: true },
  { src: c + "IMG-1701-576d905310.webp", w: 1400, h: 1050, caption: "Operator controls facing the drum window, slickline truck", alt: "Slickline operator control panel with gauges under the drum viewing window", detail: true },
  { src: c + "IMG-1683e-7d6804ab60.webp", w: 1050, h: 1400, caption: "Swab rig from the front, 2015 Kenworth T800", alt: "Front view of a Kenworth T800 swab rig with its derrick laid over the cab" },
  { src: c + "2008-Peterbuilt-508-1-b7032daf44.webp", w: 1400, h: 1050, caption: "E-Line cased hole truck, 2008 Peterbilt", alt: "Side view of a white Peterbilt cased hole truck in a gravel yard" },
  { src: c + "IMG-1686e-1e3308279d.webp", w: 1400, h: 1050, caption: "Swab rig, 2014 Kenworth T800", alt: "Side view of a Kenworth T800 swab rig with yellow handrails" },
  { src: c + "YKTR1720-crop-scaled-984517a693.webp", w: 1400, h: 788, caption: "Warrior 7 logging system panel", alt: "Warrior 7 logging panel and power supply in a rack", detail: true },

  { src: c + "Cased-Hole-exterior-back-scaled-e24097a1b3.webp", w: 1400, h: 1050, caption: "E-Line cased hole truck, 2015 Kenworth T800", alt: "White Kenworth T800 cased hole truck with blue graphics, seen from the rear corner" },
  { src: c + "eline107-1294-scaled-5a5bc3259c.webp", w: 1050, h: 1400, caption: "Cased hole truck #107", alt: "Black and white cased hole truck seen from the front corner" },
  { src: c + "SL-8-b36f83778a.webp", w: 1400, h: 1050, caption: "Slickline truck with crane, 2011 Kenworth T440", alt: "White Kenworth T440 slickline truck with crane inside a workshop" },
  { src: c + "drum-73c1ef9795.webp", w: 1400, h: 1050, caption: "Wireline drum, 2015 Kenworth T800 cased hole truck", alt: "Full drum of electric line cable inside a cased hole truck", detail: true },
  { src: c + "2013-Peterbuilt-817-2-723d1cb1e6.webp", w: 1253, h: 940, caption: "Cased hole truck, 2013 Peterbilt", alt: "White and grey Peterbilt cased hole truck in a gravel yard" },
  { src: c + "2013-Peterbuilt-817-5-2f15b39cb7.webp", w: 806, h: 1075, caption: "Cable reel, 2013 Peterbilt cased hole truck", alt: "Reel of heavy cable in a side compartment of a cased hole truck", detail: true },
  { src: c + "SL-17-scaled-0d1476e67c.webp", w: 1400, h: 1050, caption: "Slickline truck with crane, 2010 Kenworth T800", alt: "White Kenworth T800 slickline truck with its crane folded over the roof", pastOnly: true },
  { src: c + "IMG-3444-08e363d294.webp", w: 640, h: 480, caption: "Winch controls, 2015 Kenworth T800 cased hole truck", alt: "Winch control panel with buttons, a display and a joystick", detail: true },
  { src: c + "SL-7-4bfc64a620.webp", w: 1400, h: 1050, caption: "Enclosed cab side, 2011 Kenworth T440 slickline truck", alt: "Side of a Kenworth T440 slickline truck in a workshop" },

  /* Slickline Company Assets (a company for sale): its own vehicles, yard and tools */
  { src: c + "SL-696e3c5cde.webp", w: 1400, h: 1050, caption: "Slickline trucks and pickups, Slickline Company Assets", alt: "Two white slickline trucks with cranes parked beside white pickup trucks in a gravel yard" },
  { src: c + "TRK-1-8ed884e81e.webp", w: 1400, h: 1050, caption: "RAM 2500 work pickup, Slickline Company Assets", alt: "White RAM 2500 crew cab pickup with a long bed, parked in a gravel yard" },
  { src: c + "MSC-T2-db506a040d.webp", w: 1050, h: 1400, caption: "Tool bench, Slickline Company Assets", alt: "Workbench covered with slickline tools, sinker bars and fittings", detail: true },
  { src: c + "TLS-2-8d66a9d5e3.webp", w: 1400, h: 1050, caption: "Spare parts wall, Slickline Company Assets", alt: "Pegboard wall of bagged spare parts and seals above a workbench", detail: true },
  { src: c + "TRK-5-61c26aa887.webp", w: 1400, h: 1050, caption: "Ford F-250 work pickup, Slickline Company Assets", alt: "White Ford F-250 crew cab pickup seen from the front corner" },
  { src: c + "MSC-5-097b68aafb.webp", w: 1400, h: 1050, caption: "Hyster 50 forklift, Slickline Company Assets", alt: "Yellow Hyster 50 forklift inside a workshop" },
  { src: c + "MSC-T1-6ccf9e8d2f.webp", w: 1050, h: 1400, caption: "Tool shelves, Slickline Company Assets", alt: "Metal shelves holding slickline tools and blue-capped tool sections", detail: true },
  { src: c + "MSC-3-3e5052858b.webp", w: 1050, h: 1400, caption: "Cable spools in the yard, Slickline Company Assets", alt: "Large blue cable spools standing in an open yard", detail: true },
];
