export const CALENDAR_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const CALENDAR_WEEKDAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
}

export function formatMonthYear(year: number, month: number) {
  return `${CALENDAR_MONTHS[month]} ${year}`;
}

export function toLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/** Monday-first grid of days for the given month, padded with neighbouring-month days. */
export function buildCalendarDays(
  year: number,
  month: number,
  minWeeks = 0
): CalendarDay[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const previousMonthLastDay = new Date(year, month, 0);

  const daysFromPreviousMonth = (firstDay.getDay() + 6) % 7;
  const daysInCurrentMonth = lastDay.getDate();
  const trailingDays = (7 - ((daysFromPreviousMonth + daysInCurrentMonth) % 7)) % 7;

  const days: CalendarDay[] = [];

  for (let index = daysFromPreviousMonth; index > 0; index -= 1) {
    days.push({
      date: new Date(year, month - 1, previousMonthLastDay.getDate() - index + 1),
      isCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInCurrentMonth; day += 1) {
    days.push({
      date: new Date(year, month, day),
      isCurrentMonth: true,
    });
  }

  let nextMonthDay = 1;

  for (let day = 1; day <= trailingDays; day += 1) {
    days.push({
      date: new Date(year, month + 1, nextMonthDay),
      isCurrentMonth: false,
    });
    nextMonthDay += 1;
  }

  // Optionally pad to a fixed number of weeks so the grid height never changes
  while (days.length < minWeeks * 7) {
    days.push({
      date: new Date(year, month + 1, nextMonthDay),
      isCurrentMonth: false,
    });
    nextMonthDay += 1;
  }

  return days;
}
