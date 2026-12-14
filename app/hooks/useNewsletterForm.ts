'use client';

import { useState, FormEvent } from 'react';
import {
  getRecaptchaToken,
  RECAPTCHA_VERIFICATION_ERROR_MESSAGE,
} from '@/app/lib/recaptcha/client';
import { createNewsletterSubscriber, NewsletterSubscriptionError } from '@/app/lib/strapi';

type Status = 'idle' | 'submitting' | 'success' | 'error';

type UseNewsletterFormOptions = {
  alreadySubscribedMessage?: string;
  genericErrorMessage?: string;
};

export function useNewsletterForm(options: UseNewsletterFormOptions = {}) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleEmailChange(value: string) {
    setEmail(value);
    if (status === 'error') {
      setStatus('idle');
      setErrorMessage(null);
    }
  }

  function isValidEmail(value: string) {
    // Simple email pattern for frontend validation only
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function resetSubmissionState() {
    if (status !== 'idle') {
      setStatus('idle');
      setErrorMessage(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setStatus('error');
      setErrorMessage('Please enter your email address.');
      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setStatus('submitting');
    setErrorMessage(null);

    try {
      const currentPage =
        typeof window !== 'undefined'
          ? `${window.location.pathname}${window.location.search}` || '/'
          : '/';
      const sourcePage = currentPage === '/' ? '/home' : currentPage;
      const recaptchaToken = await getRecaptchaToken('newsletter');

      await createNewsletterSubscriber({
        Email: normalizedEmail,
        SourcePage: sourcePage,
        SubscribedAt: new Date().toISOString(),
        State: 'Active',
        recaptchaToken,
      });
      setEmail('');
      setStatus('success');
    } catch (error: unknown) {
      if (
        !(error instanceof NewsletterSubscriptionError) ||
        (error.code !== 'already_subscribed' && error.code !== 'recaptcha_error')
      ) {
        console.error('Newsletter subscription error:', error);
      }

      setStatus('error');
      const isAlreadySubscribed =
        error instanceof NewsletterSubscriptionError && error.code === 'already_subscribed';
      const isRecaptchaError =
        error instanceof NewsletterSubscriptionError && error.code === 'recaptcha_error';

      setErrorMessage(
        isAlreadySubscribed
          ? options.alreadySubscribedMessage || error.message
          : isRecaptchaError
          ? RECAPTCHA_VERIFICATION_ERROR_MESSAGE
          : error instanceof Error
          ? error.message || options.genericErrorMessage || 'Something went wrong. Please try again later.'
          : options.genericErrorMessage || 'Something went wrong. Please try again later.'
      );
    }
  }

  return {
    email,
    status,
    errorMessage,
    setEmail: handleEmailChange,
    handleSubmit,
    resetSubmissionState,
  };
}
