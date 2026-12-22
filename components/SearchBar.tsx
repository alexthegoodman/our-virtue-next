"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { poemList } from "@/content/poems";
import {
  PoemSearchEntry,
  getHighlightSegments,
  loadPoemIndex,
  searchPoemEntries,
} from "@/lib/poemSearch";
import { RTL_LOCALES, getLocalizedPath } from "@/lib/seo";
import styles from "./SearchBar.module.css";

const LANGUAGE_OPTIONS = [
  { code: "en", label: "English" },
  { code: "ar", label: "العربية (Arabic)" },
  { code: "bn", label: "বাংলা (Bengali)" },
  { code: "es", label: "Español (Spanish)" },
  { code: "fr", label: "Français (French)" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "ko", label: "한국어 (Korean)" },
  { code: "ur", label: "اردو (Urdu)" },
  { code: "zh", label: "中文 (Chinese)" },
];

function CloseIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

interface SearchBarProps {
  currentLanguage?: string;
  placeholder?: string;
  buttonText?: string;
  enableShortcut?: boolean;
  onNavigate?: () => void;
  fullWidth?: boolean;
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const segments = useMemo(
    () => getHighlightSegments(text, query),
    [text, query]
  );

  return (
    <>
      {segments.map((segment, idx) =>
        segment.matched ? (
          <mark key={idx} className={styles.highlight}>
            {segment.text}
          </mark>
        ) : (
          <span key={idx}>{segment.text}</span>
        )
      )}
    </>
  );
}

export default function SearchBar({
  currentLanguage = "en",
  placeholder = "Search poems, phrases, or verses...",
  buttonText = "Search poems",
  enableShortcut = true,
  onNavigate,
  fullWidth = false,
}: SearchBarProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(currentLanguage);
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<PoemSearchEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [shortcutLabel, setShortcutLabel] = useState("⌘K");

  const inputRef = useRef<HTMLInputElement>(null);
  const resultRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Sync modal default language when user navigates between locales
  useEffect(() => {
    setSelectedLanguage(currentLanguage);
  }, [currentLanguage]);

  // Display platform-appropriate shortcut label after hydration
  useEffect(() => {
    if (typeof navigator !== "undefined") {
      const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform);
      setShortcutLabel(isMac ? "⌘K" : "Ctrl K");
    }
  }, []);

  // Global Cmd/Ctrl+K shortcut (only enabled on the primary desktop instance)
  useEffect(() => {
    if (!enableShortcut) return;

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, [enableShortcut]);

  // Lock body scroll & focus input when modal opens
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 10);

    return () => {
      document.body.style.overflow = previousOverflow;
      clearTimeout(focusTimer);
    };
  }, [isOpen]);

  // Close on Escape even if focus is outside the input (e.g., on the language select)
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  // Lazy-load the selected language's JSON index when the modal opens
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);

    loadPoemIndex(selectedLanguage)
      .then((data) => {
        if (!cancelled) {
          setEntries(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setEntries([]);
          setLoadError("Unable to load poems right now. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedLanguage]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchPoemEntries(entries, query);
  }, [entries, query]);

  // Reset active row when query or results change
  useEffect(() => {
    setSelectedIndex(results.length > 0 ? 0 : -1);
  }, [query, selectedLanguage, results.length]);

  // Keep keyboard-selected result scrolled into view
  useEffect(() => {
    if (selectedIndex >= 0 && resultRefs.current[selectedIndex]) {
      resultRefs.current[selectedIndex]?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [selectedIndex]);

  const closeModal = () => {
    setIsOpen(false);
    setSelectedIndex(-1);
  };

  const navigateTo = (path: string) => {
    router.push(path);
    closeModal();
    setQuery("");
    onNavigate?.();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const targetIndex = selectedIndex >= 0 ? selectedIndex : 0;
      const target = results[targetIndex];
      if (target) {
        navigateTo(target.entry.path);
      }
    }
  };

  const isRtl = RTL_LOCALES.has(selectedLanguage);
  const trimmedQuery = query.trim();

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`${styles.triggerButton} ${
          fullWidth ? styles.triggerFullWidth : ""
        }`}
        aria-label={buttonText}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <MagnifyingGlass size={16} weight="bold" className={styles.searchIcon} />
        <span className={styles.triggerText}>{buttonText}</span>
        {!fullWidth && <kbd className={styles.triggerKbd}>{shortcutLabel}</kbd>}
      </button>

      {isOpen && (
        <div
          className={styles.backdrop}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Search poems"
          >
            <div className={styles.inputRow}>
              <MagnifyingGlass
                size={20}
                weight="bold"
                className={styles.inputIcon}
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={placeholder}
                dir={isRtl ? "rtl" : "ltr"}
                className={styles.input}
                aria-label="Search poems"
                autoComplete="off"
                spellCheck={false}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className={styles.clearButton}
                  aria-label="Clear search"
                >
                  <CloseIcon size={16} />
                </button>
              )}
              <select
                value={selectedLanguage}
                onChange={(e) => {
                  setSelectedLanguage(e.target.value);
                  inputRef.current?.focus();
                }}
                className={styles.languageSelect}
                aria-label="Search language"
              >
                {LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={closeModal}
                className={styles.closeButton}
                aria-label="Close search"
              >
                <kbd className={styles.kbd}>esc</kbd>
                <CloseIcon size={18} className={styles.mobileCloseIcon} />
              </button>
            </div>

            <div className={styles.body}>
              {isLoading && entries.length === 0 ? (
                <div className={styles.stateMessage}>
                  <div className={styles.spinner} />
                  <span>Loading poems…</span>
                </div>
              ) : loadError ? (
                <div className={styles.stateMessage}>{loadError}</div>
              ) : !trimmedQuery ? (
                <div className={styles.emptyState}>
                  <p className={styles.emptyHint}>
                    Search titles, poem lines, and supporting verses across{" "}
                    {entries.length || 60} poems.
                  </p>
                  <div className={styles.chapterSection}>
                    <div className={styles.chapterHeading}>Jump to a chapter</div>
                    <div className={styles.chapterGrid}>
                      {poemList.map((chapter) => {
                        const firstPoem = chapter.items[0];
                        if (!firstPoem) return null;
                        return (
                          <button
                            key={chapter.key}
                            type="button"
                            className={styles.chapterChip}
                            onClick={() =>
                              navigateTo(
                                getLocalizedPath(firstPoem.path, selectedLanguage)
                              )
                            }
                          >
                            {chapter.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : results.length === 0 ? (
                <div className={styles.emptyState}>
                  <p className={styles.noResultsText}>
                    No poems found for &ldquo;{trimmedQuery}&rdquo;
                  </p>
                  <button
                    type="button"
                    className={styles.resetButton}
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <div
                  className={styles.resultsList}
                  role="listbox"
                  aria-label="Search results"
                >
                  {results.map((result, index) => (
                    <button
                      key={result.entry.id}
                      ref={(el) => {
                        resultRefs.current[index] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={index === selectedIndex}
                      dir={isRtl ? "rtl" : "ltr"}
                      className={`${styles.resultItem} ${
                        index === selectedIndex ? styles.resultItemSelected : ""
                      }`}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={() => navigateTo(result.entry.path)}
                    >
                      <div className={styles.resultHeader}>
                        <span className={styles.resultTitle}>
                          <HighlightedText
                            text={result.entry.title}
                            query={trimmedQuery}
                          />
                        </span>
                        <span className={styles.resultChapter}>
                          {result.entry.chapter}
                        </span>
                      </div>
                      {result.snippet && (
                        <p className={styles.resultSnippet}>
                          <HighlightedText
                            text={result.snippet}
                            query={trimmedQuery}
                          />
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.footer}>
              <span className={styles.resultCount}>
                {trimmedQuery
                  ? `${results.length} ${
                      results.length === 1 ? "result" : "results"
                    }`
                  : "Browse or type to search"}
              </span>
              <span className={styles.footerHints}>
                <span>
                  <kbd className={styles.footerKbd}>↑</kbd>
                  <kbd className={styles.footerKbd}>↓</kbd> navigate
                </span>
                <span>
                  <kbd className={styles.footerKbd}>↵</kbd> open
                </span>
                <span>
                  <kbd className={styles.footerKbd}>esc</kbd> close
                </span>
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
