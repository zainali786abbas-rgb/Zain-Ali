import type { CmsArticleItem } from '../context/SiteConfigContext';
import type { ArticleCategory, ArticleItem } from '../types';

export function mapCmsArticleToArticleItem(cms: CmsArticleItem): ArticleItem {
  return {
    slug: cms.slug,
    title: cms.title,
    summary: cms.summary,
    category: (cms.category as ArticleCategory) || 'Business & Finance',
    author: cms.author || 'ZI Editorial Desk',
    publishedAt: cms.createdAt.slice(0, 10),
    updatedAt: cms.updatedAt.slice(0, 10),
    readingTime: cms.readingTime || '4 min read',
    image: cms.image || '/src/assets/images/hero_global_hub_1795780654277.jpg',
    imageAlt: cms.imageAlt || cms.title,
    keyTakeaways: cms.keyTakeaways.length > 0 ? cms.keyTakeaways : [cms.summary],
    sections: [
      {
        heading: 'Overview & Key Analysis',
        paragraphs: cms.bodyParagraphs,
      },
    ],
    relatedSlugs: [],
  };
}
