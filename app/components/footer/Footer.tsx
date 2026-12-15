import { getRequestLocale } from '@/app/lib/locale.server';
import { getFooter, getNewsletterSection } from '@/app/lib/strapi';
import type { NewsletterSection } from '@/app/lib/types';

import FooterNewsletter from './FooterNewsletter';
import FooterMain from './FooterMain';
import { footerConfig, mapFooterToConfig } from './footerData';

const fallbackNewsletterContent: NewsletterSection = {
  id: 0,
  Title: 'Stay Updated With the Latest Research & Insights',
  EmailPlaceholder: 'Enter Your Email',
  ButtonText: 'Submit',
  SuccessMessage: "Thank you for subscribing. You'll start receiving updates soon.",
  ErrorMessage: 'Something went wrong. Please try again later.',
  Alreadysubscribedmessage: 'This email is already subscribed.',
};

export default async function Footer() {
  const locale = await getRequestLocale();
  const [footer, newsletter] = await Promise.all([
    getFooter(locale),
    getNewsletterSection(locale),
  ]);
  const config = mapFooterToConfig(footer) || footerConfig;
  const newsletterContent: NewsletterSection = {
    ...fallbackNewsletterContent,
    ...newsletter,
  };

  return (
    <div className="-mt-[150px] md:-mt-[170px] lg:-mt-[180px]">
      <div className="-mb-[160px] relative z-20">
        <FooterNewsletter content={newsletterContent} locale={locale} />
      </div>
      <FooterMain config={config} locale={locale} />
    </div>
  );
}
