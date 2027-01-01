import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Select Language",
  description:
    "Read Our Virtue in 10 languages: English, Arabic, Bengali, Spanish, French, Hindi, Indonesian, Korean, Urdu, and Chinese.",
  alternates: {
    canonical: "/select-language",
  },
};

const languages = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "ar", name: "Arabic", nativeName: "العربية" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia" },
  { code: "ko", name: "Korean", nativeName: "한국어" },
  { code: "ur", name: "Urdu", nativeName: "اردو" },
  { code: "zh", name: "Chinese", nativeName: "中文" },
];

export default function SelectLanguage() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Select Your Language</h1>
        <p className={styles.subtitle}>Choose a language to read Our Virtue</p>

        <div className={styles.languageGrid}>
          {languages.map((language) => {
            const href =
              language.code === "en"
                ? "/salvation/believe-in-god"
                : `/${language.code}/salvation/believe-in-god`;

            return (
              <Link
                key={language.code}
                href={href}
                hrefLang={language.code}
                className={styles.languageCard}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div className={styles.languageName}>{language.name}</div>
                <div className={styles.languageNative}>{language.nativeName}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
