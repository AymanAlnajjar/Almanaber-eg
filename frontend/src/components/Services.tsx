"use client";

import { useLanguage } from "@/context/LanguageContext";
import Image from "next/image";
import Link from "next/link";
import { CtaLink } from "@/components/ui/Button";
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
}

interface ServicesProps {
  services: Service[];
}

export default function Services({ services }: ServicesProps) {
  const { t, locale } = useLanguage();

  return (
    <section className="py-20 px-4 md:px-8 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#092754] mb-6">
            {t("services", "title")}
          </h2>
          <p className="text-lg md:text-xl text-[#092754]/80 max-w-3xl mx-auto">
            {t("services", "subtitle")}
          </p>
        </div>

        {services.length === 0 ? (
          <div className="text-center text-[#092754] py-20">
            <p className="text-xl">{t("common", "no_services")}</p>
          </div>
        ) : (
          <div className={styles.gallery} dir={locale === "ar" ? "rtl" : "ltr"}>
            {services.map((service) => {
              const title = service[`title_${locale}`];
              const titleId = `service-card-title-${service.id}`;
              const summary = service[`card_summary_${locale}`]?.trim() || service[`description_${locale}`];
              const bullets = service[`card_bullets_${locale}`]?.map((point) => point.trim()).filter(Boolean) ?? [];

              return (
                <Link
                  key={service.id}
                  href={`/${locale}/services/${service.slug || service.id}`}
                  aria-labelledby={titleId}
                  className={styles.card}
                >
                  {service.background_image && (
                    <Image
                      src={service.background_image}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 820px) 100vw, (max-width: 1280px) 55vw, 700px"
                    />
                  )}

                  <div className={styles.content}>
                    <h3 id={titleId} className={styles.title}>{title}</h3>
                    <div className={styles.details}>
                      {summary && <p className={styles.summary}>{summary}</p>}
                      {bullets.length > 0 && (
                        <ul className={styles.bullets}>
                          {bullets.map((bullet, index) => <li key={index}>{bullet}</li>)}
                        </ul>
                      )}
                      <span className={styles.cta}>{t("services", "view_details")}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="text-center mt-16">
          <CtaLink href={`/${locale}/services`} variant="outline">
            {t("services", "learn_more")}
          </CtaLink>
        </div>
      </div>
    </section>
  );
}
