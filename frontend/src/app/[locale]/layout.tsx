import ClientLayout from "@/components/ClientLayout";
import { Tajawal } from "next/font/google";
import { LanguageProvider, type Locale } from "@/context/LanguageContext";
import Footer from "@/components/Footer";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_NAME_AR, SITE_NAME_EN } from "@/lib/seo";

const tajawal = Tajawal({ subsets: ["arabic", "latin"], weight: ["400", "500", "700"], display: "swap" });

// Pre-render both language trees at build time.
export function generateStaticParams() {
  return [{ locale: "ar" }, { locale: "en" }];
}

// Per-locale metadata: Google now sees an Arabic title/description on /ar and an
// English one on /en. Each page sets its own canonical and hreflang URLs.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  const title = isAr ? SITE_NAME_AR : SITE_NAME_EN;
  const description = isAr
    ? "المنابر للاستشارات الهندسية تقدم خدمات التصميم المعماري والهندسة الإنشائية وتصميم أنظمة الميكانيكا والكهرباء والحماية من الحريق والسلامة."
    : "Almnabr Consulting Engineering provides architectural, structural, MEP, and fire and life safety engineering services.";

  // Canonical and hreflang URLs are set per page (see lib/seo.ts), so a page
  // that renders notFound() does not inherit the home page's canonical.
  return {
    title: {
      default: title,
      template: isAr ? "%s | المنابر" : "%s | Almnabr",
    },
    description,
    openGraph: {
      type: "website",
      locale: isAr ? "ar_EG" : "en_US",
      alternateLocale: isAr ? "en_US" : "ar_EG",
      siteName: title,
      title,
      description,
      images: [
        {
          url: "/almnabr-logo.png",
          width: 512,
          height: 512,
          alt: "Almnabr Consulting Engineering logo",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/almnabr-logo.png"],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== "ar" && locale !== "en") notFound();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir}>
      <body className={tajawal.className}>
        <LanguageProvider initialLocale={locale as Locale}>
          <ClientLayout>{children}</ClientLayout>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
