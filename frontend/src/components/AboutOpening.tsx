"use client";

import { useLanguage } from "@/context/LanguageContext";
import { useEffect, useRef, useState } from "react";
import styles from "./AboutOpening.module.css";
import { useCounter } from "./useCounter";
import { useInView } from "./useInView";

export interface AboutStat {
  id: number;
  label_en: string;
  label_ar: string;
  value: number;
  prefix: string | null;
  suffix: string | null;
}

interface AboutOpeningProps {
  title: string;
  subtitle: string;
  stats: AboutStat[];
}

const VIEW_OPTIONS = { threshold: 0.4 };

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Opening of the About page: the company video beside the headline, followed by
 * the same figures the homepage shows (managed under Stats in the admin panel).
 */
export default function AboutOpening({ title, subtitle, stats }: AboutOpeningProps) {
  const { t, locale } = useLanguage();
  const [figuresRef, inView] = useInView(VIEW_OPTIONS);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (inView && !prefersReducedMotion()) setAnimate(true);
  }, [inView]);

  return (
    <section className={styles.opening}>
      <div className={`${styles.wrap} ${styles.intro}`}>
        <OpeningVideo />
        <div className={styles.text}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
      </div>

      {stats.length > 0 && (
        <div ref={figuresRef} className={`${styles.wrap} ${styles.numbers}`}>
          <h2 className={styles.numbersTitle}>{t("stats", "title")}</h2>
          <div className={styles.figures}>
            {stats.map((stat) => (
              <Figure
                key={stat.id}
                stat={stat}
                label={locale === "ar" ? stat.label_ar : stat.label_en}
                animate={animate}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function OpeningVideo() {
  const { locale } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  // Started here instead of with the autoplay attribute, so visitors who ask
  // for reduced motion get the still picture and can press play themselves.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion()) return;
    video.muted = true;
    video.play().catch(() => {});
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  const label =
    locale === "ar"
      ? playing ? "إيقاف الفيديو" : "تشغيل الفيديو"
      : playing ? "Pause the video" : "Play the video";

  return (
    <div className={styles.frame}>
      <video
        ref={videoRef}
        className={styles.video}
        poster="/about/opening.jpg"
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src="/about/opening-small.mp4" type="video/mp4" media="(max-width: 860px)" />
        <source src="/about/opening.mp4" type="video/mp4" />
      </video>
      <button type="button" className={styles.toggle} onClick={toggle} aria-label={label}>
        <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d={playing ? "M3 2h5v16H3zM12 2h5v16h-5z" : "M4 1.5v17L18 10z"} />
        </svg>
      </button>
    </div>
  );
}

function Figure({
  stat,
  label,
  animate,
}: {
  stat: AboutStat;
  label: string;
  animate: boolean;
}) {
  const count = useCounter(stat.value, 1000, animate);
  const format = (value: number) => `${stat.prefix ?? ""}${value}${stat.suffix ?? ""}`;

  return (
    <div className={styles.figure}>
      {/* data-final reserves the full width, so nothing shifts while counting */}
      <span className={styles.value} data-final={format(stat.value)}>
        {format(count)}
      </span>
      <span className={styles.label}>{label.trim()}</span>
    </div>
  );
}
