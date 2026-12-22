"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import confetti from "canvas-confetti";
import type { SurpriseViewData } from "@/lib/surprise-schema";
import styles from "./Birthday.module.css";
import { BouquetArt, BowArt, CakeIllustration, CornerFlourish } from "./BirthdayArt";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function burstBirthdayConfetti() {
  const colors = ["#2c3f72", "#4b6494", "#7d94c4", "#1f2f5a", "#f8f6f0"];
  confetti({
    particleCount: 60,
    spread: 72,
    angle: 60,
    origin: { x: 0, y: 0.22 },
    colors,
    shapes: ["square"],
    scalar: 1,
  });
  confetti({
    particleCount: 60,
    spread: 72,
    angle: 120,
    origin: { x: 1, y: 0.22 },
    colors,
    shapes: ["square"],
    scalar: 1,
  });
  window.setTimeout(() => {
    confetti({
      particleCount: 70,
      spread: 100,
      angle: 90,
      origin: { x: 0.5, y: 0.16 },
      colors,
      shapes: ["square"],
      scalar: 0.9,
      gravity: 0.9,
    });
  }, 240);
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M8.5 5.5v13l10.5-6.5L8.5 5.5Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <rect x="7" y="5.5" width="3.5" height="13" rx="1" />
      <rect x="13.5" y="5.5" width="3.5" height="13" rx="1" />
    </svg>
  );
}

function SkipBackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M6.5 5.5h1.8v13H6.5v-13Zm11.2.6v11.8L9.6 12l8.1-5.9Z" />
    </svg>
  );
}

function SkipForwardIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M15.7 5.5h1.8v13h-1.8v-13ZM6.3 6.1 14.4 12l-8.1 5.9V6.1Z" />
    </svg>
  );
}

export default function BirthdaySurprise({ data }: { data: SurpriseViewData }) {
  const [stage, setStage] = useState<"envelope" | "page">("envelope");
  const [opening, setOpening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const openTimerRef = useRef<number | null>(null);

  const musicUrl = data.musicUrl?.trim() || "";
  const name = data.recipientName?.trim() || "";
  const sender = data.senderName?.trim() || "";
  const message = data.message || "";
  const photos = data.photos ?? [];
  const finalLetter = data.finalLetter?.trim() || "";
  const songTitle = data.songTitle?.trim() || "Our Song";
  const songArtist = data.songArtist?.trim() || "our favorite song";

  useEffect(() => {
    if (!musicUrl) return;
    const audio = new Audio(musicUrl);
    audio.loop = true;
    audio.preload = "metadata";
    audio.volume = 0.55;
    audioRef.current = audio;

    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onMeta = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("durationchange", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("durationchange", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audioRef.current = null;
    };
  }, [musicUrl]);

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (stage !== "page") return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    const id = window.setTimeout(() => burstBirthdayConfetti(), 260);
    return () => window.clearTimeout(id);
  }, [stage]);

  const handleOpenEnvelope = useCallback(() => {
    if (opening) return;
    setOpening(true);
    const audio = audioRef.current;
    if (audio) void audio.play().catch(() => {});
    openTimerRef.current = window.setTimeout(() => {
      setStage("page");
    }, 520);
  }, [opening]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, []);

  const seekTo = useCallback((value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  }, []);

  const skipBy = useCallback((delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const max = Number.isFinite(audio.duration) ? audio.duration : audio.currentTime + Math.max(delta, 0);
    const target = Math.max(0, Math.min(audio.currentTime + delta, max));
    audio.currentTime = target;
    setCurrentTime(target);
  }, []);

  if (stage === "envelope") {
    return (
      <div className={`bday-root ${styles.root}`} dir="ltr">
        <div className={styles.content}>
          <div className={`${styles.envelopeStage} ${styles.pageEnter}`}>
            <div className={`${styles.envelopeArt} ${opening ? styles.envelopeArtOpening : ""}`}>
              <div className={styles.letterCard}>
                <span className={styles.letterCardTop}>Happy Birthday</span>
                {name && (
                  <span className={styles.letterCardName} dir="auto">
                    {name}
                  </span>
                )}
              </div>
              <div className={styles.envelopeBody} aria-hidden="true" />
              <BouquetArt className={styles.bouquet} />
              <span className={styles.envelopeHeart} aria-hidden="true">
                ♥
              </span>
            </div>
            <p className={styles.envelopeCaption}>I wrote this just for you</p>
            <button type="button" className={styles.openBtn} onClick={handleOpenEnvelope} disabled={opening}>
              OPEN
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className={`bday-root ${styles.root}`} dir="ltr">
      <div className={`${styles.content} ${styles.page} ${styles.pageEnter}`}>
        <header className={styles.hero}>
          <h1 className={styles.heroTitle}>
            <span className={styles.heroSmall}>Happy Birthday</span>
            {name && (
              <span className={styles.heroName} dir="auto">
                {name}
              </span>
            )}
          </h1>
          <div className={styles.cakeWrap}>
            <CakeIllustration className={styles.cakeSvg} />
          </div>
          <div className={styles.heroSub} aria-hidden="true">
            <span className={styles.star}>✦</span>
            <span>Happy Birthday</span>
            <span className={styles.star}>✦</span>
          </div>
        </header>

        {message.trim() && (
          <section className={styles.letterSection} aria-label="Birthday message">
            <div className={styles.letterFrame}>
              <CornerFlourish className={`${styles.corner} ${styles.cornerTL}`} />
              <CornerFlourish className={`${styles.corner} ${styles.cornerTR}`} />
              <CornerFlourish className={`${styles.corner} ${styles.cornerBL}`} />
              <CornerFlourish className={`${styles.corner} ${styles.cornerBR}`} />
              <BowArt className={`${styles.bow} ${styles.bowTR}`} />
              <BowArt className={`${styles.bow} ${styles.bowBL}`} />
              <p className={styles.letterText} dir="auto">
                {message}
              </p>
              {sender && (
                <p className={styles.letterSign} dir="auto">
                  — {sender}
                </p>
              )}
            </div>
          </section>
        )}

        {musicUrl && (
          <section className={styles.section} aria-label="Best Song">
            <h2 className={styles.sectionTitle}>Best Song</h2>
            <div className={styles.songCard}>
              <div className={styles.songHead}>
                <span className={`${styles.eq} ${isPlaying ? "" : styles.eqPaused}`} aria-hidden="true">
                  <i className={styles.eqBar} />
                  <i className={styles.eqBar} />
                  <i className={styles.eqBar} />
                  <i className={styles.eqBar} />
                </span>
                <div className={styles.songMeta}>
                  <p className={styles.songTitle} dir="auto">
                    {songTitle}
                  </p>
                  <p className={styles.songArtist} dir="auto">
                    {songArtist}
                  </p>
                </div>
                <span className={`${styles.eq} ${isPlaying ? "" : styles.eqPaused}`} aria-hidden="true">
                  <i className={styles.eqBar} />
                  <i className={styles.eqBar} />
                  <i className={styles.eqBar} />
                  <i className={styles.eqBar} />
                </span>
              </div>

              <div className={styles.songProgressRow}>
                <span className={styles.time}>{formatTime(currentTime)}</span>
                <input
                  type="range"
                  min={0}
                  max={duration > 0 ? duration : 1}
                  step={0.1}
                  value={duration > 0 ? Math.min(currentTime, duration) : 0}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  className={styles.range}
                  style={{ "--p": `${pct}%` } as CSSProperties}
                  aria-label="Song progress"
                  disabled={duration <= 0}
                />
                <span className={styles.time}>{formatTime(duration)}</span>
              </div>

              <div className={styles.songControls}>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => skipBy(-10)}
                  aria-label="Back 10 seconds"
                >
                  <SkipBackIcon />
                </button>
                <button
                  type="button"
                  className={`${styles.iconBtn} ${styles.playBtn}`}
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? <PauseIcon /> : <PlayIcon />}
                </button>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => skipBy(10)}
                  aria-label="Forward 10 seconds"
                >
                  <SkipForwardIcon />
                </button>
              </div>
            </div>
          </section>
        )}

        {photos.length > 0 && (
          <section className={styles.section} aria-label="Best Photo">
            <h2 className={styles.sectionTitle}>Best Photo</h2>
            <p className={styles.sectionSub}>★ happy birthday !! ★</p>
            <div className={styles.gallery}>
              {photos.map((photo, i) => {
                const caption = photo.caption?.trim();
                return (
                  <figure
                    key={`${photo.url}-${i}`}
                    className={`${styles.photoItem} ${i % 2 === 0 ? styles.tiltLeft : styles.tiltRight}`}
                  >
                    <div className={styles.photoFrame}>
                      <span className={`${styles.tape} ${styles.tapeLeft}`} aria-hidden="true" />
                      <span className={`${styles.tape} ${styles.tapeRight}`} aria-hidden="true" />
                      <img
                        src={photo.url}
                        alt={caption || `Photo ${i + 1}`}
                        loading="lazy"
                        className={styles.photo}
                      />
                    </div>
                    {caption && (
                      <figcaption className={styles.photoCaption} dir="auto">
                        {caption}
                        <span className={styles.captionMarks} aria-hidden="true">
                          ★ ✦
                        </span>
                      </figcaption>
                    )}
                  </figure>
                );
              })}
            </div>
          </section>
        )}

        {finalLetter && (
          <section className={styles.closing}>
            <p className={styles.closingText} dir="auto">
              {finalLetter}
            </p>
          </section>
        )}

        <footer className={styles.footer}>
          <span>made with love</span>
          <span className={styles.heart} aria-hidden="true">
            ❤
          </span>
        </footer>
      </div>
    </div>
  );
}
