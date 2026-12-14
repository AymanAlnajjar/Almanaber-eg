import BlogsPageClient, { type BlogItem } from "./BlogsPageClient";
import { pageMetadata, type SiteLocale } from "@/lib/seo";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function getBlogs(): Promise<BlogItem[]> {
  try {
    const response = await fetch(`${API_URL.replace(/\/$/, "")}/blogs`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return [];
    const data: unknown = await response.json();
    return Array.isArray(data) ? (data as BlogItem[]) : [];
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: SiteLocale }>;
}) {
  const { locale } = await params;
  const isAr = locale === "ar";
  const blogs = await getBlogs();

  return pageMetadata({
    locale,
    path: "/blogs",
    title: isAr ? "المدونة" : "Engineering Insights",
    description: isAr
      ? "مقالات ورؤى وأخبار المنابر في التصميم والهندسة والاستشارات."
      : "Articles, insights, and company news from Almnabr Consulting Engineering on design, engineering, and consultancy.",
    // Keep an empty listing out of the index until articles are published.
    robots: blogs.length === 0 ? { index: false, follow: true } : undefined,
  });
}

export default async function BlogsPage() {
  return <BlogsPageClient initialBlogs={await getBlogs()} />;
}
