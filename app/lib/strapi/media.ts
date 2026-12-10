import { STRAPI_PUBLIC_URL } from './client';

function toAbsoluteMediaUrl(url: string): string {
  if (url.startsWith('http')) {
    return url;
  }

  return `${STRAPI_PUBLIC_URL.replace(/\/$/, '')}${url.startsWith('/') ? url : `/${url}`}`;
}

export function getStrapiMediaUrl(media: any): string | null {
  if (!media) {
    return null;
  }

  if (media.data?.attributes?.url) {
    return toAbsoluteMediaUrl(media.data.attributes.url);
  }

  if (media.attributes?.url) {
    return toAbsoluteMediaUrl(media.attributes.url);
  }

  if (media.url) {
    return toAbsoluteMediaUrl(media.url);
  }

  return null;
}

export function getStrapiImageUrl(image: any): string | null {
  return getStrapiMediaUrl(image);
}

export function isLocalhostAssetUrl(url: string | null | undefined): boolean {
  if (!url) {
    return false;
  }

  return url.includes('localhost') || url.includes('127.0.0.1');
}

export function getOptimizedImageUrl(
  image: any,
  format: 'thumbnail' | 'small' | 'medium' | 'large' = 'small'
): string | null {
  if (!image) {
    return null;
  }

  let formats = null;

  if (image.data?.attributes?.formats) {
    formats = image.data.attributes.formats;
  } else if (image.attributes?.formats) {
    formats = image.attributes.formats;
  } else if (image.formats) {
    formats = image.formats;
  }

  if (formats && formats[format]?.url) {
    return toAbsoluteMediaUrl(formats[format].url);
  }

  return getStrapiImageUrl(image);
}
