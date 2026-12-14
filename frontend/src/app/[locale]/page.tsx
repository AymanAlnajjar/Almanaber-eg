import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import Clients from "@/components/Clients";
import Blogs from "@/components/Blogs";
import FindUs from "@/components/FindUs";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, SITE_NAME_AR, SITE_NAME_EN, type SiteLocale } from "@/lib/seo";
import type { Metadata } from "next";

// Incremental Static Regeneration: render once, serve cached HTML for 5 min,
// then re-render in the background. Cuts server response time from ~3.7s to ~50ms.
// CMS edits appear within the revalidate window (see also the fetch revalidate below).
export const revalidate = 300;

const API = process.env.NEXT_PUBLIC_API_URL;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: SiteLocale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  const title = isAr
    ? `${SITE_NAME_AR} | تصميم هندسي متكامل وسلامة من الحريق`
    : `${SITE_NAME_EN} | Engineering Design & Fire Safety`;

  const metadata = pageMetadata({
    locale,
    path: "",
    title,
    description: isAr
      ? "المنابر للاستشارات الهندسية تقدم خدمات التصميم المعماري والهندسة الإنشائية وتصميم أنظمة الميكانيكا والكهرباء والحماية من الحريق والسلامة."
      : "Almnabr Consulting Engineering provides architectural, structural, MEP, and fire and life safety engineering services.",
  });

  return { ...metadata, title: { absolute: title } };
}

// Always returns an array, no matter what the API sends back
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const safeArray = (data: any) => (Array.isArray(data) ? data : data?.data && Array.isArray(data.data) ? data.data : []);

const safeFetch = (url: string) =>
  fetch(url, { next: { revalidate: 300 } })
    .then(r => (r.ok ? r.json() : []))
    .then(safeArray)
    .catch(() => []);

async function fetchHomeData() {
  const [slides, stats, services, projects, clients, blogs] = await Promise.all([
    safeFetch(`${API}/hero-slides`),
    safeFetch(`${API}/stats`),
    safeFetch(`${API}/services`),
    safeFetch(`${API}/projects/homepage`),
    safeFetch(`${API}/clients`),
    safeFetch(`${API}/blogs/homepage`),
  ]);
  return { slides, stats, services, projects, clients, blogs };
}

export default async function HomePage() {
  const data = await fetchHomeData();
  return (
    <>
      <JsonLd />
      <Hero slides={data.slides} />
      <Stats stats={data.stats} />
      <Services services={data.services} />
      <Projects projects={data.projects} />
      <Clients clients={data.clients} />
      <Blogs blogs={data.blogs} />
      <FindUs />
    </>
  );
}
