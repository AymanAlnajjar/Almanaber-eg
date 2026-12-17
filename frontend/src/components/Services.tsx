"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import Image from "next/image";
import Link from "next/link";
import styles from "./Services.module.css";

interface Service {
  id: number;
  slug?: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  card_summary_en?: string | null;
  card_summary_ar?: string | null;
  card_bullets_en?: string[];
  card_bullets_ar?: string[];
  background_image: string | null;
  showcase_image?: string | null;
}

interface ServicesProps {
  services: Service[];
}

// Two-column hover mode (list + drawing sheet) only on wide screens.
const WIDE_QUERY = "(min-width: 1024px)";

// Decorative drawing-sheet furniture around the image (grid axes + levels).
const AXES = ["A", "B", "C", "D", "E", "F"];
const SPANS = ["6.00", "6.00", "8.00", "6.00", "6.00"];
const LEVELS = ["+13.80", "+10.20", "+6.60", "+3.00", "±0.00"];

const pad = (n: number) => String(n).padStart(2, "0");

function Arrow({ rtl }: { rtl: boolean }) {
  return (
    <svg
      className={styles.arrow}
      viewBox="0 0 32 16"
      aria-hidden="true"
      focusable="false"
      style={rtl ? undefined : { transform: "scaleX(-1)" }}
    >
      <path d="M31 8H2M8 2 2 8l6 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export default function Services({ services }: ServicesProps) {
  const { t, locale } = useLanguage();
  const rtl = locale === "ar";
  const count = services.length;

  const [active, setActive] = useState(0);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(WIDE_QUERY);
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Hovering a service (mouse) or focusing its link (keyboard, or a tap on a
  // touch screen) shows it in the drawing sheet. Clicking opens that service
  // on the services page. The last selection stays when the pointer leaves.
  const select = (index: number) => setActive(index);

  return (
    <section className={styles.section} dir={rtl ? "rtl" : "ltr"} aria-labelledby="home-services-title">
      <div className={styles.wrap}>
        <div className={styles.inner}>
          <div className={styles.listCol}>
            <h2 id="home-services-title" className={styles.heading}>
              {t("services", "title")}
            </h2>

            {count === 0 ? (
              <p className={styles.empty}>{t("common", "no_services")}</p>
            ) : (
              <ol className={styles.list}>
                {services.map((service, index) => {
                  const title = service[`title_${locale}`];
                  const summary =
                    service[`card_summary_${locale}`]?.trim() || service[`description_${locale}`]?.trim();
                  const image = service.showcase_image || service.background_image;
                  const isActive = index === active;

                  return (
                    <li
                      key={service.id}
                      className={styles.item}
                      data-active={isActive || undefined}
                      onPointerEnter={(e) => e.pointerType === "mouse" && select(index)}
                    >
                      <Link
                        href={`/${locale}/services#${service.slug || service.id}`}
                        className={styles.link}
                        aria-current={isActive && wide ? "true" : undefined}
                        onFocus={() => select(index)}
                      >
                        <span className={styles.num} aria-hidden="true">{pad(index + 1)}</span>
                        <span className={styles.titleWrap}>
                          <h3 className={styles.title}>{title}</h3>
                          {summary && (
                            <span className={styles.summaryWrap}>
                              <span className={styles.summary}>{summary}</span>
                            </span>
                          )}
                        </span>
                        <Arrow rtl={rtl} />
                      </Link>
                      {image && (
                        <div className={styles.thumb}>
                          <Image src={image} alt="" fill sizes="(max-width: 1023px) 100vw, 1px" className={styles.thumbImg} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}

            <Link href={`/${locale}/services`} className={styles.all}>
              {t("services", "all_services")}
              <Arrow rtl={rtl} />
            </Link>
          </div>

          {count > 0 && (
            <div className={styles.visualCol}>
              <div className={styles.sheet}>
                <div className={styles.axes} dir="ltr" aria-hidden="true">
                  <div className={styles.bubbles}>
                    {(rtl ? [...AXES].reverse() : AXES).map((a) => (
                      <span key={a} className={styles.bubble}>{a}</span>
                    ))}
                  </div>
                  <div className={styles.dims}>
                    {SPANS.map((s, i) => (
                      <span key={i} className={styles.dim} style={{ flexGrow: parseFloat(s) }}>{s}</span>
                    ))}
                  </div>
                </div>

                <div className={styles.levels} dir="ltr" aria-hidden="true">
                  {LEVELS.map((l) => (
                    <span key={l} className={styles.level}>{l}</span>
                  ))}
                </div>

                <div className={styles.canvas}>
                  {services.map((service, index) => {
                    const drawing = service.showcase_image;
                    const image = drawing || service.background_image;
                    const isActive = index === active;
                    return (
                      <div
                        key={service.id}
                        className={styles.panel}
                        data-active={isActive || undefined}
                        aria-hidden={!isActive || undefined}
                      >
                        {image ? (
                          <Image
                            src={image}
                            alt={drawing ? service[`title_${locale}`] : ""}
                            fill
                            loading={index === 0 ? "eager" : "lazy"}
                            sizes="(max-width: 1023px) 1px, 50vw"
                            className={drawing ? styles.drawing : styles.photo}
                          />
                        ) : (
                          <div className={styles.placeholder} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={styles.caption}>
                <div className={styles.captionStack}>
                  {services.map((service, index) => {
                    const bullets =
                      service[`card_bullets_${locale}`]?.map((b) => b.trim()).filter(Boolean) ?? [];
                    const isActive = index === active;
                    return (
                      <div
                        key={service.id}
                        className={styles.captionPanel}
                        data-active={isActive || undefined}
                        aria-hidden={!isActive || undefined}
                      >
                        <p className={styles.captionTitle}>{service[`title_${locale}`]}</p>
                        {bullets.length > 0 && (
                          <ul className={styles.bullets}>
                            {bullets.map((b, i) => <li key={i}>{b}</li>)}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
                <span className={styles.counter} dir="ltr">
                  {pad(active + 1)} — {pad(count)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
