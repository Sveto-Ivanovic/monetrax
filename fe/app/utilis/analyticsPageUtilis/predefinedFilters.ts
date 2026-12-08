import {
  today,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfYear,
  endOfYear,
} from '@internationalized/date';
import { CalendarDate, Time } from '@internationalized/date';

export function preDefinedFilters(tz: string) {
  const t = today(tz);
  const lastMonth = t.subtract({ months: 1 });
  const lastYear = t.subtract({ years: 1 });
  const startTime = new Time(0, 0, 0);
  const endTime = new Time(23, 59, 59);
  return [
    {
      label: 'Today',
      range: { dateFrom: t, dateTo: t, timeFrom: startTime, timeTo: endTime },
    },
    {
      label: 'Yesterday',
      range: {
        dateFrom: t.subtract({ days: 1 }),
        dateTo: t.subtract({ days: 1 }),
        timeFrom: startTime,
        timeTo: endTime,
      },
    },
    {
      label: 'Last 30 days',
      range: {
        dateFrom: t.subtract({ days: 29 }),
        dateTo: t,
        timeFrom: startTime,
        timeTo: endTime,
      },
    },
    {
      label: 'This week',
      range: {
        dateFrom: startOfWeek(t, 'en-GB'),
        dateTo: endOfWeek(t, 'en-GB'),
        timeFrom: startTime,
        timeTo: endTime,
      },
    },
    {
      label: 'This month',
      range: {
        dateFrom: startOfMonth(t),
        dateTo: endOfMonth(t),
        timeFrom: startTime,
        timeTo: endTime,
      },
    },
    {
      label: 'Last month',
      range: {
        dateFrom: startOfMonth(lastMonth),
        dateTo: endOfMonth(lastMonth),
        timeFrom: startTime,
        timeTo: endTime,
      },
    },
    {
      label: 'Last 3 months',
      range: {
        dateFrom: t.subtract({ months: 3 }),
        dateTo: t,
        timeFrom: startTime,
        timeTo: endTime,
      },
    },

    {
      label: 'Last 6 months',
      range: {
        dateFrom: t.subtract({ months: 6 }),
        dateTo: t,
        timeFrom: startTime,
        timeTo: endTime,
      },
    },
    {
      label: 'This year',
      range: {
        dateFrom: startOfYear(t),
        dateTo: endOfYear(t),
        timeFrom: startTime,
        timeTo: endTime,
      },
    },
    {
      label: 'Last year',
      range: {
        dateFrom: startOfYear(lastYear),
        dateTo: endOfYear(lastYear),
        timeFrom: startTime,
        timeTo: endTime,
      },
    },
    {
      label: 'Last 2 years',
      range: {
        dateFrom: startOfYear(t.subtract({ years: 1 })),
        dateTo: endOfYear(t),
        timeFrom: startTime,
        timeTo: endTime,
      },
    },

    {
      label: 'Last 5 years',
      range: {
        dateFrom: startOfYear(t.subtract({ years: 4 })),
        dateTo: endOfYear(t),
        timeFrom: startTime,
        timeTo: endTime,
      },
    },
    {
      label: 'Last 10 years',
      range: {
        dateFrom: startOfYear(t.subtract({ years: 9 })),
        dateTo: endOfYear(t),
        timeFrom: startTime,
        timeTo: endTime,
      },
    },
  ];
}
