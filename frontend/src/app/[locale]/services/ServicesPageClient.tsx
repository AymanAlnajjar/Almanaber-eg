"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import Image from "next/image";
import Link from "next/link";
import styles from "./ServicesPage.module.css";

export interface Service {
  id: number;
  slug?: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  card_summary_en?: string | null;
  card_summary_ar?: string | null;
  question_en?: string | null;
  question_ar?: string | null;
  card_bullets_en?: string[];
  card_bullets_ar?: string[];
  details_en: string;
  details_ar: string;
  icon: string | null;
  background_image: string | null;
  showcase_image?: string | null;
  sort_order: number;
}

export interface ServiceProject {
  id: number;
  name_en: string;
  name_ar: string;
  area_en?: string | null;
  area_ar?: string | null;
  services?: string[];
  main_image: string | null;
}

// How many project cards to show under the list before "All … projects".
const PROJECTS_LIMIT = 6;

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (service: Service) => service.slug || String(service.id);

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

export default function ServicesPageClient({
  services,
  projects,
}: {
  services: Service[] | null;
  projects: ServiceProject[];
}) {
  const { t, locale } = useLanguage();
  const rtl = locale === "ar";
  const list = services ?? [];

  // The first service is open by default; a #slug or ?service=slug in the URL
  // opens that service instead. Only one service is open at a time.
  const [openKey, setOpenKey] = useState<string | null>(list[0] ? keyOf(list[0]) : null);

  const openFromUrl = useCallback(() => {
    const url = new URL(window.location.href);
    const wanted = decodeURIComponent(url.hash.slice(1)) || url.searchParams.get("service") || "";
    const match = list.find((s) => keyOf(s) === wanted);
    if (!match) return;
    setOpenKey(keyOf(match));
    requestAnimationFrame(() =>
      document.getElementById(keyOf(match))?.scrollIntoView({ block: "start" })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [services]);

  useEffect(() => {
    openFromUrl();
    window.addEventListener("hashchange", openFromUrl);
    return () => window.removeEventListener("hashchange", openFromUrl);
  }, [openFromUrl]);

  const toggle = (key: string) => {
    const next = openKey === key ? null : key;
    setOpenKey(next);
    // Keep the URL shareable without adding history entries or jumping.
    const url = new URL(window.location.href);
    url.searchParams.delete("service");
    url.hash = next ?? "";
    window.history.replaceState(window.history.state, "", url.pathname + url.search + (next ? url.hash : ""));
  };

  const projectsFor = (service: Service) =>
    service.slug ? projects.filter((p) => (p.services ?? []).includes(service.slug!)) : [];

  return (
    <div className={styles.page} dir={rtl ? "rtl" : "ltr"}>
      <div className={styles.inner}>
        <nav aria-label={rtl ? "مسار التنقل" : "Breadcrumb"} className={styles.breadcrumb}>
          <ol>
            <li>
              <Link href={`/${locale}`}>{t("navbar", "home")}</Link>
            </li>
            <li aria-current="page">{t("navbar", "services")}</li>
          </ol>
        </nav>

        <h1 className={styles.heading}>{t("services", "page_title")}</h1>

        {services === null ? (
          <p role="status" className={styles.empty}>{t("common", "services_unavailable")}</p>
        ) : list.length === 0 ? (
          <p className={styles.empty}>{t("common", "no_services")}</p>
        ) : (
          <>
            <ol className={styles.list}>
              {list.map((service, index) => {
                const key = keyOf(service);
                const isOpen = openKey === key;
                const title = service[`title_${locale}`];
                const question = service[`question_${locale}`]?.trim();
                const scope =
                  service[`card_summary_${locale}`]?.trim() || service[`description_${locale}`]?.trim();
                const bullets =
                  service[`card_bullets_${locale}`]?.map((b) => b.trim()).filter(Boolean) ?? [];
                const featured = projectsFor(service).find((p) => p.main_image);
                const image = featured?.main_image || service.background_image;
                const buttonId = `service-${key}-button`;
                const panelId = `service-${key}-panel`;

                return (
                  <li key={service.id} id={key} className={styles.item} data-open={isOpen || undefined}>
                    <h2 className={styles.itemHeading}>
                      <button
                        type="button"
                        id={buttonId}
                        className={styles.trigger}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(key)}
                      >
                        <span className={styles.num} aria-hidden="true">{pad(index + 1)}</span>
                        <span className={styles.title}>{title}</span>
                        {question && <span className={styles.question}>{question}</span>}
                        <span className={styles.icon} aria-hidden="true" />
                      </button>
                    </h2>

                    {/* Content stays in the HTML when closed so it is crawlable;
                        `inert` keeps it out of the tab order and screen readers. */}
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className={styles.panel}
                      inert={!isOpen}
                    >
                      <div className={styles.panelClip}>
                        <div className={styles.panelBody}>
                          <div className={styles.text}>
                            {scope && (
                              <>
                                <h3 className={styles.subheading}>{t("services", "scope")}</h3>
                                <p className={styles.scope}>{scope}</p>
                              </>
                            )}
                            {bullets.length > 0 && (
                              <>
                                <h3 className={styles.subheading}>{t("services", "deliverables")}</h3>
                                <ul className={styles.bullets}>
                                  {bullets.map((b, i) => <li key={i}>{b}</li>)}
                                </ul>
                              </>
                            )}
                            <Link href={`/${locale}/services/${key}`} className={styles.cta}>
                              {t("services", "service_details")}
                              <Arrow rtl={rtl} />
                            </Link>
                          </div>

                          {image && (
                            <figure className={styles.figure}>
                              <div className={styles.imageBox}>
                                <Image
                                  src={image}
                                  alt={featured ? featured[`name_${locale}`] : title}
                                  fill
                                  loading={index === 0 ? "eager" : "lazy"}
                                  sizes="(max-width: 1023px) 100vw, 55vw"
                                  className={styles.image}
                                />
                              </div>
                              {featured && (
                                <figcaption>
                                  <Link href={`/${locale}/projects/${featured.id}`} className={styles.caption}>
                                    <span>{featured[`name_${locale}`]}</span>
                                    <Arrow rtl={rtl} />
                                  </Link>
                                </figcaption>
                              )}
                            </figure>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Projects of the open service, shown under the list. Every
                service's list is server-rendered; only the open one is shown. */}
            {list.map((service) => {
              const key = keyOf(service);
              const related = projectsFor(service);
              if (related.length === 0) return null;
              const name = service[`title_${locale}`];
              const isOpen = openKey === key;
              return (
                <section
                  key={service.id}
                  className={styles.projects}
                  aria-labelledby={`service-${key}-projects`}
                  hidden={!isOpen}
                >
                  <div className={styles.projectsHead}>
                    <h2 id={`service-${key}-projects`} className={styles.projectsTitle}>
                      {t("services", "service_projects").replace("{service}", name)}
                    </h2>
                    {related.length > PROJECTS_LIMIT && (
                      <Link href={`/${locale}/projects?service=${encodeURIComponent(key)}`} className={styles.allLink}>
                        {t("services", "view_service_projects").replace("{service}", name)}
                        <Arrow rtl={rtl} />
                      </Link>
                    )}
                  </div>
                  <ul className={styles.grid}>
                    {related.slice(0, PROJECTS_LIMIT).map((project) => (
                      <li key={project.id}>
                        <Link href={`/${locale}/projects/${project.id}`} className={styles.card}>
                          <div className={styles.cardImage}>
                            {project.main_image ? (
                              <Image
                                src={project.main_image}
                                alt=""
                                fill
                                loading="lazy"
                                sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                                className={styles.image}
                              />
                            ) : (
                              <div className={styles.placeholder} />
                            )}
                          </div>
                          <span className={styles.cardName}>{project[`name_${locale}`]}</span>
                          {project[`area_${locale}`] && (
                            <span className={styles.cardMeta}>{project[`area_${locale}`]}</span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
