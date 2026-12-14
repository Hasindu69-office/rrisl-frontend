'use client';

import { useState } from 'react';

import {
  getRecaptchaToken,
  RECAPTCHA_VERIFICATION_ERROR_MESSAGE,
} from '@/app/lib/recaptcha/client';
import {
  createContactMessage,
  type CreateContactMessageInput,
} from '@/app/lib/strapi';

type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error';

export function useContactFormSubmission() {
  const [status, setStatus] = useState<SubmissionStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function submitContactMessage(
    payload: Omit<CreateContactMessageInput, 'recaptchaToken'>
  ) {
    setStatus('submitting');
    setErrorMessage(null);

    try {
      const recaptchaToken = await getRecaptchaToken('contact');
      await createContactMessage({
        ...payload,
        recaptchaToken,
      });
      setStatus('success');
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again later.';
      const isRecaptchaError = /verification failed|recaptcha|captcha/i.test(message);

      if (!isRecaptchaError) {
        console.error('Contact message submission error:', error);
      }

      setStatus('error');
      setErrorMessage(
        isRecaptchaError ? RECAPTCHA_VERIFICATION_ERROR_MESSAGE : message
      );

      throw error;
    }
  }

  function resetSubmissionState() {
    if (status !== 'idle') {
      setStatus('idle');
      setErrorMessage(null);
    }
  }

  return {
    status,
    errorMessage,
    submitContactMessage,
    resetSubmissionState,
  };
}
