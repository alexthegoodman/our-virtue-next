"use client";

import { poemList } from "@/content/poems";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

import styles from "./PrimaryLayout.module.css";
import { Link } from "react-aria-components";
import { useAuth } from "@/contexts/AuthContext";
import AuthModal from "./auth/AuthModal";
import SearchBar from "./SearchBar";
import ProfileCompletionBanner from "./ProfileCompletionBanner";
import Avatar from "./Avatar";

export default function PrimaryLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, login, logout } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState("");
  const [currentChapter, setCurrentChapter] = useState("");
  const [currentLanguage, setCurrentLanguage] = useState("en");
  const pathname = usePathname();

  useEffect(() => {
    if (pathname) {
      let slugs = pathname.split("/").filter((slug) => slug !== "");
      console.info(slugs);

      // Check if first slug is a language code
      const supportedLanguages = [
        "ar",
        "bn",
        "es",
        "fr",
        "hi",
        "id",
        "ko",
        "ur",
        "zh",
      ];
      const isLanguagePath = supportedLanguages.includes(slugs[0]);

      if (isLanguagePath) {
        setCurrentLanguage(slugs[0]);
        setCurrentChapter(slugs[slugs.length - 1]);
        setCurrentSection(slugs[slugs.length - 2]);
      } else {
        setCurrentLanguage("en");
        setCurrentChapter(slugs[slugs.length - 1]);
        setCurrentSection(slugs[slugs.length - 2]);
      }
    }
  }, [pathname]);

  const currentPoems = poemList.find(
    (chapter) => chapter.key === currentSection
  )?.items;

  const handleChapterClick = (key: string) => {
    // setCurrentChapter(key);
    setCurrentSection(key);
  };

  const handlePoemClick = (path: string) => {
    const finalPath =
      currentLanguage === "en" ? path : `/${currentLanguage}${path}`;
    router.push(finalPath);
  };

  const isLandingGate = pathname === "/";

  if (isLandingGate) {
    return <>{children}</>;
  }

  return (
    <>
      <header className={styles.header} dir="ltr">
        <div className={styles.left}>
          <Link href="/" className={styles.brand}>
            <img src="/logo.png" alt="Our Virtue Logo" width={40} height={40} />
            <div className={styles.brandText}>
              <span className={styles.brandTitle}>Our Virtue</span>
              <span className={styles.brandSubtitle}>An Introduction to God</span>
            </div>
          </Link>
          <div className={styles.navLinks}>
            <Link href="/select-language">Poems</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/sermons">Sermons</Link>
            <Link href="/poverty-data">Poverty Data</Link>
            {/* <Link href="/free-book">Free Book</Link>
            <Link href="/churches">
              Churches <span className={styles.badge}>New</span>
            </Link> */}
            {user && user.isAdmin && (
              <Link href="/admin/book-requests">Book Requests</Link>
            )}
            <SearchBar
              currentLanguage={currentLanguage}
              buttonText="Search poems"
              placeholder="Search poems, phrases, or verses..."
              enableShortcut={true}
            />
          </div>
        </div>
        <div className={styles.right}>
          <div className={styles.desktopAuth}>
            {user ? (
              <>
                <Link href="/profile/edit">
                  <div className={styles.userSection}>
                    <Avatar
                      username={user.username}
                      avatarUrl={user.avatarUrl}
                      size={28}
                    />
                    <span className={styles.username}>@{user.username}</span>
                    {user.hasPassword === false && (
                      <span className={styles.badge}>Set password</span>
                    )}
                  </div>
                </Link>
                <button onClick={logout} className={styles.logoutButton}>
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className={styles.loginButton}
              >
                Sign In
              </button>
            )}
          </div>
          <button
            className={styles.hamburgerButton}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className={styles.hamburgerLine}></span>
            <span className={styles.hamburgerLine}></span>
            <span className={styles.hamburgerLine}></span>
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className={styles.mobileMenu}>
          <div className={styles.mobileNavLinks}>
            <span
              onClick={() => {
                setIsMobileMenuOpen(false);
                router.push("/select-language");
              }}
            >
              Poems
            </span>
            <span
              onClick={() => {
                setIsMobileMenuOpen(false);
                router.push("/blog");
              }}
            >
              Blog
            </span>
            <span
              onClick={() => {
                setIsMobileMenuOpen(false);
                router.push("/sermons");
              }}
            >
              Sermons
            </span>
            <span
              // href="/poverty-data"
              // onPressEnd={() => setIsMobileMenuOpen(false)}
              onClick={() => {
                setIsMobileMenuOpen(false);
                router.push("/poverty-data");
              }}
            >
              Poverty Data
            </span>
            {/* <span
              onClick={() => {
                setIsMobileMenuOpen(false);
                router.push("/free-book");
              }}
            >
              Free Book
            </span>
            <span
              onClick={() => {
                setIsMobileMenuOpen(false);
                router.push("/churches");
              }}
            >
              Churches <span className={styles.badge}>New</span>
            </span> */}
            {user && user.isAdmin && (
              <span
                // href="/admin/book-requests"
                // onPressEnd={() => setIsMobileMenuOpen(false)}
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  router.push("/admin/book-requests");
                }}
              >
                Book Requests
              </span>
            )}
          </div>
          <div className={styles.mobileSearchContainer}>
            <SearchBar
              currentLanguage={currentLanguage}
              buttonText="Search poems"
              placeholder="Search poems, phrases, or verses..."
              enableShortcut={false}
              fullWidth={true}
              onNavigate={() => setIsMobileMenuOpen(false)}
            />
          </div>
          <div className={styles.mobileAuth}>
            {user ? (
              <div className={styles.userSection}>
                <Avatar
                  username={user.username}
                  avatarUrl={user.avatarUrl}
                  size={28}
                />
                <span className={styles.username}>@{user.username}</span>
                {user.hasPassword === false && (
                  <span className={styles.badge}>Set password</span>
                )}
                <button onClick={logout} className={styles.logoutButton}>
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setShowAuthModal(true);
                  setIsMobileMenuOpen(false);
                }}
                className={styles.loginButton}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}

      <ProfileCompletionBanner />

      {children}

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLogin={login}
      />
    </>
  );
}
