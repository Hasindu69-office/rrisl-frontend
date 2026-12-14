'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react';
import { addLocaleToUrl, getClientLocale } from '@/app/lib/locale';
import {
  EVENTS_ROUTE,
  getEventDateParts,
  getEventStatus,
  type EventItem,
} from '@/app/lib/events/pageData';
import {
  CALENDAR_WEEKDAY_LABELS,
  buildCalendarDays,
  formatMonthYear,
  toLocalDateKey,
} from '@/app/lib/events/calendar';

interface HeroEventsCalendarProps {
  events: EventItem[];
  upcomingLabel: string;
  pastLabel: string;
  /** Heading of the "next up" pane, e.g. "Events & Programs". */
  title: string;
  /** Shown in the "next up" pane when nothing is scheduled. */
  emptyMessage: string;
  viewAllLabel?: string;
  /** Text on the green brand panel. */
  calendarLabel?: string;
  className?: string;
}

const UPCOMING_LIST_SIZE = 3;

function getEventCategoryLabel(event: EventItem) {
  return event.categories[0]?.label || event.kind;
}

/**
 * Compact events & programs calendar for the home hero.
 * - Dates with events show a details popover on hover / focus.
 * - Clicking a date opens that event's page (or, when a date has several
 *   events, opens a list so the visitor can pick one).
 */
export default function HeroEventsCalendar({
  events,
  upcomingLabel,
  pastLabel,
  title,
  emptyMessage,
  viewAllLabel = 'View all',
  calendarLabel = 'Events Calendar',
  className = '',
}: HeroEventsCalendarProps) {
  const searchParams = useSearchParams();
  const locale = getClientLocale(searchParams);
  const [today] = useState(() => new Date());
  const [displayMonth, setDisplayMonth] = useState(today.getMonth());
  const [displayYear, setDisplayYear] = useState(today.getFullYear());
  const [openDate, setOpenDate] = useState<string | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const upcomingEvents = useMemo(
    () =>
      events
        .filter((event) => getEventStatus(event.date) === 'upcoming')
        .sort((left, right) => left.date.localeCompare(right.date))
        .slice(0, UPCOMING_LIST_SIZE),
    [events]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, EventItem[]>();

    events.forEach((event) => {
      const eventDate = new Date(`${event.date}T00:00:00`);

      if (
        eventDate.getMonth() !== displayMonth ||
        eventDate.getFullYear() !== displayYear
      ) {
        return;
      }

      map.set(event.date, [...(map.get(event.date) || []), event]);
    });

    return map;
  }, [events, displayMonth, displayYear]);

  // Always render 6 weeks so the card keeps the same height in every month
  const calendarDays = buildCalendarDays(displayYear, displayMonth, 6);
  const todayKey = toLocalDateKey(today);

  const handleMonthChange = (direction: 'previous' | 'next') => {
    setOpenDate(null);
    const offset = direction === 'previous' ? -1 : 1;
    const target = new Date(displayYear, displayMonth + offset, 1);
    setDisplayMonth(target.getMonth());
    setDisplayYear(target.getFullYear());
  };

  const getEventHref = (event: EventItem) =>
    addLocaleToUrl(`${EVENTS_ROUTE}/${event.slug}`, locale);

  const navButtonClass =
    'flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8D8] text-[#0F3F1D] transition hover:border-[#2E7D32] hover:bg-[#F1F8F1]';

  return (
    <div
      className={`flex w-full rounded-[24px] border border-[#E2E8D8] bg-white shadow-[0_18px_40px_rgba(15,63,29,0.08)] lg:h-[307px] ${className}`}
    >
      {/* Brand panel: shown on tablet and desktop, hidden at laptop widths to give the cards room */}
      <div className="relative hidden w-[130px] flex-shrink-0 flex-col overflow-hidden rounded-l-[24px] bg-gradient-to-b from-[#0F3F1D] to-[#1B5E20] p-5 text-white md:flex lg:hidden xl:flex">
        <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-white/60">
          <CalendarDays className="h-5 w-5" />
        </span>
        <p className="relative z-10 mt-4 text-lg font-semibold leading-tight">{calendarLabel}</p>

        <svg
          className="pointer-events-none absolute bottom-0 left-0 h-[150px] w-full"
          viewBox="0 0 130 150"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="hec-leaf" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#1B5E20" />
              <stop offset="0.55" stopColor="#4CAF50" />
              <stop offset="1" stopColor="#B7E34A" />
            </linearGradient>
            <radialGradient id="hec-drop" cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="1" stopColor="#CFF5D0" stopOpacity="0.25" />
            </radialGradient>
            <linearGradient id="hec-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#14502A" />
              <stop offset="1" stopColor="#14502A" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M-12 160 C-6 92 40 38 142 26 C136 98 86 154 -12 160 Z" fill="url(#hec-leaf)" />
          <path
            d="M-8 156 C30 112 78 70 134 34"
            stroke="white"
            strokeOpacity="0.4"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <g stroke="white" strokeOpacity="0.55" strokeWidth="0.6" fill="url(#hec-drop)">
            <circle cx="52" cy="92" r="7" />
            <circle cx="84" cy="68" r="5" />
            <circle cx="34" cy="122" r="4" />
            <circle cx="102" cy="98" r="3.5" />
          </g>
          <rect width="130" height="55" fill="url(#hec-fade)" />
        </svg>
      </div>

      {/* Calendar pane */}
      <div className="flex w-full min-w-0 flex-col p-2.5 md:w-[300px] md:flex-shrink-0">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => handleMonthChange('previous')}
          className={navButtonClass}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F3F1D]">
          <span>{formatMonthYear(displayYear, displayMonth)}</span>
          <CalendarDays className="h-4 w-4 text-[#2E7D32]" />
        </div>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => handleMonthChange('next')}
          className={navButtonClass}
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold uppercase tracking-[0.08em] text-[#667085]">
        {CALENDAR_WEEKDAY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {calendarDays.map(({ date, isCurrentMonth }, index) => {
          const isoDate = toLocalDateKey(date);
          const dayEvents = isCurrentMonth ? eventsByDate.get(isoDate) || [] : [];
          const hasEvents = dayEvents.length > 0;
          const hasMultipleEvents = dayEvents.length > 1;
          const isUpcoming = hasEvents && dayEvents.some((event) => getEventStatus(event.date) === 'upcoming');
          const isToday = isoDate === todayKey;
          const column = index % 7;
          const isPopoverOpen = openDate === isoDate;
          const popoverPositionClass =
            column <= 1
              ? 'left-0'
              : column >= 5
                ? 'right-0'
                : 'left-1/2 -translate-x-1/2';

          const cellClassName = [
            'relative flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-all duration-300 ease-out sm:h-8 sm:w-8',
            isCurrentMonth ? 'text-[#344054]' : 'text-[#C2C8D0]',
            // Event days: solid fill (upcoming green / past grey)
            hasEvents && isUpcoming
              ? 'cursor-pointer bg-[#2E7D32] font-semibold text-white hover:bg-[#0F3F1D]'
              : '',
            hasEvents && !isUpcoming
              ? 'cursor-pointer bg-[#98A2B3] font-semibold text-white hover:bg-[#667085]'
              : '',
            // Today: outline instead of solid fill so it stays distinct from event fills
            isToday && !hasEvents
              ? 'bg-white font-bold text-[#0F3F1D] ring-2 ring-[#2E7D32] ring-inset'
              : '',
            isToday && hasEvents
              ? 'font-bold ring-2 ring-[#0F3F1D] ring-offset-1 ring-offset-white'
              : '',
          ].join(' ');

          const dayContent = <>{date.getDate()}</>;

          return (
            <div
              key={isoDate}
              className="group relative flex justify-center"
              onMouseEnter={hasEvents ? () => setHoveredDate(isoDate) : undefined}
              onMouseLeave={hasEvents ? () => setHoveredDate(null) : undefined}
            >
              {!hasEvents ? (
                <span className={cellClassName}>{dayContent}</span>
              ) : hasMultipleEvents ? (
                <button
                  type="button"
                  aria-expanded={isPopoverOpen}
                  aria-label={`${dayEvents.length} events on ${isoDate}`}
                  onClick={() => setOpenDate((current) => (current === isoDate ? null : isoDate))}
                  className={cellClassName}
                >
                  {dayContent}
                </button>
              ) : (
                <Link
                  href={getEventHref(dayEvents[0])}
                  aria-label={`Open ${dayEvents[0].title}`}
                  className={cellClassName}
                >
                  {dayContent}
                </Link>
              )}

              {hasEvents ? (
                <div
                  className={[
                    'absolute bottom-full z-40 w-[13rem] pb-2 transition-all duration-300 ease-out',
                    'pointer-events-none translate-y-1 opacity-0',
                    'group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100',
                    'group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100',
                    isPopoverOpen ? 'pointer-events-auto translate-y-0 opacity-100' : '',
                    popoverPositionClass,
                  ].join(' ')}
                >
                  <div className="space-y-1 rounded-2xl bg-[#123F1D] p-1.5 text-left text-white shadow-[0_18px_40px_rgba(15,63,29,0.24)]">
                    {dayEvents.map((event) => {
                      const status = getEventStatus(event.date);

                      return (
                        <Link
                          key={event.id}
                          href={getEventHref(event)}
                          className="block rounded-xl p-2 transition hover:bg-white/10 focus:outline-none focus-visible:bg-white/10"
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A1DF0A]">
                            {getEventCategoryLabel(event)} / {status === 'upcoming' ? upcomingLabel : pastLabel}
                          </p>
                          <p className="mt-1 text-xs font-semibold leading-5">{event.title}</p>
                          <p className="mt-1 text-[11px] leading-4 text-white/80">{event.location}</p>
                          <p className="mt-0.5 flex items-center justify-between text-[11px] text-white/80">
                            <span>{event.time}</span>
                            <ArrowRight className="h-3 w-3 text-[#A1DF0A]" />
                          </p>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="mt-auto flex items-center justify-center gap-4 pt-2 text-[10px] font-medium text-[#667085]">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#2E7D32]" aria-hidden="true" />
          {upcomingLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#98A2B3]" aria-hidden="true" />
          {pastLabel}
        </span>
      </div>
      </div>

      {/* Right pane: next upcoming events (only when there is room for it) */}
      <aside className="hidden w-[210px] flex-shrink-0 flex-col rounded-r-[24px] border-l border-[#E2E8D8] bg-white p-4 min-[1360px]:flex min-[1700px]:w-[270px]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#2E7D32]">
          {upcomingLabel}
        </p>
        <h3 className="mt-0.5 text-base font-bold leading-tight text-[#0F3F1D]">{title}</h3>

        {upcomingEvents.length > 0 ? (
          <ul className="mt-3 flex-1 space-y-2">
            {upcomingEvents.map((event) => {
              const { day, month } = getEventDateParts(event.date);
              const isHighlighted = hoveredDate === event.date;

              return (
                <li key={event.id}>
                  <Link
                    href={getEventHref(event)}
                    className={`group/row flex items-center gap-3 rounded-xl p-1.5 transition ${isHighlighted ? 'bg-[#EAF4E3] ring-1 ring-[#2E7D32]/30' : 'hover:bg-[#F1F8F1]'}`}
                  >
                    <span className="flex h-11 w-11 flex-shrink-0 flex-col items-center justify-center rounded-xl bg-[#0F3F1D] text-white">
                      <span className="text-sm font-bold leading-none">{day}</span>
                      <span className="mt-0.5 text-[9px] uppercase leading-none tracking-wider text-[#A1DF0A]">
                        {month}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 block text-xs font-semibold leading-4 text-[#0F3F1D]">
                        {event.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-[#667085]">
                        {event.time}
                      </span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 flex-shrink-0 text-[#2E7D32] transition group-hover/row:translate-x-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 flex-1 text-xs leading-5 text-[#667085]">{emptyMessage}</p>
        )}

        <Link
          href={addLocaleToUrl(EVENTS_ROUTE, locale)}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E7D32] transition hover:text-[#0F3F1D]"
        >
          {viewAllLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </aside>
    </div>
  );
}
