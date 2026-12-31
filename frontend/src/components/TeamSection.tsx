"use client";

import { useLanguage } from "@/context/LanguageContext";
import Image from "next/image";
import type { CSSProperties } from "react";
import styles from "./TeamSection.module.css";

export interface TeamMember {
  id: number;
  /** Set in the admin panel. People without a known group appear with the team leads. */
  group?: string | null;
  name_en: string;
  name_ar: string;
  position_en: string;
  position_ar: string;
  bio_en: string | null;
  bio_ar: string | null;
  image: string | null;
  linkedin: string | null;
  sort_order: number;
}

interface TeamSectionProps {
  title: string;
  members: TeamMember[];
}

/**
 * The Head and the CEO in a navy panel, with technical managers and team leads
 * in rows beside it. Any group can hold any number of people, or none.
 */
export default function TeamSection({ title, members }: TeamSectionProps) {
  const { t } = useLanguage();
  if (members.length === 0) return null;

  const inGroup = (group: string) => members.filter((m) => m.group === group);
  const top = [...inGroup("head"), ...inGroup("ceo")];
  const managers = inGroup("technical_manager");
  const leads = members.filter((m) => !top.includes(m) && !managers.includes(m));
  const hasSide = managers.length + leads.length > 0;

  return (
    <section className={styles.team}>
      <div className={styles.wrap}>
        <h2 className={styles.title}>{title}</h2>
        <div className={top.length > 0 && hasSide ? styles.columns : undefined}>
          {top.length > 0 && (
            <div className={`${styles.top} ${hasSide ? "" : styles.alone}`}>
              <ul className={styles.topList}>
                {top.map((member) => (
                  <Person key={member.id} member={member} withBio />
                ))}
              </ul>
            </div>
          )}
          {hasSide && (
            <div className={styles.side}>
              <Group title={t("about", "technical_managers_title")} members={managers} />
              <Group title={t("about", "team_leads_title")} members={leads} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Group({ title, members }: { title: string; members: TeamMember[] }) {
  if (members.length === 0) return null;
  // Six people still fit on one row; larger groups continue in rows of five.
  const columns = { "--columns": members.length === 6 ? 6 : 5 } as CSSProperties;

  return (
    <div>
      <h3 className={styles.groupTitle}>{title}</h3>
      <ul className={styles.groupList} style={columns}>
        {members.map((member) => (
          <Person key={member.id} member={member} />
        ))}
      </ul>
    </div>
  );
}

function Person({ member, withBio = false }: { member: TeamMember; withBio?: boolean }) {
  const { locale } = useLanguage();
  const isAr = locale === "ar";
  const name = isAr ? member.name_ar : member.name_en;
  const bio = isAr ? member.bio_ar : member.bio_en;

  return (
    <li className={styles.person}>
      <div className={styles.photo}>
        {member.image ? (
          <Image src={member.image} alt={name} fill sizes="(max-width: 600px) 33vw, 170px" />
        ) : (
          <svg viewBox="0 0 160 200" fill="currentColor" aria-hidden="true">
            <circle cx="80" cy="84" r="31" />
            <path d="M20 200c0-42 24-70 60-70s60 28 60 70z" />
          </svg>
        )}
      </div>
      <div>
        <p className={styles.name}>{name}</p>
        <p className={styles.role}>{isAr ? member.position_ar : member.position_en}</p>
        {withBio && bio && <p className={styles.bio}>{bio}</p>}
      </div>
    </li>
  );
}
