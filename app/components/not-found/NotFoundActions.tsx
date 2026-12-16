import Link from 'next/link';
import { ArrowRight, Home, Mail } from 'lucide-react';
import Button from '@/app/components/ui/Button';
import { addLocaleToUrl } from '@/app/lib/locale';

interface NotFoundActionsProps {
  locale?: string;
  homeLabel?: string;
  contactLabel?: string;
}

export default function NotFoundActions({
  locale = 'en',
  homeLabel = 'Go Home',
  contactLabel = 'Contact Us',
}: NotFoundActionsProps) {
  const homeHref = addLocaleToUrl('/', locale);
  const contactHref = addLocaleToUrl('/contact', locale);

  const buttonClassName =
    '!inline-flex w-full shrink-0 items-center justify-center !whitespace-nowrap px-6 py-3 sm:w-auto sm:min-w-[11rem] sm:px-7';

  return (
    <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center sm:gap-4">
      <Link
        href={homeHref}
        aria-label="Go back to the RRISL home page"
        className="flex w-full sm:w-auto"
      >
        <Button variant="primary" className={buttonClassName}>
          <span className="inline-flex items-center justify-center gap-2">
            <Home className="h-4 w-4 shrink-0" aria-hidden />
            <span>{homeLabel}</span>
          </span>
        </Button>
      </Link>

      <Link
        href={contactHref}
        aria-label="Go to the RRISL contact page"
        className="flex w-full sm:w-auto"
      >
        <Button variant="outline" className={buttonClassName}>
          <span className="inline-flex items-center justify-center gap-2">
            <Mail className="h-4 w-4 shrink-0" aria-hidden />
            <span>{contactLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
          </span>
        </Button>
      </Link>
    </div>
  );
}
