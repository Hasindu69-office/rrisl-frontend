import AnnouncementSlider from './AnnouncementSlider';
import HeroEventsCalendar from './HeroEventsCalendar';
import type { EventItem } from '@/app/lib/events/pageData';
import type { HomeUpdateSliderItem } from '@/app/lib/types';

interface NewsEventsSectionProps {
  items: HomeUpdateSliderItem[];
  label?: string;
  eventsCalendar?: {
    events: EventItem[];
    upcomingLabel: string;
    pastLabel: string;
    title: string;
    emptyMessage: string;
  } | null;
}

/**
 * "Latest News & Events" is shown as a small eyebrow ("Latest") above the heading
 * ("News & Events"); labels with fewer than three words are used as the heading only.
 */
function splitLabel(label: string): { eyebrow: string | null; headingLead: string; headingAccent: string } {
  const words = label.replace(/\s*\n\s*/g, ' ').trim().split(/\s+/).filter(Boolean);
  const eyebrow = words.length >= 3 ? words[0] : null;
  const headingWords = eyebrow ? words.slice(1) : words;
  const headingAccent = headingWords.length > 1 ? headingWords[headingWords.length - 1] : '';
  const headingLead = headingAccent ? headingWords.slice(0, -1).join(' ') : headingWords.join(' ');

  return { eyebrow, headingLead, headingAccent };
}

export default function NewsEventsSection({
  items,
  label = 'Latest News & Events',
  eventsCalendar = null,
}: NewsEventsSectionProps) {
  if (items.length === 0) {
    return null;
  }

  const { eyebrow, headingLead, headingAccent } = splitLabel(label);

  return (
    // Pulled up so the title sits inside the hero's white curve
    <section className="relative z-30 pb-4 pt-8 md:pt-10 lg:pt-8 xl:-mt-[60px] xl:pt-0">
      {/*
        Desktop title is locked to the same right-edge geometry as the hero curve SVG
        (width + -right-48), so zoom / viewport changes keep it near the swoosh.
        Phones and tablets keep the earlier lift + nudge.
      */}
      <header
        className={[
          'mx-auto w-fit -mt-12 translate-x-12 text-left',
          'min-[400px]:translate-x-16',
          // Large phones (iPhone 16 Pro Max ~440px, Pixel 9 Pro XL ~448px)
          'min-[430px]:translate-x-24',
          'md:-mt-24 md:translate-x-10',
          'lg:ml-auto lg:mt-0 lg:w-[575px] lg:max-w-none lg:-translate-y-10 lg:translate-x-0 lg:-mr-48 lg:pl-28',
          'xl:w-[1064px] xl:pl-44',
        ].join(' ')}
      >
        {eyebrow ? (
          <div className="flex items-center gap-3 lg:gap-4">
            <p className="m-0 text-caption font-medium uppercase tracking-[0.28em] text-[#0F3F1D] md:text-xs lg:text-body-sm lg:tracking-[0.35em]">
              {eyebrow}
            </p>
            <span
              className="h-px w-16 bg-[#B9C4B0] md:w-24 lg:w-40"
              aria-hidden="true"
            />
          </div>
        ) : null}
        <h2 className="m-0 mt-1 w-fit bg-gradient-to-r from-[#0F3F1D] via-[#2E9E3E] to-[#A1DF0A] bg-clip-text text-section-title font-bold text-transparent">
          {[headingLead, headingAccent].filter(Boolean).join(' ')}
        </h2>
      </header>

      <div className="mx-auto mt-8 w-full max-w-[1600px] px-4 md:px-8 lg:mt-10 xl:px-10">
        <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-start lg:gap-0">
          {eventsCalendar ? (
            <div className="order-2 w-full max-w-[430px] flex-shrink-0 lg:order-none lg:w-auto lg:max-w-none">
              <HeroEventsCalendar
                events={eventsCalendar.events}
                upcomingLabel={eventsCalendar.upcomingLabel}
                pastLabel={eventsCalendar.pastLabel}
                title={eventsCalendar.title}
                emptyMessage={eventsCalendar.emptyMessage}
              />
            </div>
          ) : null}

          {eventsCalendar ? (
            <div
              className="mx-8 hidden w-px self-stretch bg-gradient-to-b from-transparent via-[#CFE0C3] to-transparent lg:block"
              aria-hidden="true"
            />
          ) : null}

          {/* Cards come first on phones and tablets; the calendar moves below them */}
          <div className="order-1 w-full min-w-0 lg:order-none lg:flex-1">
            <AnnouncementSlider items={items} />
          </div>
        </div>
      </div>
    </section>
  );
}
