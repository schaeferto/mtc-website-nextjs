import { NewsContent } from "@/app/(frontend)/[locale]/news/news-content";
import { getPublishedNews } from "@/lib/news";
import { setRequestLocale } from "next-intl/server";

export default async function News({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articles = await getPublishedNews(100, locale);
  return (
    <div className={"py-12 first-content"}>
      <NewsContent articles={articles} />
    </div>
  );
}
