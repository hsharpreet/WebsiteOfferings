"use client";

import { useEffect, useRef, useState } from "react";
import { usePagesCopy } from "@/lib/i18n/context";

/**
 * The short product videos on the home page, in one player. The first starts by itself, muted,
 * once the player scrolls into view; when it ends the next one starts, and after the last it goes
 * back to the first. Sound stays off until the visitor presses the speaker button.
 * The files are cuts of the ads that stop before the price card (public/videos, about 1 MB each),
 * so nothing here needs changing when a price changes. They are in English only.
 */
const VIDEOS = [
  { id: "ai-call", src: "/videos/ai-call.mp4", poster: "/videos/ai-call.jpg" },
  { id: "demo-sites", src: "/videos/demo-sites.mp4", poster: "/videos/demo-sites.jpg" },
] as const;

export function HomeVideos() {
  const copy = usePagesCopy().home.videos;
  const video = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [seen, setSeen] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Full screen with sound on: the standard API, or the iPhone video player (Harry, 2026-11-17). */
  const fullScreen = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    setMuted(false);
    if (v.paused) void v.play().catch(() => undefined);
    if (v.requestFullscreen) void v.requestFullscreen().catch(() => v.webkitEnterFullscreen?.());
    else v.webkitEnterFullscreen?.();
  };

  /** People who ask their device for less motion get the poster and a play button, never autoplay. */
  const [calm] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Nothing is downloaded until the player is on screen.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSeen(true);
        else el.pause();
      },
      { threshold: 0.5 },
    );
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  // Start (or restart) whenever the player is on screen and the chosen video changes.
  useEffect(() => {
    const el = video.current;
    if (!el || !seen || calm) return;
    el.play().catch(() => setPlaying(false));
  }, [seen, index, calm]);

  const pick = (i: number) => {
    setIndex(i);
    setSeen(true);
    const el = video.current;
    // A tap is the visitor asking to watch, so it plays even with reduced motion.
    if (el) requestAnimationFrame(() => el.play().catch(() => setPlaying(false)));
  };

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    setSeen(true);
    if (el.paused) el.play().catch(() => setPlaying(false));
    else el.pause();
  };

  const current = VIDEOS[index];
  return (
    <div className="pane home-videos">
      <div className="home-videos-text">
        <p className="portal-eyebrow">{copy.eyebrow}</p>
        <h2 className="portal-flow-title">{copy.title}</h2>
        <p className="text-chrome">{copy.lead}</p>
        <ol className="home-videos-list">
          {VIDEOS.map((v, i) => (
            <li key={v.id}>
              <button type="button" className={`home-videos-pick${i === index ? " is-on" : ""}`} aria-pressed={i === index} onClick={() => pick(i)}>
                <span className="home-videos-num" aria-hidden>{i === index && playing ? "▶" : i + 1}</span>
                <span>
                  <strong>{copy.items[i].title}</strong>
                  <small>{copy.items[i].body}</small>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="home-videos-frame">
        <video
          ref={video}
          key={current.id}
          className="home-videos-video"
          src={seen ? current.src : undefined}
          poster={current.poster}
          muted={muted}
          playsInline
          preload="none"
          aria-label={copy.items[index].title}
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setIndex((i) => (i + 1) % VIDEOS.length)}
        />
        {!playing && (
          <button type="button" className="home-videos-play" onClick={toggle} aria-label={copy.play}>▶</button>
        )}
        <button type="button" className="home-videos-full" onClick={fullScreen} aria-label={copy.fullScreen} title={copy.fullScreen}>
          <span aria-hidden>⛶</span>
        </button>
        <button type="button" className="home-videos-sound" onClick={() => setMuted((m) => !m)} aria-pressed={!muted}>
          <span aria-hidden>{muted ? "🔇" : "🔊"}</span> {muted ? copy.soundOn : copy.soundOff}
        </button>
      </div>
    </div>
  );
}
