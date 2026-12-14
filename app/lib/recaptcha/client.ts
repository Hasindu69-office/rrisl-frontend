import type { RecaptchaAction } from './types';

export const RECAPTCHA_VERIFICATION_ERROR_MESSAGE =
  'Verification failed. Please try again.';

const SCRIPT_ID = 'google-recaptcha-v3';
const SCRIPT_SRC_BASE = 'https://www.google.com/recaptcha/api.js';

let scriptLoadPromise: Promise<void> | null = null;

export function getRecaptchaSiteKey(): string {
  return (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '').trim();
}

function waitForGrecaptchaReady(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error(RECAPTCHA_VERIFICATION_ERROR_MESSAGE));
      return;
    }

    const grecaptcha = window.grecaptcha;

    if (!grecaptcha?.ready) {
      reject(new Error(RECAPTCHA_VERIFICATION_ERROR_MESSAGE));
      return;
    }

    grecaptcha.ready(() => resolve());
  });
}

/**
 * Loads the reCAPTCHA v3 script once (idempotent).
 */
export function loadRecaptchaScript(siteKey: string): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error(RECAPTCHA_VERIFICATION_ERROR_MESSAGE));
  }

  if (!siteKey) {
    return Promise.reject(new Error(RECAPTCHA_VERIFICATION_ERROR_MESSAGE));
  }

  if (window.grecaptcha?.execute) {
    return waitForGrecaptchaReady();
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;

    const handleLoad = () => {
      waitForGrecaptchaReady().then(resolve).catch(reject);
    };

    const handleError = () => {
      scriptLoadPromise = null;
      reject(new Error(RECAPTCHA_VERIFICATION_ERROR_MESSAGE));
    };

    if (existing) {
      if (window.grecaptcha?.execute) {
        handleLoad();
        return;
      }

      existing.addEventListener('load', handleLoad, { once: true });
      existing.addEventListener('error', handleError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = `${SCRIPT_SRC_BASE}?render=${encodeURIComponent(siteKey)}`;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', handleLoad, { once: true });
    script.addEventListener('error', handleError, { once: true });
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

/**
 * Returns a fresh reCAPTCHA v3 token for the given action.
 */
export async function getRecaptchaToken(action: RecaptchaAction): Promise<string> {
  const siteKey = getRecaptchaSiteKey();

  if (!siteKey) {
    throw new Error(RECAPTCHA_VERIFICATION_ERROR_MESSAGE);
  }

  await loadRecaptchaScript(siteKey);

  const grecaptcha = window.grecaptcha;

  if (!grecaptcha?.execute) {
    throw new Error(RECAPTCHA_VERIFICATION_ERROR_MESSAGE);
  }

  const token = await grecaptcha.execute(siteKey, { action });
  const normalized = typeof token === 'string' ? token.trim() : '';

  if (!normalized) {
    throw new Error(RECAPTCHA_VERIFICATION_ERROR_MESSAGE);
  }

  return normalized;
}

export function isRecaptchaFailureMessage(message: string | null | undefined): boolean {
  if (!message) {
    return false;
  }

  const normalized = message.toLowerCase();
  return (
    normalized.includes('verification failed') ||
    normalized.includes('recaptcha') ||
    normalized.includes('captcha')
  );
}
