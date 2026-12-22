"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CaretLeft,
  CaretRight,
  FacebookLogo,
} from "@phosphor-icons/react";
import styles from "./SocialQuotes.module.css";

interface SocialQuote {
  src: string;
  title: string;
  alt: string;
  width: number;
  height: number;
}

const FACEBOOK_URL = "https://www.facebook.com/OurVirtueOneFamily/";

const SOCIAL_QUOTES: SocialQuote[] = [
  {
    src: "/social/ov1.jpg",
    title: "Escape the Fire",
    alt: "But can't God save you even now? With faith, might you pray to Him, and with heart, forgive again and again? — Escape the Fire",
    width: 1080,
    height: 1080,
  },
  {
    src: "/social/ov2.jpg",
    title: "Hope for a New Life",
    alt: "Have high hopes for a Heavenly Paradise. Our Father loves us enough for home. — Hope for a New Life",
    width: 1080,
    height: 1080,
  },
  {
    src: "/social/ov3.jpg",
    title: "Be Generous",
    alt: "He shows love and uplifts His chosen who need guidance selflessly, who dream of giving back and expect nothing in return. — Be Generous",
    width: 1080,
    height: 1080,
  },
  {
    src: "/social/ov4.jpg",
    title: "Don't Love Poison",
    alt: "How easy it is to honor an excellent person, but the mirror is full of disapproval. Might you despise yourself for your life? Yet your Creator loves your soul more than body. — Don't Love Poison, with Urdu and Hindi translations",
    width: 1080,
    height: 1080,
  },
  {
    src: "/social/ov5.jpg",
    title: "Reward Each Other",
    alt: "Discipline is not the first choice of the wise. A reward is always considered by the mindful. — Reward Each Other",
    width: 1080,
    height: 1350,
  },
  {
    src: "/social/ov6.jpg",
    title: "Love One Another",
    alt: "Be empathetic out of your love. Give thought to others feelings. Consider their perspectives. Show you feel what they feel. — Love One Another",
    width: 1080,
    height: 1350,
  },
  {
    src: "/social/ov7.jpg",
    title: "Have Faith",
    alt: "Perhaps it is the fire or the storm which desires to overcome faith. Can even death overcome faith? — Have Faith",
    width: 1080,
    height: 1080,
  },
  {
    src: "/social/ov8.jpg",
    title: "Control Yourself",
    alt: "So pray Him to nurture self-control. Ask Him to gain self-discipline. Despite the pressures of life, be of the moderate and calm. Under no authority at all, deprive yourself to do what you must. — Control Yourself",
    width: 1240,
    height: 1754,
  },
  {
    src: "/social/ov9.jpg",
    title: "Escape the Fire",
    alt: "The fire will boil your inner self. Its caretakers will blame you. What a woeful home it is. Might you learn despite this? Might you have reverence for your Creator so your love could overflow, even seeing the light in your captors? — Escape the Fire",
    width: 1080,
    height: 1350,
  },
  {
    src: "/social/ov10.jpg",
    title: "Follow The Messiah",
    alt: "Jesus is the coming Lord over all earth, the compassionate Savior of mankind. — Follow The Messiah",
    width: 1080,
    height: 1080,
  },
];

export default function SocialQuotes({
  serifClassName,
}: {
  serifClassName: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const isModalOpen = selectedIndex !== null;
  const selectedQuote =
    selectedIndex !== null ? SOCIAL_QUOTES[selectedIndex] : null;

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;

    const updateScrollState = () => {
      setCanScrollLeft(el.scrollLeft > 4);
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };

    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedIndex(null);
      } else if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + SOCIAL_QUOTES.length) % SOCIAL_QUOTES.length
        );
      } else if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % SOCIAL_QUOTES.length
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      lastFocusedRef.current?.focus();
    };
  }, [isModalOpen]);

  const scrollRail = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(280, el.clientWidth * 0.72),
      behavior: "smooth",
    });
  };

  const showPrev = () => {
    setSelectedIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + SOCIAL_QUOTES.length) % SOCIAL_QUOTES.length
    );
  };

  const showNext = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % SOCIAL_QUOTES.length
    );
  };

  return (
    <section className={styles.section} aria-labelledby="social-quotes-title">
      <div className={styles.header}>
        <span className={styles.kicker}>Daily Reflections</span>
        <h2
          id="social-quotes-title"
          className={`${styles.heading} ${serifClassName}`}
        >
          Quotes from Our Virtue
        </h2>
        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.facebookLink}
        >
          <FacebookLogo size={18} weight="fill" aria-hidden="true" />
          <span>Follow us on Facebook</span>
          <span className={styles.dot} aria-hidden="true">
            &middot;
          </span>
          <span className={styles.followers}>21k followers</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>

      <div className={styles.railWrapper}>
        {canScrollLeft && (
          <button
            type="button"
            className={`${styles.scrollButton} ${styles.scrollLeft}`}
            onClick={() => scrollRail(-1)}
            aria-label="Scroll quotes left"
          >
            <CaretLeft size={20} weight="bold" aria-hidden="true" />
          </button>
        )}

        <div
          ref={railRef}
          className={styles.rail}
          aria-label="Quote graphics from Our Virtue"
        >
          {SOCIAL_QUOTES.map((quote, index) => (
            <button
              key={quote.src}
              type="button"
              className={styles.card}
              onClick={() => setSelectedIndex(index)}
              aria-label={`View full image: ${quote.title}`}
            >
              <img
                src={quote.src}
                alt={quote.alt}
                width={quote.width}
                height={quote.height}
                loading="lazy"
                decoding="async"
                className={styles.thumb}
              />
            </button>
          ))}
        </div>

        {canScrollRight && (
          <button
            type="button"
            className={`${styles.scrollButton} ${styles.scrollRight}`}
            onClick={() => scrollRail(1)}
            aria-label="Scroll quotes right"
          >
            <CaretRight size={20} weight="bold" aria-hidden="true" />
          </button>
        )}
      </div>

      {selectedQuote && selectedIndex !== null && (
        <div
          className={styles.backdrop}
          onClick={() => setSelectedIndex(null)}
          role="presentation"
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quote-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalKicker}>
                  Quote {selectedIndex + 1} of {SOCIAL_QUOTES.length}
                </span>
                <h3
                  id="quote-modal-title"
                  className={`${styles.modalTitle} ${serifClassName}`}
                >
                  {selectedQuote.title}
                </h3>
              </div>
              <button
                ref={closeRef}
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedIndex(null)}
                aria-label="Close"
              >
                Close
              </button>
            </div>

            <div className={styles.modalBody}>
              <img
                src={selectedQuote.src}
                alt={selectedQuote.alt}
                width={selectedQuote.width}
                height={selectedQuote.height}
                className={styles.modalImage}
              />
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.navButton}
                onClick={showPrev}
                aria-label="Previous quote"
              >
                <CaretLeft size={16} weight="bold" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.modalFacebookLink}
              >
                <FacebookLogo size={16} weight="fill" aria-hidden="true" />
                <span>More on Facebook (21k)</span>
              </a>
              <button
                type="button"
                className={styles.navButton}
                onClick={showNext}
                aria-label="Next quote"
              >
                <span>Next</span>
                <CaretRight size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
