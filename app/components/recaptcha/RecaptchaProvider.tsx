'use client';

import { useEffect, type ReactNode } from 'react';

import { getRecaptchaSiteKey, loadRecaptchaScript } from '@/app/lib/recaptcha/client';

type RecaptchaProviderProps = {
  children: ReactNode;
};

/**
 * Prefetches the reCAPTCHA v3 script so form submits can execute promptly.
 * Leaves the default Google badge visible (required branding).
 */
export default function RecaptchaProvider({ children }: RecaptchaProviderProps) {
  useEffect(() => {
    const siteKey = getRecaptchaSiteKey();

    if (!siteKey) {
      return;
    }

    void loadRecaptchaScript(siteKey).catch(() => {
      // Prefetch failures are surfaced on submit via getRecaptchaToken.
    });
  }, []);

  return children;
}
