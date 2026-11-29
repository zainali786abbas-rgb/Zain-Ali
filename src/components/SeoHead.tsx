import { useEffect } from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  schema?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({ title, description, path, noIndex, schema }: SeoHeadProps) {
  const { siteConfig, seoConfig } = useSiteConfig();

  useEffect(() => {
    const currentPath = path ?? window.location.pathname;
    const override = seoConfig.routeOverrides?.[currentPath];

    const finalTitle = override?.title?.trim() || title;
    const finalDescription = override?.description?.trim() || description || seoConfig.siteDescription || siteConfig.siteDescription;
    const finalKeywords = override?.keywords?.trim() || seoConfig.keywords;
    const shouldIndex = !noIndex && seoConfig.indexingEnabled && !override?.noIndex;

    document.title = finalTitle;
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${currentPath}`;

    setMetaTag('name', 'description', finalDescription);
    if (finalKeywords) setMetaTag('name', 'keywords', finalKeywords);
    setMetaTag('name', 'robots', shouldIndex ? 'index, follow' : 'noindex, nofollow');
    if (seoConfig.googleSiteVerification) {
      setMetaTag('name', 'google-site-verification', seoConfig.googleSiteVerification);
    }

    setMetaTag('property', 'og:title', finalTitle);
    setMetaTag('property', 'og:description', finalDescription);
    setMetaTag('property', 'og:url', canonicalUrl);
    if (seoConfig.defaultOgImage) {
      const ogImg = seoConfig.defaultOgImage.startsWith('/')
        ? `${origin}${seoConfig.defaultOgImage}`
        : seoConfig.defaultOgImage;
      setMetaTag('property', 'og:image', ogImg);
      setMetaTag('name', 'twitter:image', ogImg);
    }

    setMetaTag('name', 'twitter:title', finalTitle);
    setMetaTag('name', 'twitter:description', finalDescription);
    if (seoConfig.twitterHandle) {
      setMetaTag('name', 'twitter:site', seoConfig.twitterHandle);
    }

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const scriptId = 'dlh-structured-data';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    const baseOrganization = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: siteConfig.siteTitle || 'Daily Life Helper',
      url: origin,
      email: siteConfig.contactEmail || 'zainali786abbas@gmail.com',
      telephone: siteConfig.contactPhone || '03078378871',
      description: seoConfig.siteDescription || siteConfig.siteDescription,
    };

    const baseWebSite = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: siteConfig.siteTitle || 'Daily Life Helper',
      url: origin,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    };

    const payload = schema
      ? Array.isArray(schema)
        ? [baseOrganization, baseWebSite, ...schema]
        : [baseOrganization, baseWebSite, schema]
      : [baseOrganization, baseWebSite];

    scriptEl.textContent = JSON.stringify(payload);
  }, [title, description, path, noIndex, schema, siteConfig, seoConfig]);

  return null;
}
