"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type Item } from "@/lib/data";
import { sized } from "@/lib/img";
import { preload } from "@/lib/preload";
import { useCatalog } from "./CatalogContext";
import { Arrow } from "./ui";

/* how long the line takes, in ms (the same times as .nf-line-run in globals.css) */
const DOWN_MS = 1500;
const UP_MS = 1900;

const SPOKES = [0, 60, 120, 180, 240, 300];
const STARS = [
  [-330, 60, 1.6], [-250, 150, 1.2], [-190, 40, 1.4], [-120, 118, 1.8], [-60, 30, 1.2], [-20, 190, 1.4], [20, 14, 1.4],
  [545, 40, 1.6], [590, 130, 1.2], [640, 70, 1.8], [700, 170, 1.4], [760, 30, 1.4], [820, 110, 1.6], [900, 60, 1.2],
];
const DEPTHS = [
  { y: 418, label: "100" },
  { y: 486, label: "200" },
  { y: 554, label: "300" },
  { y: 625, label: "404 FT", end: true },
];

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const photo = (it: Item) => sized(it.img ?? "", 240);

/* An oilfield at dusk. The 0 of "404" is a wireline reel; its line runs down the well.
   `up`: the tool is at the surface. `load`: the photo hanging under it. */
function Scene({ up, load }: { up: boolean; load: string | null }) {
  return (
    <svg className={`nf-scene${up ? " is-up" : ""}`} viewBox="0 38 520 646" aria-hidden="true" focusable="false" direction="ltr">
      <defs>
        <linearGradient id="nf-fade">
          <stop offset=".135" stopColor="white" stopOpacity="0" />
          <stop offset=".27" stopColor="white" />
        </linearGradient>
        <radialGradient id="nf-dusk">
          <stop className="nf-dusk-in" offset="0" />
          <stop className="nf-dusk-out" offset="1" />
        </radialGradient>
        <mask id="nf-mask" maskUnits="userSpaceOnUse" x="-420" y="-200" width="1700" height="1300">
          <rect x="-420" y="-200" width="1700" height="1300" fill="url(#nf-fade)" />
        </mask>
        {/* the line only shows from the reel down */}
        <clipPath id="nf-run">
          <rect x="250" y="150" width="140" height="560" />
        </clipPath>
        <clipPath id="nf-sky">
          <rect x="-420" y="-200" width="1700" height="540" />
        </clipPath>
      </defs>

      {/* sky and hills */}
      <g className="nf-wide" mask="url(#nf-mask)">
        <g clipPath="url(#nf-sky)">
          <ellipse cx="300" cy="340" rx="620" ry="250" fill="url(#nf-dusk)" />
          <path className="nf-hill-far" d="M-420 300L-330 262-262 288-170 236-96 276-10 246 70 284 170 250 250 280 350 232 440 274 540 240 640 282 760 230 880 280 1010 244 1280 300V340H-420z" />
          <path className="nf-hill" d="M-420 322L-300 300-190 318-80 292 40 320 160 302 290 322 420 300 560 320 700 296 860 322 1060 302 1280 322V340H-420z" />
        </g>
      </g>
      {STARS.map(([x, y, r]) => (
        <circle key={x} className="nf-star" cx={x} cy={y} r={r} />
      ))}

      {/* a pumpjack at work */}
      <g className="nf-pump">
        <path d="M-124 262V338" className="nf-pump-rod" />
        <path d="M-80 262L-98 338M-80 262L-62 338M-91 308H-69M-134 338H-24" />
        <g className="nf-pump-beam">
          <path d="M-118 262H-36" />
          <path className="nf-pump-fill" d="M-112 244Q-130 262-122 284L-112 276z" />
          <path className="nf-pump-fill" d="M-44 254H-28V272H-44z" />
        </g>
        <path d="M-40 268L-36 314" />
        <circle className="nf-pump-fill" cx="-36" cy="318" r="9" />
      </g>

      {/* the ground, in layers, with what is buried in it */}
      <g className="nf-wide" mask="url(#nf-mask)">
        <path className="nf-l1" d="M-420 340H1280V1100H-420z" />
        <path className="nf-l2" d="M-420 412C-200 396-60 436 130 420S430 398 620 424 980 402 1280 420V1100H-420z" />
        <path className="nf-l3" d="M-420 500C-180 524 0 482 180 500S480 528 700 496 1040 520 1280 498V1100H-420z" />
        <path className="nf-l4" d="M-420 590C-220 570-20 612 170 594S460 572 680 602 1060 578 1280 596V1100H-420z" />
        <path className="nf-surface" d="M-420 340H1280" />
      </g>
      <g className="nf-fossil">
        <path d="M172 462a4 4 0 0 1 8 0a9 9 0 0 1-18 0a15 15 0 0 1 30 0a22 22 0 0 1-44 0a30 30 0 0 1 30-30M178 432l6-8M192 438l9-5" />
        <path d="M92 548a7 7 0 1 0-9 9a7 7 0 1 0 10 8l44-17a7 7 0 1 0 9-9a7 7 0 1 0-10-8z" />
        <path d="M196 640q30-22 60-2M204 634l-3 14M214 629l-2 16M225 627l0 16M236 628l3 14" />
        <path d="M468 470a3 3 0 0 1 6 0a7 7 0 0 1-14 0a12 12 0 0 1 24 0a17 17 0 0 1-34 0" />
      </g>

      {/* the well: casing, open hole at the bottom and the wellhead */}
      <path className="nf-bore" d="M302 340V588C296 600 268 606 268 634V672Q268 684 280 684H360Q372 684 372 672V634C372 606 344 600 338 588V340z" />
      <path className="nf-casing" d="M302 340V588M338 340V588" />
      <path className="nf-head" d="M290 326H350V340H290zM298 300H342V326H298zM306 286H334V300H306z" />
      {DEPTHS.map((d) => (
        <g key={d.label} className={d.end ? "nf-depth is-end" : "nf-depth"}>
          <path d={d.end ? `M378 ${d.y}H396` : `M344 ${d.y}H362`} />
          <text x={d.end ? 404 : 370} y={d.y + 5}>
            {d.label}
          </text>
        </g>
      ))}

      {/* the page that is not there */}
      <g className="nf-page">
        <path d="M302 632H328L340 644V676H302zM328 632V644H340" />
        <text x="321" y="667" textAnchor="middle">
          ?
        </text>
      </g>

      {/* 4 (reel) 4 */}
      <text className="nf-4" x="80" y="262" textAnchor="middle">
        4
      </text>
      <text className="nf-4" x="440" y="262" textAnchor="middle">
        4
      </text>
      <g className="nf-reel">
        <circle className="nf-flange" cx="260" cy="150" r="104" />
        <circle className="nf-wound" cx="260" cy="150" r="60" />
        <circle className="nf-wound" cx="260" cy="150" r="51" />
        <circle className="nf-wound" cx="260" cy="150" r="42" />
        {SPOKES.map((a) => (
          <path key={a} className="nf-spoke" d="M260 124V56" transform={`rotate(${a} 260 150)`} />
        ))}
        <circle className="nf-hub" cx="260" cy="150" r="26" />
        <circle className="nf-pin" cx="260" cy="150" r="8" />
      </g>

      <g clipPath="url(#nf-run)">
        <g className="nf-line-run">
          <path className="nf-cable" d="M320-300V520" />
          <path className="nf-tool" d="M314 520H326V532H330V592L320 606 310 592V532H314z" />
          <path className="nf-band" d="M310 546H330M310 578H330" />
          {load && (
            <>
              <image href={load} x="304" y="607" width="32" height="24" preserveAspectRatio="xMidYMid slice" />
              <path className="nf-load" d="M304 607H336V631H304z" />
            </>
          )}
        </g>
      </g>
    </svg>
  );
}

/* The 404 page: the tool went down for the page and found nothing. In the oilfield, getting
   lost things out of a well is "fishing": the button runs the line again and brings up a unit
   that is for sale (from the CMS list, never a sold one). */
export default function LostPage() {
  const { ITEMS } = useCatalog();
  const root = useRef<HTMLElement>(null);
  const out = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const seen = useRef<string[]>([]);
  const [next, setNext] = useState<Item | null>(null);
  const [caught, setCaught] = useState<Item | null>(null);
  const [load, setLoad] = useState<string | null>(null);
  const [up, setUp] = useState(false);
  const [busy, setBusy] = useState(false);

  const pool = ITEMS.filter((i) => i.status === "available" && i.img);
  const pick = () => {
    let left = pool.filter((i) => !seen.current.includes(i.slug));
    if (!left.length) {
      seen.current = seen.current.slice(-1); // every unit came up once: start over, but not with the same one
      left = pool.filter((i) => !seen.current.includes(i.slug));
    }
    const it = left[Math.floor(Math.random() * left.length)] ?? pool[0] ?? null;
    if (it) {
      seen.current.push(it.slug);
      preload([photo(it)]);
    }
    return it;
  };

  /* phones: the unit lands below the buttons, so bring it into view */
  useEffect(() => {
    if (caught) out.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [caught]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const fish = async () => {
    const it = next ?? pick();
    if (busy || !it) return;
    setBusy(true);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* let the first run down finish */
    const first = root.current?.querySelector(".nf-line-run")?.getAnimations().find((a) => a instanceof CSSAnimation && a.animationName === "nf-lower");
    await first?.finished.catch(() => undefined);
    if (up) {
      setLoad(null);
      setUp(false);
      await wait(still ? 0 : DOWN_MS);
    }
    if (!alive.current) return;
    setLoad(photo(it));
    setUp(true);
    await wait(still ? 0 : UP_MS);
    if (!alive.current) return;
    setCaught(it);
    setNext(pick());
    setBusy(false);
  };

  return (
    <section className="nf-hero" ref={root}>
      <div className="wrap nf-grid">
        <div className="nf-copy">
          <h1>This page is lost downhole</h1>
          <p className="nf-tag">Error 404: Page Not Found</p>
          <p className="nf-text">We ran the line all the way down and came up empty. The page may have moved, or the address may be wrong.</p>
          <div className="nf-ctas">
            <button type="button" className="btn-o" onClick={fish} aria-disabled={busy}>
              {busy ? "Fishing…" : caught ? "Fish Again" : "Go Fishing"}
            </button>
            <Link className="nf-line" href="/">
              Back to Home
            </Link>
          </div>
          <div className="nf-out" ref={out} aria-live="polite">
            {caught ? (
              <>
                <p>Not your page, but look what we pulled up:</p>
                <Link key={caught.slug} className="nf-catch" href={caught.url}>
                  <img src={photo(caught)} alt={caught.alt || caught.t} width={112} height={84} />
                  <span>
                    <b>{caught.t}</b>
                    <small>{caught.catLabel}</small>
                  </span>
                  <Arrow />
                </Link>
              </>
            ) : (
              <>
                <p>On the line right now:</p>
                <div className="nf-catch is-empty">
                  <span className="nf-none" aria-hidden="true">
                    ?
                  </span>
                  <span>
                    <b>Nothing yet</b>
                    <small>Go fishing and see what comes up.</small>
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
        <Scene up={up} load={load} />
      </div>
    </section>
  );
}
