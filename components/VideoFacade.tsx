"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { defaultVideoPoster } from "@/lib/img";

const YT = "https://www.youtube-nocookie.com";

/* A YouTube video without YouTube's own title bar, share button, "More
   videos" or "Watch on YouTube" link.
   - Before the first play the page shows the video's picture and our own
     play button; the player is not loaded at all.
   - While it plays, a clear layer sits over the player, so YouTube never
     sees the mouse and never shows its hover controls. A click on it
     pauses the video through YouTube's player messages.
   - Paused or finished, our own picture and play button cover the player,
     so YouTube's pause and end screens stay hidden. */
/* poster: our own cleaned-up still or the local default cover;
   playAt: where the play button sits on it, in % from left and top */
export default function VideoFacade({
  src,
  title,
  poster,
  playAt,
}: {
  src: string;
  title: string;
  poster?: string;
  playAt?: [number, number];
}) {
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const id = src.match(/(?:embed\/|v=|youtu\.be\/)([\w-]{11})/)?.[1];

  const send = (func: string, args: unknown[] = []) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), YT);
  // YouTube may switch subtitles on by itself; take them off
  const noCaptions = () => {
    send("unloadModule", ["captions"]);
    send("unloadModule", ["cc"]);
  };

  useEffect(() => {
    if (!started) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== YT || e.source !== frame.current?.contentWindow) return;
      let data: { event?: string; info?: unknown } | null = null;
      try {
        data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      // YouTube states: 0 ended, 1 playing, 2 paused
      if (data?.event === "onStateChange") {
        if (data.info === 1) {
          setPlaying(true);
          noCaptions();
        }
        if (data.info === 0 || data.info === 2) setPlaying(false);
      }
      if (data?.event === "onReady") noCaptions();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [started]);

  if (!id) return null;

  const onLoad = () => {
    // ask the player to report its state changes to this page
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), YT);
    noCaptions();
  };

  const play = () => {
    if (!started) {
      setStarted(true);
      setPlaying(true);
      return;
    }
    send("playVideo");
    setPlaying(true);
  };

  const pause = () => {
    send("pauseVideo");
    setPlaying(false);
  };

  const params = `autoplay=1&controls=0&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&cc_load_policy=0&enablejsapi=1&origin=${
    typeof window === "undefined" ? "" : encodeURIComponent(window.location.origin)
  }`;

  return (
    <div className="about-video">
      {started ? (
        <iframe
          ref={frame}
          src={`${YT}/embed/${id}?${params}`}
          title={title}
          allow="autoplay; encrypted-media"
          tabIndex={-1}
          onLoad={onLoad}
        />
      ) : null}
      {started && playing ? (
        <button type="button" className="vf-shield" onClick={pause} aria-label={`Pause video: ${title}`} />
      ) : (
        <button type="button" className="vf-poster" onClick={play} aria-label={`Play video: ${title}`}>
          <img src={poster || defaultVideoPoster} alt="" loading="lazy" />
          <span
            className="vf-play"
            aria-hidden="true"
            style={playAt ? ({ left: `${playAt[0]}%`, top: `${playAt[1]}%` } as CSSProperties) : undefined}
          >
            <svg viewBox="0 0 24 24" width="30" height="30">
              <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
