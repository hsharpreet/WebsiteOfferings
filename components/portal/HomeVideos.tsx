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
    <div className="home-videos">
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
          <button type="button" className="home-videos-play" onClick={toggle} aria-label={copy.play}><PlayIcon /></button>
        )}
        <button type="button" className="home-videos-full" onClick={fullScreen} aria-label={copy.fullScreen} title={copy.fullScreen}>
          <FullIcon />
        </button>
        <button type="button" className="home-videos-sound" onClick={() => setMuted((m) => !m)} aria-pressed={!muted}>
          <SpeakerIcon muted={muted} /> {muted ? copy.soundOn : copy.soundOff}
        </button>
      </div>

      <ol className="home-videos-list">
        {VIDEOS.map((v, i) => {
          const on = i === index;
          return (
            <li key={v.id}>
              {/* The chosen video: brand-red pill with moving bars while it plays (still bars when
                  paused or with reduced motion); the others show a small play icon. */}
              <button type="button" className={`home-videos-pick${on ? " is-on" : ""}${on && playing ? " is-playing" : ""}`}
                aria-current={on ? "true" : undefined} onClick={() => pick(i)}>
                {on ? (
                  <span className="home-videos-eq" aria-hidden><i /><i /><i /></span>
                ) : (
                  <span className="home-videos-pick-icon" aria-hidden><SmallPlayIcon /></span>
                )}
                {on && <span className="sr-only">{copy.nowPlaying}: </span>}
                {copy.items[i].title}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Drawn icons for the player, in the same stroke as the rest of the page (no emoji). */
function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />}
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden>
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  );
}

function SmallPlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden>
      <path d="M7 4.5v15l12-7.5z" />
    </svg>
  );
}

function FullIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </svg>
  );
}
