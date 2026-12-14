import { API_BASE_URL } from "@/lib/api";
import { ORGANIZATION_ID, localizedUrl, pageMetadata, type SiteLocale } from "@/lib/seo";
import ServicesPageClient, { type Service, type ServiceProject } from "./ServicesPageClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: SiteLocale }>;
}) {
  const { locale } = await params;
  const isAr = locale === "ar";

  return pageMetadata({
    locale,
    path: "/services",
    title: isAr ? "خدماتنا الهندسية" : "Engineering Services",
    description: isAr
      ? "استكشف خدمات المنابر في التصميم المعماري والهندسة الإنشائية وتصميم أنظمة الميكانيكا والكهرباء والحماية من الحريق والسلامة."
      : "Explore Almnabr services in architectural design, structural engineering, MEP design, and fire and life safety engineering.",
  });
}

async function fetchList<T>(path: string): Promise<T[] | null> {
  try {
    const response = await fetch(`${API_BASE_URL.replace(/\/$/, "")}/${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: SiteLocale }>;
}) {
  const { locale } = await params;
  const isAr = locale === "ar";
  const [services, projects] = await Promise.all([
    fetchList<Service>("services"),
    fetchList<ServiceProject>("projects"),
  ]);

  const pageUrl = localizedUrl(locale, "/services");
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: isAr ? "الرئيسية" : "Home", item: localizedUrl(locale) },
          { "@type": "ListItem", position: 2, name: isAr ? "خدماتنا" : "Services", item: pageUrl },
        ],
      },
      ...(services && services.length > 0
        ? [
            {
              "@type": "ItemList",
              name: isAr ? "خدماتنا الهندسية" : "Engineering Services",
              url: pageUrl,
              itemListElement: services.map((service, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "Service",
                  name: service[`title_${locale}`],
                  description: service[`description_${locale}`],
                  url: localizedUrl(locale, `/services/${service.slug || service.id}`),
                  provider: { "@id": ORGANIZATION_ID },
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ServicesPageClient services={services} projects={projects ?? []} />
    </>
  );
}
