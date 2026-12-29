"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Cormorant_Garamond } from "next/font/google";
import posthog from "posthog-js";
import { poemList } from "@/content/poems";
import WhatsInsideModal from "@/components/WhatsInsideModal";
import SocialQuotes from "@/components/SocialQuotes";
import * as fpixel from "@/lib/fpixel";
import { useAuth } from "@/contexts/AuthContext";
import { getCategoryDisplayName } from "@/lib/churchCategories";
import { getMemberCountLabel } from "@/lib/memberCountLabel";
import styles from "./page.module.css";
import { sermons } from "@/content/sermons";
import SermonPlayer from "@/components/SermonPlayer";

interface ChurchOption {
  id: string;
  name: string;
  slug: string;
  category: string;
  memberCount: number;
}

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

// const ENTRY_PATH = "/select-language";
const ENTRY_PATH = "/salvation/believe-in-god";

export default function Home() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [churches, setChurches] = useState<ChurchOption[]>([]);
  const [selectedChurchId, setSelectedChurchId] = useState("");
  const [introContent, setIntroContent] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">(
    "idle"
  );
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);

  const sermon = sermons.find((s) => s.slug === "peace-over-success");

  console.info('sermin', sermon)

  const totalPoems = poemList.reduce(
    (sum, chapter) => sum + chapter.items.length,
    0
  );

  useEffect(() => {
    fetch("/api/churches")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.churches) setChurches(data.churches);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setStatus("submitting");
    setError("");

    try {
      const response = await fetch("/api/email-subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source: "landing_gate",
          ...(selectedChurchId ? { churchId: selectedChurchId } : {}),
          ...(selectedChurchId && introContent.trim()
            ? { introContent: introContent.trim() }
            : {}),
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong.");
      }

      const data = await response.json().catch(() => ({}));
      if (data?.account?.token && data?.account?.user) {
        login(data.account.token, data.account.user);
      }

      fpixel.event("Lead", { content_name: "landing_gate" });
      posthog.capture("signup_form_submitted", {
        churchId: selectedChurchId || undefined,
        postedIntro: Boolean(selectedChurchId && introContent.trim()),
      });

      router.push(ENTRY_PATH);
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  };

  const handleSkip = () => {
    router.push(ENTRY_PATH);
  };

  return (
    <>
    <div className={styles.page}>
      <div className={styles.frame}>
        <div className={styles.brand}>
          <img
            src="/logo.png"
            alt="Our Virtue"
            className={styles.logo}
          />
          <span className={styles.kicker}>Our Virtue</span>
        </div>

        <div className={styles.rule} />

        <h1 className={`${styles.title} ${serif.className}`}>
          An Introduction to God
        </h1>

        {/* <p className={styles.copy}>
          Our Virtue was inspired by prophetic revelations gathered over a
          period of six to seven years, then written down over the course of
          a single year. These revelations confirm the Gospel as the sole
          Word of God and put to rest many questions surrounding law,
          science, and suffering.
        </p> */}

        {/* <p className={styles.copy}>
          The Secrets of the Kingdom of God are revealed to those who have faith in Jesus.
          Jesus is still alive today, bringing people closer to God! After I gave all my belongings away,
          I wrote this book, containing all the things I had heard from God over the 6 years previous.
          In this collection you will find strnegth in love and forgiveness and peace, with answers
          to questions on suffering, law, and science. You are welcome to read on, and see if I am correct!
          Email is offered to grow the community. Thank you.
        </p> */}

        {/* <p className={styles.copy}>
          Are you looking for friends who share a faith in Jesus Christ? Do you crave
          a spiritual movement that emphasizes Jesus&apos; greatest teachings? Whether that
          be giving away all your belongings, or making peace in the face of violence,
          or loving your enemies. At Our Virtue meetings, we are focused on the Gospel, but place
          less emphasis on the other books in the Bible. <br />If this appeals to you, Welcome!<br />
          Enter your email below to join a small group of regular people from all walks of life, living out Jesus&apos; teachings together. You&apos;ll also get access to our book, which explores many of these ideas further.
        </p> */}

        {/* <p className={styles.copy}>
          Hey there, friend! <br />
          Our Virtue is a faith for those who believe Jesus Christ is the Son of God, <br /> yet we are far from traditional.<br />
          We believe Jesus genuinely wants us to give everything away and follow him. We believe he wants us
          to make peace in the face of violence, and we believe in loving our enemies. We don&rsquo;t consider these to be radical or
          extreme beliefs. <br /> 
          Many people find these views to be &ldquo;heretical&rdquo; or &ldquo;incorrect&rdquo;. <br />Read on and decide for yourself!
        </p> */}

        {sermon ? <div className={styles.videoContainer}><SermonPlayer sermon={sermon} showTranscripts={false} /></div> : <></>}

        <p className={styles.copy}>
          Our God is greater than all things,<br />

          He exalts the humble and the small,<br />

          He brings the poor up from down low,<br />

          and brings the lost into the light
        </p>

        <button
          className={styles.details}
          onClick={() => setShowModal(true)}
          type="button"
        >
          See what&rsquo;s in the book
        </button>

        {/* <form className={styles.form} onSubmit={handleSubmit}>
          <label htmlFor="email" className={styles.label}>
            Enter your email to begin
          </label>
          <div className={styles.inputRow}>
            <input
              id="email"
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              disabled={status === "submitting"}
              className={styles.input}
            />
          </div>

          {churches.length > 0 && (
            <fieldset className={styles.question}>
              <legend className={styles.questionLabel}>
                Join a group that fits you
              </legend>
              <div className={styles.options}>
                {churches.map((church) => (
                  <label key={church.id} className={styles.option}>
                    <input
                      type="radio"
                      name="church"
                      value={church.id}
                      checked={selectedChurchId === church.id}
                      onChange={() => setSelectedChurchId(church.id)}
                      disabled={status === "submitting"}
                    />
                    <span>
                      {church.name} &middot;{" "}
                      {getCategoryDisplayName(church.category)} &middot;{" "}
                      {getMemberCountLabel(church.memberCount)}
                    </span>
                  </label>
                ))}
                <label className={styles.option}>
                  <input
                    type="radio"
                    name="church"
                    value=""
                    checked={selectedChurchId === ""}
                    onChange={() => setSelectedChurchId("")}
                    disabled={status === "submitting"}
                  />
                  <span>I&rsquo;ll decide later</span>
                </label>
              </div>
            </fieldset>
          )}

          {selectedChurchId && (
            <fieldset className={styles.question}>
              <legend className={styles.questionLabel}>
                Introduce yourself to the group
              </legend>
              <textarea
                className={styles.introTextarea}
                value={introContent}
                onChange={(e) => setIntroContent(e.target.value)}
                placeholder="Share a bit about yourself and what brought you here..."
                rows={3}
                maxLength={2000}
                disabled={status === "submitting"}
              />
            </fieldset>
          )}

          <button
            type="submit"
            className={styles.submit}
            disabled={status === "submitting"}
          >
            {status === "submitting" ? "Entering" : "Enter"}
          </button>

          {status === "error" && (
            <p className={styles.errorText}>{error}</p>
          )}
          <p className={styles.fineprint}>
            Get verses to your inbox every 3 days. You can set a password anytime from your profile.
          </p>
        </form> */}

        <button className={styles.submit} onClick={handleSkip} type="button">
          Enter Our Virtue
        </button>

        <div className={styles.stats}>
          <span>{totalPoems} Poems</span>
          <span className={styles.dot}>&middot;</span>
          <span>{poemList.length} Categories</span>
          <span className={styles.dot}>&middot;</span>
          <span>10 Languages</span>
        </div>

        {/* <button className={styles.skip} onClick={handleSkip} type="button">
          Skip and continue without email
        </button> */}
      </div>

      <WhatsInsideModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </div>

    <SocialQuotes serifClassName={serif.className} />

    <section className={styles.mapSection} aria-labelledby="poverty-map-heading">
      <div className={styles.mapFrame}>
        <span className={styles.mapKicker}>Poverty Data Repository</span>
        <h2
          id="poverty-map-heading"
          className={`${styles.mapHeading} ${serif.className}`}
        >
          See Where the Need Is Greatest
        </h2>
        <p className={styles.mapCopy}>
          Explore our interactive regional map of Africa covering poverty,
          health, mortality, agriculture, and economic opportunity &mdash;
          complete with verified sources, full data tables, and original
          citations.
        </p>

        <Link
          href="/poverty-data/map"
          className={styles.mapPreviewLink}
          aria-label="Open the interactive Africa Regional Poverty Map"
        >
          <img
            src="/geo/map2.png"
            alt="Preview of the interactive Africa Regional Poverty Map showing regional choropleth shading and Central Africa data panel"
            className={styles.mapPreviewImage}
          />
          <span className={styles.mapPreviewHint}>
            Open interactive map &rarr;
          </span>
        </Link>

        <div className={styles.mapActions}>
          <Link href="/poverty-data/map" className={styles.mapPrimaryCta}>
            Explore the Poverty Map
          </Link>
          <Link href="/poverty-data" className={styles.mapSecondaryLink}>
            Browse the data repository
          </Link>
        </div>
      </div>
    </section>

    <section className={styles.about}>
      <div className={styles.aboutFrame}>
        <img
          src="/alex-woodman-our-virtue.jpg"
          alt="Alex Woodman, founder of Our Virtue"
          className={styles.aboutPhoto}
        />
        <span className={styles.aboutKicker}>About the Founder</span>
        <h2 className={`${styles.aboutName} ${serif.className}`}>
          Alex Woodman
        </h2>
        <p className={styles.aboutCopy}>
          I didn&rsquo;t arrive at this book merely through study. I arrived at it
          through fire and revelation. Across my life I&rsquo;ve walked through real
          suffering - trauma, loss, and times where faith was the
          only thing left to hold onto. And in that fire, God kept showing
          up: answered prayers in ways that no angel could, miracles too
          specific and too timed to call coincidence. And He spoke to me for 6 years 
          through His Son, Jesus Christ, in ways which no angel can hijack.
        </p>
        <p className={styles.aboutCopy}>
          Our Virtue grew out of those years. It isn&rsquo;t a theory about
          God - it&rsquo;s an introduction to God, built on a life of devotion.
          The Gospel remains our only Holy Book. Our Virtue is merely one path
          to the Gospel.
        </p>
        <p className={styles.aboutCopy}>
          Now I&rsquo;m building something bigger than a book: a real
          community of faithful believers living out Jesus&rsquo; teachings
          together, in person, online, and in the daily choices
          between. If that&rsquo;s you, I&rsquo;d love to have you.
        </p>
        <span className={styles.aboutSignature}>
          &mdash; Alex, Founder of Our Virtue
        </span>
      </div>
    </section>
    </>
  );
}
