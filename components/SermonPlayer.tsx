"use client";

import { useState } from "react";
import type { SermonMeta } from "@/content/sermons";
import styles from "./SermonPlayer.module.css";

interface SermonPlayerProps {
  sermon: SermonMeta;
  showTranscripts: boolean;
}

function buildEmbedSrc(baseUrl: string, startSeconds: number | null): string {
  if (startSeconds === null) {
    return baseUrl;
  }
  const separator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${separator}start=${startSeconds}&autoplay=1`;
}

export default function SermonPlayer({ sermon, showTranscripts = false }: SermonPlayerProps) {
  const [activeSeconds, setActiveSeconds] = useState<number | null>(null);
  const [seekKey, setSeekKey] = useState(0);

  const handleSeek = (seconds: number) => {
    setActiveSeconds(seconds);
    setSeekKey((prev) => prev + 1);
    const frame = document.getElementById(`sermon-video-${sermon.slug}`);
    frame?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const embedSrc = buildEmbedSrc(sermon.embedUrl, activeSeconds);

  return (
    <div className={styles.wrapper}>
      <div
        id={`sermon-video-${sermon.slug}`}
        className={styles.videoFrame}
      >
        <iframe
          key={seekKey}
          src={embedSrc}
          title={`${sermon.title} — YouTube video player`}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className={styles.iframe}
        />
      </div>

      {showTranscripts ? 
      <section
        className={styles.transcriptCard}
        aria-labelledby={`transcript-heading-${sermon.slug}`}
      >
        <div className={styles.transcriptHeader}>
          <h2
            id={`transcript-heading-${sermon.slug}`}
            className={styles.transcriptHeading}
          >
            Transcript
          </h2>
          <span className={styles.transcriptHint}>
            Select a timestamp to jump in the video
          </span>
        </div>

        <div className={styles.transcriptBody}>
          {sermon.transcript.map((paragraph) => {
            const isActive = activeSeconds === paragraph.seconds;
            return (
              <div
                key={paragraph.seconds}
                className={`${styles.paragraphRow} ${
                  isActive ? styles.paragraphRowActive : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSeek(paragraph.seconds)}
                  className={styles.timestampButton}
                  aria-label={`Jump video to ${paragraph.time}`}
                >
                  <svg
                    width="9"
                    height="9"
                    viewBox="0 0 12 12"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M2.5 1.5L10.5 6L2.5 10.5V1.5Z" />
                  </svg>
                  <span>{paragraph.time}</span>
                </button>
                <p className={styles.paragraphText}>{paragraph.text}</p>
              </div>
            );
          })}
        </div>
      </section>
      : <></>}
    </div>
  );
}
