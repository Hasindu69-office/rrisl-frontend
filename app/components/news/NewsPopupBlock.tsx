import { getPopupNewsArticle } from '@/app/lib/strapi';
import { mapNewsArticle } from '@/app/lib/news/pageData';
import { getRequestLocale } from '@/app/lib/locale.server';
import NewsPopup from './NewsPopup';

export default async function NewsPopupBlock() {
  const locale = await getRequestLocale();
  const entity = await getPopupNewsArticle(locale);
  const article = mapNewsArticle(entity);

  if (!article || !article.showAsPopup) {
    return null;
  }

  return (
    <NewsPopup
      locale={locale}
      article={{
        slug: article.slug,
        title: article.title,
        summary: article.summary,
        content: article.content,
        featuredImage: article.featuredImage,
        featuredImageAlt: article.featuredImageAlt,
        galleryImages: article.galleryImages,
        documentId: article.documentId,
      }}
    />
  );
}
