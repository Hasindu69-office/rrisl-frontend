import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import type { NewsletterSection } from '../types';
import { fetchStrapi, getStrapiUrl, unwrapSingleEntity, withLocaleFallback } from './client';

const NEWSLETTER_REVALIDATE_SECONDS = 300;

export type CreateNewsletterSubscriberInput = {
  Email: string;
  SourcePage: string;
  SubscribedAt: string;
  State?: 'Active' | 'Inactive';
  recaptchaToken: string;
};

export class NewsletterSubscriptionError extends Error {
  constructor(
    message: string,
    public readonly code:
      | 'already_subscribed'
      | 'validation_error'
      | 'recaptcha_error'
      | 'unknown_error'
  ) {
    super(message);
    this.name = 'NewsletterSubscriptionError';
  }
}

function buildNewsletterSectionQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  return params.toString();
}

async function fetchNewsletterSection(locale: string): Promise<NewsletterSection | null> {
  const queryString = buildNewsletterSectionQuery(locale);
  const url = queryString
    ? `/api/newsletter-section?${queryString}`
    : '/api/newsletter-section';
  const response = await fetchStrapi<unknown>(url, {
    next: {
      revalidate: NEWSLETTER_REVALIDATE_SECONDS,
      tags: ['newsletter-section', `newsletter-section:${locale}`],
    },
  });
  return unwrapSingleEntity<NewsletterSection>(response);
}

async function loadNewsletterSection(locale: string): Promise<NewsletterSection | null> {
  return withLocaleFallback({
    locale,
    label: 'newsletter section',
    fetcher: fetchNewsletterSection,
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export const getNewsletterSection = cache(
  async (locale: string = 'en'): Promise<NewsletterSection | null> => {
    return unstable_cache(
      () => loadNewsletterSection(locale),
      ['newsletter-section', locale],
      {
        revalidate: NEWSLETTER_REVALIDATE_SECONDS,
        tags: ['newsletter-section', `newsletter-section:${locale}`],
      }
    )();
  }
);

export async function createNewsletterSubscriber(
  payload: CreateNewsletterSubscriberInput
): Promise<void> {
  const url = getStrapiUrl('/api/newsletter-subscribers');
  const { recaptchaToken, ...subscriberFields } = payload;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      data: {
        ...subscriberFields,
        State: subscriberFields.State ?? 'Active',
      },
      recaptchaToken,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    let errorMessage = 'Failed to subscribe to the newsletter.';
    let errorCode: NewsletterSubscriptionError['code'] = 'unknown_error';

    try {
      const parsedError = JSON.parse(errorText) as {
        message?: string;
        error?: {
          name?: string;
          message?: string;
          details?: {
            errors?: Array<{
              message?: string;
              path?: string[];
            }>;
          };
        };
      };

      const fieldErrors = parsedError.error?.details?.errors || [];
      const emailUniqueError = fieldErrors.find((fieldError) => {
        const fieldPath = fieldError.path?.join('.');
        return fieldPath === 'Email' && fieldError.message === 'This attribute must be unique';
      });
      const fieldError = fieldErrors[0]?.message;
      const apiMessage =
        fieldError || parsedError.message || parsedError.error?.message || errorMessage;

      if (emailUniqueError) {
        errorMessage = 'This email is already subscribed.';
        errorCode = 'already_subscribed';
      } else if (/verification failed|recaptcha|captcha/i.test(apiMessage)) {
        errorMessage = 'Verification failed. Please try again.';
        errorCode = 'recaptcha_error';
      } else {
        errorCode = parsedError.error?.name === 'ValidationError' ? 'validation_error' : errorCode;
        errorMessage = apiMessage;
      }
    } catch {
      // Keep the default message when the response body is not JSON.
    }

    if (errorCode !== 'already_subscribed') {
      console.error(
        `[Strapi API] Error ${response.status} ${response.statusText} for ${url}`,
        errorText
      );
    }

    throw new NewsletterSubscriptionError(errorMessage, errorCode);
  }
}
