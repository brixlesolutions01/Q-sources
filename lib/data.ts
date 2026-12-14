/* Site content: categories, inventory listings and featured units.
   When the backend is ready, these come from the API instead. */

export type Category = { key: string; label: string };

export type Item = {
  t: string;
  cat: string;
  catLabel: string;
  status: "available" | "sold";
  price: string;
  was?: string;
  spec: string;
  img: string | null;
  alt?: string;
  panel?: string;
  url: string;
};

export type Spot = {
  img: string;
  alt: string;
  badge: string;
  sku: string;
  cat: string;
  title: string;
  sub: string;
  price: string;
  url: string;
  thumbLabel: string;
  specs: [string, string][];
};

export const ALL_URL = "https://www.q-resources.com/product-category/all-items/";
export const CATEGORIES: Category[] = [
  {key:"companies", label:"Oilfield Companies for Sale"},
  {key:"slickline", label:"Slickline"},
  {key:"cased-hole", label:"Cased Hole"},
  {key:"swab-rigs", label:"Swab Rigs"},
  {key:"downhole-tooling", label:"Downhole Tooling"},
  {key:"drilling", label:"Drilling Rigs"},
  {key:"support", label:"Oilfield Support Equipment"}
];

/* Category slider photos: real q-resources.com listing photos of that category. */
export const CAT_IMGS: Record<string, string> = {
  "companies":"assets/images/slickline-company-trucks.jpg",
  "slickline":"assets/images/oilfield-truck-at-sunset.jpg",
  "cased-hole":"assets/images/cased-hole-wireline-truck.jpg",
  "coiled-tubing":"assets/images/coiled-tubing-unit.jpg",
  "swab-rigs":"assets/images/swab-rig-2015-kenworth-t800.jpg",
  "downhole-tooling":"assets/images/perforating-guns.jpg",
  "frac":"assets/images/frac-equipment.jpg",
  "drilling":"assets/images/drilling-rig.jpg",
  "support":"assets/images/warrior-logging-system.jpg"
};
export const CAT_ALTS: Record<string, string> = {
  "companies":"Slickline company trucks lined up in a yard — oilfield company for sale",
  "slickline":"Slickline truck with crane and mast at sunset",
  "cased-hole":"Cased hole wireline truck outdoors",
  "coiled-tubing":"Coiled tubing unit in the field",
  "swab-rigs":"2015 Kenworth T800 swab rig",
  "downhole-tooling":"Perforating guns in their shipping crate — downhole tooling",
  "frac":"Frac equipment on location",
  "drilling":"Drilling rig silhouetted at sunset",
  "support":"Warrior logging system panel and power supply — support equipment"
};

export const ITEMS: Item[] = [
  {t:"Cased Hole Truck — 2011 Peterbilt 348", cat:"cased-hole", catLabel:"Cased Hole · E-Line", status:"available", price:"Make Offer", spec:"98,325 miles · 9/32″ line — 31,230′ · Complete Warrior System · SDS Shooting Panel · Job Ready", img:"assets/images/cased-hole-2011-peterbilt-348.jpg", alt:"2011 Peterbilt 348 cased hole wireline truck in a workshop", url:"https://www.q-resources.com/product/cased-hole-truck-2011-peterbilt-348/"},
  {t:"Swab Rig, 2015 Kenworth T800", cat:"swab-rigs", catLabel:"Swab Rigs", status:"available", price:"Inquire for price", spec:"Tandem axle · Sandline drum configured for 15/32″ sandline · Built for demanding swabbing work", img:"assets/images/swab-rig-2015-kenworth-t800.jpg", alt:"2015 Kenworth T800 tandem axle swab rig truck", url:"https://www.q-resources.com/product/swab-rig-kenworth-2015-t800/"},
  {t:"Swab Rig, 2014 Kenworth T800", cat:"swab-rigs", catLabel:"Swab Rigs", status:"available", price:"Inquire for price", spec:"Kenworth T800 swab rig — details on the live listing", img:"assets/images/swab-rig-2015-kenworth-t800.jpg", alt:"Kenworth T800 swab rig in an equipment yard", url:"https://www.q-resources.com/product/swab-rig-2/"},
  {t:"Cased Hole Truck – 2008 Peterbilt", cat:"cased-hole", catLabel:"Cased Hole", status:"available", price:"Inquire for price", spec:"ASEP truck — full details on the live listing", img:"assets/images/cased-hole-wireline-truck.jpg", alt:"Peterbilt cased hole wireline truck outdoors", url:ALL_URL},
  {t:"Cased Hole Truck – 2009 Peterbilt", cat:"cased-hole", catLabel:"Cased Hole", status:"available", price:"Inquire for price", spec:"Cased hole / e-line truck — full details on the live listing", img:"assets/images/wireline-truck-at-sunset.jpg", alt:"Wireline truck at sunset in the field", url:ALL_URL},
  {t:"Slickline Truck with Crane, 2010 Kenworth T800", cat:"slickline", catLabel:"Slickline", status:"available", price:"Inquire for price", spec:"Versatile slickline truck with crane — Kenworth T800", img:"assets/images/oilfield-truck-at-sunset.jpg", alt:"White slickline truck with mast against mountains at sunset", url:ALL_URL},
  {t:"Slickline Truck with Crane, 2012 Kenworth T440", cat:"slickline", catLabel:"Slickline", status:"available", price:"Inquire for price", spec:"Versatile slickline truck with crane — Kenworth T440", img:"assets/images/oilfield-truck-at-sunset.jpg", alt:"Slickline truck with crane and mast in an equipment yard", url:ALL_URL},
  {t:"Slickline Truck with Crane, 2003 International 4400", cat:"slickline", catLabel:"Slickline", status:"available", price:"Inquire for price", spec:"Versatile slickline truck with crane — International 4400", img:"assets/images/slickline-service-truck.jpg", alt:"Slickline service truck parked outdoors", url:ALL_URL},
  {t:"Slickline Truck with Crane, 2005 International 4400", cat:"slickline", catLabel:"Slickline", status:"available", price:"Inquire for price", spec:"Versatile slickline truck with crane — International 4400", img:"assets/images/slickline-service-truck.jpg", alt:"International 4400 slickline truck with crane", url:ALL_URL},
  {t:"Slickline Company Assets", cat:"companies", catLabel:"Companies for Sale · Slickline", status:"available", price:"Inquire for price", spec:"Complete slickline operation offered as company assets", img:"assets/images/oilfield-truck-at-sunset.jpg", alt:"Slickline company equipment in a yard at sunset", url:ALL_URL},
  {t:"Drilling Company Assets", cat:"drilling", catLabel:"Drilling Rigs · Companies for Sale", status:"available", price:"Inquire — negotiable", spec:"Rocky Mountains · 10,000 sq ft shop · 3 rigs incl. 2011 Longyear LF70 · Owner retiring", img:"assets/images/drilling-rig.jpg", alt:"Drilling rig silhouetted at sunset", url:"https://www.q-resources.com/product/drilling-company-assets/"},
  {t:"2 Warrior 7 System Panels", cat:"support", catLabel:"Support Equipment", status:"available", price:"Inquire for price", spec:"Warrior 7 logging system panels — pair", img:null, panel:"Warrior 7", url:"https://www.q-resources.com/product/warrior-sds-logging-panel/"},
  {t:"BenchMark AM3K Measuring Head", cat:"support", catLabel:"Support Equipment", status:"available", price:"Inquire for price", spec:"BenchMark wireline measuring head", img:null, panel:"BenchMark AM3K", url:ALL_URL},
  {t:"BenchMark AMS4A047-1 Winchman Panels", cat:"support", catLabel:"Support Equipment", status:"available", price:"Inquire for price", spec:"BenchMark winchman panels", img:null, panel:"Winchman Panels", url:ALL_URL},
  {t:"Tooling – Perforating Guns", cat:"downhole-tooling", catLabel:"Downhole Tooling", status:"available", price:"Inquire for price", spec:"Perforating gun tooling — view products on the live listing", img:null, panel:"Perforating Guns", url:"https://www.q-resources.com/product/tooling-perforating-guns/"},
  {t:"Tooling: 2 Used Probe 40 Arm Calipers", cat:"downhole-tooling", catLabel:"Downhole Tooling", status:"available", price:"Inquire for price", spec:"Pair of used Probe 40 arm calipers", img:null, panel:"Probe Calipers", url:ALL_URL},
  {t:"Tooling: 2 — 2-3/4″ 3×5 Bond Tools with Gamma Ray", cat:"downhole-tooling", catLabel:"Downhole Tooling", status:"available", price:"Inquire for price", spec:"Bond tools with gamma ray — pair", img:null, panel:"Bond Tools", url:ALL_URL},
  {t:"Tooling: 2 — 2-3/4″ Teckco Bond Tools", cat:"downhole-tooling", catLabel:"Downhole Tooling", status:"available", price:"Inquire for price", spec:"Teckco bond tools — pair", img:null, panel:"Teckco Tools", url:ALL_URL},
  {t:"Tooling: 2-3/4″ Probe Radials and Gamma CCL’s", cat:"downhole-tooling", catLabel:"Downhole Tooling", status:"available", price:"Inquire for price", spec:"Probe radials with gamma CCLs", img:null, panel:"Probe Radials", url:"https://www.q-resources.com/product/probe-radial-gamma-ray-ccls/"},
  {t:"Tooling: Probe 2-3/4″ 6 Magnet Collar Locator for Big Pipe", cat:"downhole-tooling", catLabel:"Downhole Tooling", status:"available", price:"Inquire for price", spec:"6 magnet collar locator for big pipe", img:null, panel:"Collar Locator", url:"https://www.q-resources.com/product/probe-2-3-4-6-magnet-collar-locator-big-pipe/"},
  {t:"Cased Hole Truck – 2013 Peterbilt", cat:"cased-hole", catLabel:"Cased Hole", status:"sold", price:"Sold", spec:"2013 Peterbilt · Extreme Wireline build · Warrior System · 63,783 miles / 8,128 hrs (as listed)", img:"assets/images/cased-hole-2013-peterbilt.jpg", alt:"2013 Peterbilt cased hole truck with white X livery", url:ALL_URL},
  {t:"Cased Hole Truck #107", cat:"cased-hole", catLabel:"Cased Hole", status:"sold", price:"$115,000", was:"$165,000", spec:"Sale price as listed on Q-Resources", img:"assets/images/cased-hole-wireline-truck.jpg", alt:"Cased hole truck number 107", url:"https://www.q-resources.com/product/cased-hole-truck-107/"},
  {t:"Cased Hole Truck — 2015 Kenworth T800", cat:"cased-hole", catLabel:"Cased Hole", status:"sold", price:"$225,000", was:"$265,000", spec:"Sale price as listed on Q-Resources", img:"assets/images/wireline-truck-at-sunset.jpg", alt:"2015 Kenworth T800 cased hole truck", url:"https://www.q-resources.com/product/cased-hole-truck-2015-kenworth-t800/"},
  {t:"Slickline Truck with Crane, 2010 Kenworth T800", cat:"slickline", catLabel:"Slickline", status:"sold", price:"Sold", spec:"Versatile slickline truck with crane", img:"assets/images/oilfield-truck-at-sunset.jpg", alt:"Sold 2010 Kenworth T800 slickline truck", url:ALL_URL},
  {t:"Slickline Truck with Crane, 2011 Kenworth T440", cat:"slickline", catLabel:"Slickline", status:"sold", price:"Sold", spec:"Versatile slickline truck with crane", img:"assets/images/oilfield-truck-at-sunset.jpg", alt:"Sold 2011 Kenworth T440 slickline truck", url:ALL_URL}
];

export const SPOTLIGHT: Spot[] = [
  {img:"assets/images/cased-hole-2011-peterbilt-348.jpg", alt:"2011 Peterbilt 348 cased hole wireline truck in a workshop", badge:"Available", sku:"SKU: PF2011-T407", cat:"Cased Hole · E-Line", title:"Cased Hole Truck — 2011 Peterbilt 348", sub:"Grey & White · Synergy Truck · Tandem axle · Job Ready", price:"Make Offer", url:"https://www.q-resources.com/product/cased-hole-truck-2011-peterbilt-348/", thumbLabel:"2011 Peterbilt 348",
   specs:[["Year / Make","2011 Peterbilt 348"],["Miles","98,325"],["Line","9/32″ — 31,230′"],["Logging system","Warrior System, current SMA"],["Shooting panel","SDS"],["VIN (as listed)","6BM125407"]]},
  {img:"assets/images/wireline-truck-at-sunset.jpg", alt:"2015 Kenworth T800 cased hole truck at sunset", badge:"Sold", sku:"Cased Hole · Kenworth", cat:"Cased Hole", title:"Cased Hole Truck — 2015 Kenworth T800", sub:"Cased hole / e-line truck · Eclipse Wireline build class unit", price:"$225,000", url:"https://www.q-resources.com/product/cased-hole-truck-2015-kenworth-t800/", thumbLabel:"2015 Kenworth T800",
   specs:[["Year / Make","2015 Kenworth T800"],["Status","Sold"],["Was","$265,000"],["Now","$225,000"],["Type","Cased hole / e-line truck"]]},
  {img:"assets/images/swab-rig-2015-kenworth-t800.jpg", alt:"2015 Kenworth T800 tandem axle swab rig truck", badge:"Available", sku:"Swab Rigs · Kenworth", cat:"Swab Rigs", title:"Swab Rig, 2015 Kenworth T800", sub:"Tandem axle · Built for demanding swabbing work", price:"Inquire for price", url:"https://www.q-resources.com/product/swab-rig-kenworth-2015-t800/", thumbLabel:"2015 Swab Rig",
   specs:[["Year / Make","2015 Kenworth T800"],["Axle","Tandem"],["Drum","Sandline — 15/32″"],["Type","Swab rig"]]}
];

export const countFor = (key: string) =>
  key === "all" ? ITEMS.length : ITEMS.filter((it) => it.cat === key).length;
