import type { CollectionEntry } from 'astro:content';

export type EventDateValue = string | Date;

export interface EventDataLike {
  id?: string;
  slug?: string;
  title?: string;
  teaser?: string;
  description?: string;
  body?: string;
  series?: string;
  rhythm?: string;
  date?: EventDateValue | null;
  dates?: EventDateValue[] | null;
  startTime?: string | null;
  endTime?: string | null;
  location?: string;
}

export type EventLike =
  | EventDataLike
  | {
      id?: string;
      slug?: string;
      body?: string;
      data: EventDataLike;
    };

export type NormalizedEvent = CollectionEntry<'events'>['data'] & {
  id: string;
  slug: string;
  description?: string;
};

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  allDay?: boolean;
  url: string;
  classNames?: string[];
  extendedProps?: {
    eventId?: string;
    viewScope?: 'month-list' | 'week';
  };
}

export type EventsPageView = 'all' | 'month' | 'week' | 'year';
export type FullCalendarViewType = 'dayGridMonth' | 'timeGridWeek' | 'listYear';

/** Resolves the /events view mode from query params (?view=...) or legacy hash (#kalender). */
export function resolveEventsPageView(
  viewParam?: string | null,
  hash?: string | null
): EventsPageView {
  const view = (viewParam || '').trim().toLowerCase();
  if (view === 'month' || view === 'calendar') return 'month';
  if (view === 'week') return 'week';
  if (view === 'year') return 'year';
  if (view === 'all' || view === 'cards' || view === 'overview') return 'all';

  const h = (hash || '').trim().toLowerCase();
  if (h === '#kalender' || h === '#calendar') return 'month';
  return 'all';
}

/** Maps a calendar page view mode to its FullCalendar view identifier. */
export function toFullCalendarView(view: Exclude<EventsPageView, 'all'>): FullCalendarViewType {
  if (view === 'week') return 'timeGridWeek';
  if (view === 'year') return 'listYear';
  return 'dayGridMonth';
}

/** Filters expanded calendar events to those matching the allowed source event IDs. */
export function filterCalendarEventsByIds(
  events: CalendarEvent[],
  visibleIds: ReadonlySet<string> | null
): CalendarEvent[] {
  if (visibleIds === null) return events;
  return events.filter((ev) => {
    const id = ev.extendedProps?.eventId;
    return typeof id === 'string' && visibleIds.has(id);
  });
}

/** Keeps all calendar events visible and marks non-matching ones as filtered out. */
export function dimCalendarEventsByIds(
  events: CalendarEvent[],
  visibleIds: ReadonlySet<string> | null
): CalendarEvent[] {
  if (visibleIds === null) return events;
  return events.map((ev) => {
    const id = ev.extendedProps?.eventId;
    if (typeof id === 'string' && visibleIds.has(id)) return ev;
    return {
      ...ev,
      classNames: [...(ev.classNames || []), 'fc-event-filtered-out'],
    };
  });
}

export interface CalendarSourceEvent {
  id: string;
  title: string;
  dates?: EventDateValue[] | null;
  startTime?: string | null;
  endTime?: string | null;
}

function toIsoDateString(d: EventDateValue): string {
  if (typeof d === 'string') return d.split('T')[0];
  if (d instanceof Date) return d.toISOString().split('T')[0];
  return String(d).split('T')[0];
}

function toLocalIsoDate(d: Date): string {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

/** Adds whole calendar days to a YYYY-MM-DD string safely at local noon. */
export function addDaysToIsoDate(isoDate: string, days: number): string {
  const dt = parseDateSafe(isoDate);
  dt.setDate(dt.getDate() + days);
  return toLocalIsoDate(dt);
}

/** Deduplicates, sorts, and groups consecutive YYYY-MM-DD dates into contiguous runs. */
export function groupConsecutiveDateStrings(dates: string[]): string[][] {
  const unique = [...new Set(dates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
  if (unique.length === 0) return [];

  const runs: string[][] = [[unique[0]]];
  for (let i = 1; i < unique.length; i++) {
    const currentRun = runs[runs.length - 1];
    const prev = currentRun[currentRun.length - 1];
    if (unique[i] === addDaysToIsoDate(prev, 1)) {
      currentRun.push(unique[i]);
    } else {
      runs.push([unique[i]]);
    }
  }
  return runs;
}

function buildTimedCalendarEvent(
  ev: CalendarSourceEvent,
  dStr: string,
  tStart: ParsedTimePoint,
  tEnd: ParsedTimePoint | undefined,
  viewScope?: 'month-list' | 'week'
): CalendarEvent {
  const start = `${dStr}T${tStart.hhmm}:00`;
  let end: string | undefined;
  if (tEnd) {
    let endDayStr = dStr;
    if (tEnd.h * 60 + tEnd.m <= tStart.h * 60 + tStart.m) {
      endDayStr = addDaysToIsoDate(dStr, 1);
    }
    end = `${endDayStr}T${tEnd.hhmm}:00`;
  }
  return {
    id: viewScope ? `${ev.id}-${dStr}-${viewScope}` : `${ev.id}-${dStr}`,
    title: ev.title,
    start,
    ...(end ? { end } : {}),
    url: `/events/${ev.id}`,
    extendedProps: {
      eventId: ev.id,
      ...(viewScope ? { viewScope } : {}),
    },
  };
}

/**
 * Expands event entries into FullCalendar events:
 * - Single-day runs become one timed (or all-day) event.
 * - Multi-day untimed runs become one spanning all-day event (all views).
 * - Multi-day timed runs become one spanning all-day event for month/year list
 *   plus per-day timed events for week view.
 */
export function buildCalendarEvents(events: CalendarSourceEvent[]): CalendarEvent[] {
  const calendarEvents: CalendarEvent[] = [];

  for (const ev of events) {
    const rawDates = Array.isArray(ev.dates) ? ev.dates.map(toIsoDateString) : [];
    const runs = groupConsecutiveDateStrings(rawDates);
    const { start: tStart, end: tEnd } = parseEventTimeRange(ev.startTime, ev.endTime);

    for (const run of runs) {
      if (run.length === 1) {
        const dStr = run[0];
        if (tStart) {
          calendarEvents.push(buildTimedCalendarEvent(ev, dStr, tStart, tEnd));
        } else {
          calendarEvents.push({
            id: `${ev.id}-${dStr}`,
            title: ev.title,
            start: dStr,
            allDay: true,
            url: `/events/${ev.id}`,
            extendedProps: { eventId: ev.id },
          });
        }
        continue;
      }

      const first = run[0];
      const endExcl = addDaysToIsoDate(run[run.length - 1], 1);

      if (!tStart) {
        calendarEvents.push({
          id: `${ev.id}-${first}`,
          title: ev.title,
          start: first,
          end: endExcl,
          allDay: true,
          url: `/events/${ev.id}`,
          extendedProps: { eventId: ev.id },
        });
      } else {
        calendarEvents.push({
          id: `${ev.id}-${first}-span`,
          title: ev.title,
          start: first,
          end: endExcl,
          allDay: true,
          url: `/events/${ev.id}`,
          extendedProps: { eventId: ev.id, viewScope: 'month-list' },
        });
        for (const dStr of run) {
          calendarEvents.push(buildTimedCalendarEvent(ev, dStr, tStart, tEnd, 'week'));
        }
      }
    }
  }

  return calendarEvents;
}

/**
 * Computes compact slotMinTime/slotMaxTime for week view with 1 hour padding
 * around the earliest/latest timed event in [weekStart, weekEnd).
 */
export function computeWeekTimeBounds(
  events: CalendarEvent[],
  weekStart: Date,
  weekEnd: Date
): { slotMinTime: string; slotMaxTime: string } {
  const startIso = toLocalIsoDate(weekStart);
  const endIso = toLocalIsoDate(weekEnd);

  let earliest = Number.POSITIVE_INFINITY;
  let latest = Number.NEGATIVE_INFINITY;

  for (const ev of events) {
    if (ev.allDay || !ev.start.includes('T')) continue;
    const evDate = ev.start.slice(0, 10);
    if (evDate < startIso || evDate >= endIso) continue;

    const startTime = parseTimePoint(ev.start.slice(11, 16));
    if (!startTime) continue;

    const startHour = startTime.h + startTime.m / 60;
    let endHour = startHour + 2;
    if (ev.end && ev.end.includes('T')) {
      const evEndDate = ev.end.slice(0, 10);
      if (evEndDate > evDate) {
        endHour = 24;
      } else {
        const endTime = parseTimePoint(ev.end.slice(11, 16));
        if (endTime) {
          endHour = endTime.h + endTime.m / 60;
        }
      }
    }

    earliest = Math.min(earliest, Math.floor(startHour));
    latest = Math.max(latest, Math.ceil(endHour));
  }

  if (!Number.isFinite(earliest) || !Number.isFinite(latest)) {
    return { slotMinTime: '09:00:00', slotMaxTime: '18:00:00' };
  }

  let minH = Math.max(0, earliest - 1);
  let maxH = Math.min(24, latest + 1);
  if (maxH - minH < 4) {
    maxH = Math.min(24, minH + 4);
    minH = Math.max(0, maxH - 4);
  }

  return {
    slotMinTime: `${String(minH).padStart(2, '0')}:00:00`,
    slotMaxTime: `${String(maxH).padStart(2, '0')}:00:00`,
  };
}

/** Finds the soonest upcoming (or currently ongoing) calendar event. */
export function findNextUpcomingCalendarEvent(
  events: CalendarEvent[],
  now: Date = new Date()
): { date: string; title: string; url: string; label: string } | null {
  const todayIso = toLocalIsoDate(now);
  let best: { date: string; title: string; url: string } | null = null;

  for (const ev of events) {
    if (ev.extendedProps?.viewScope === 'week') continue;
    const startDate = ev.start.slice(0, 10);
    const endDate = ev.end ? ev.end.slice(0, 10) : '';

    let candidateDate: string | null = null;
    if (startDate >= todayIso) {
      candidateDate = startDate;
    } else if (endDate && endDate > todayIso) {
      candidateDate = todayIso;
    }

    if (!candidateDate) continue;
    if (!best || candidateDate < best.date) {
      best = { date: candidateDate, title: ev.title, url: ev.url };
    }
  }

  if (!best) return null;

  const label = parseDateSafe(best.date).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'short',
  });
  return { ...best, label };
}

/** Returns true if at least one calendar event overlaps [rangeStart, rangeEnd). */
export function hasCalendarEventsInRange(
  events: CalendarEvent[],
  rangeStart: Date,
  rangeEnd: Date
): boolean {
  const startIso = toLocalIsoDate(rangeStart);
  const endIso = toLocalIsoDate(rangeEnd);

  for (const ev of events) {
    const evStart = ev.start.slice(0, 10);
    let evEndExcl: string;
    if (ev.end && ev.end.includes('T')) {
      const endDatePart = ev.end.slice(0, 10);
      const endTimePart = ev.end.slice(11, 16);
      evEndExcl =
        endDatePart > evStart && endTimePart !== '00:00'
          ? addDaysToIsoDate(endDatePart, 1)
          : addDaysToIsoDate(evStart, 1);
    } else if (ev.end) {
      evEndExcl = ev.end.slice(0, 10);
    } else {
      evEndExcl = addDaysToIsoDate(evStart, 1);
    }

    if (evStart < endIso && evEndExcl > startIso) {
      return true;
    }
  }

  return false;
}

function unwrapEventData(ev: EventLike | null | undefined): EventDataLike | undefined {
  if (!ev) return undefined;
  return 'data' in ev && ev.data ? ev.data : (ev as EventDataLike);
}

function getEventId(ev: EventLike): string {
  return ev.id || ev.slug || '';
}

export interface SeriesInfo {
  editionNumber: number | null;
  years: number[];
  seriesEvents: Array<{
    id: string;
    title: string;
    date: string | null;
    series?: string;
  }>;
}

export interface ParsedEventDate {
  iso: string;
  timestamp: number;
  day: string;
  month: string;
  year: string;
  weekday: string;
  formatted: string;
  time: string;
  isUpcoming: boolean;
  icsUrl: string;
}

/**
 * Safely parses a Date or date string (YYYY-MM-DD or ISO) into a local Date instance
 * anchored at noon (12:00:00) to prevent any timezone-induced day shifts.
 */
export function parseDateSafe(d: string | Date | unknown): Date {
  if (d instanceof Date) {
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12, 0, 0);
  }
  const s = String(d || '').trim();
  const dateOnlyMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnlyMatch) {
    const year = parseInt(dateOnlyMatch[1], 10);
    const month = parseInt(dateOnlyMatch[2], 10) - 1;
    const day = parseInt(dateOnlyMatch[3], 10);
    return new Date(year, month, day, 12, 0, 0);
  }
  return new Date(s);
}

/**
 * Resolves the primary date for an event (YYYY-MM-DD):
 * Uses the first date in `dates` array, or fallback to single `date`.
 */
export function getEventPrimaryDate(ev: EventLike | null | undefined): string | null {
  const data = unwrapEventData(ev);
  const dates = (ev as EventDataLike | null | undefined)?.dates || data?.dates;
  if (Array.isArray(dates) && dates.length > 0) {
    const first = dates[0];
    return typeof first === 'string'
      ? first.split('T')[0]
      : first instanceof Date
        ? first.toISOString().split('T')[0]
        : String(first).split('T')[0];
  }
  const single = (ev as EventDataLike | null | undefined)?.date || data?.date;
  if (single) {
    return typeof single === 'string'
      ? single.split('T')[0]
      : single instanceof Date
        ? single.toISOString().split('T')[0]
        : String(single).split('T')[0];
  }
  return null;
}

/**
 * Returns effective date for sorting/calendar:
 * For recurring events or series with upcoming dates, finds the nearest upcoming date (>= today).
 * Otherwise falls back to the primary (first) date or latest date.
 */
export function getEffectiveEventDate(
  ev: EventLike | null | undefined,
  now: Date = new Date()
): string | null {
  const data = unwrapEventData(ev);
  const dates = (ev as EventDataLike | null | undefined)?.dates || data?.dates;
  if (Array.isArray(dates) && dates.length > 0) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const sorted = [...dates]
      .map((d) =>
        typeof d === 'string'
          ? d.split('T')[0]
          : d instanceof Date
            ? d.toISOString().split('T')[0]
            : String(d).split('T')[0]
      )
      .sort();
    const upcoming = sorted.find((d) => parseDateSafe(d).getTime() >= today.getTime());
    return upcoming || sorted[0];
  }
  return getEventPrimaryDate(ev);
}

/**
 * Derives day and month badges from event dates:
 * - day: "14" or "—"
 * - month: "MÄR" or "TERM"
 */
export function getEventDayMonth(
  ev: EventLike | null | undefined,
  now: Date = new Date()
): { day: string; month: string; year?: string } {
  const dateStr = getEffectiveEventDate(ev, now) || getEventPrimaryDate(ev);
  if (!dateStr) return { day: '—', month: 'TERM' };
  const d = parseDateSafe(dateStr);
  if (isNaN(d.getTime())) return { day: '—', month: 'TERM' };
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('de-DE', { month: 'short' }).replace('.', '').toUpperCase();
  const year = d.getFullYear() !== now.getFullYear() ? String(d.getFullYear()) : undefined;
  return year ? { day, month, year } : { day, month };
}

/**
 * Checks whether an event has an effective date today or in the future.
 */
export function isEventUpcoming(ev: EventLike | null | undefined, now: Date = new Date()): boolean {
  if (!ev) return false;
  const eff = getEffectiveEventDate(ev, now);
  if (!eff) return false;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const d = parseDateSafe(eff);
  return !isNaN(d.getTime()) && d.getTime() >= today.getTime();
}

/**
 * Splits events into upcoming (sorted soonest first) and past (sorted newest first).
 */
export function splitUpcomingAndPastEvents<T extends EventLike>(
  events: T[],
  now: Date = new Date()
): { upcoming: T[]; past: T[] } {
  const upcoming: Array<{ ev: T; time: number }> = [];
  const past: Array<{ ev: T; time: number }> = [];

  for (const ev of events) {
    const eff = getEffectiveEventDate(ev, now);
    const parsed = eff ? parseDateSafe(eff).getTime() : 0;
    const time = Number.isNaN(parsed) ? 0 : parsed;
    if (isEventUpcoming(ev, now)) {
      upcoming.push({ ev, time });
    } else {
      past.push({ ev, time });
    }
  }

  upcoming.sort((a, b) => a.time - b.time);
  past.sort((a, b) => b.time - a.time);

  return {
    upcoming: upcoming.map((item) => item.ev),
    past: past.map((item) => item.ev),
  };
}

/**
 * Selects up to two events for the homepage "Termine" section:
 * Slot 1 always shows the earliest upcoming regular meeting (or falls back in input order),
 * and Slot 2 shows an active upcoming highlight event or the other regular meeting.
 */
export function selectHomeMeetupEvents<T extends EventLike>(
  regularEvents: Array<T | undefined>,
  highlight?: T,
  now: Date = new Date()
): T[] {
  const activeHighlight = highlight && isEventUpcoming(highlight, now) ? highlight : undefined;

  const orderedRegular = regularEvents
    .filter((ev): ev is T => Boolean(ev && ev !== activeHighlight))
    .map((ev, index) => {
      const upcoming = isEventUpcoming(ev, now);
      const eff = upcoming ? getEffectiveEventDate(ev, now) : null;
      const time = eff ? parseDateSafe(eff).getTime() : Number.POSITIVE_INFINITY;
      return { ev, index, upcoming, time };
    })
    .sort((a, b) => {
      if (a.upcoming !== b.upcoming) return a.upcoming ? -1 : 1;
      if (a.time !== b.time) return a.time - b.time;
      return a.index - b.index;
    })
    .map((item) => item.ev);

  if (activeHighlight) {
    return orderedRegular[0] ? [orderedRegular[0], activeHighlight] : [activeHighlight];
  }
  return orderedRegular;
}

/**
 * Formats event dates into a human-readable German string:
 * - Single date: "26. Juli 2026"
 * - Multi-day same month: "14. – 15. März 2026"
 * - Multi-day different months: "31. März – 02. April 2026"
 * - Recurring with rhythm: "Jeden 2. Dienstag im Monat ab 19:00 Uhr"
 * - Empty: fallback or "Termin folgt"
 */
export function formatEventDates(ev: EventLike | null | undefined, fallback?: string): string {
  const data = unwrapEventData(ev);
  const dates = (ev as EventDataLike | null | undefined)?.dates || data?.dates;
  const rhythm = (ev as EventDataLike | null | undefined)?.rhythm || data?.rhythm;

  if (!dates || !Array.isArray(dates) || dates.length === 0) {
    return rhythm || fallback || 'Termin folgt';
  }

  const parsed = dates
    .map((d) => parseDateSafe(d))
    .filter((d: Date) => !isNaN(d.getTime()))
    .sort((a: Date, b: Date) => a.getTime() - b.getTime());

  if (parsed.length === 0) {
    return rhythm || fallback || 'Termin folgt';
  }

  if (parsed.length === 1) {
    return parsed[0].toLocaleDateString('de-DE', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }

  // If recurring event with a rhythm and multiple dates
  if (rhythm && parsed.length > 2) {
    return rhythm;
  }

  // Multi-day event (e.g. 2-3 consecutive days)
  const dStart = parsed[0];
  const dEnd = parsed[parsed.length - 1];

  const sameYear = dStart.getFullYear() === dEnd.getFullYear();
  const sameMonth = sameYear && dStart.getMonth() === dEnd.getMonth();

  if (sameMonth) {
    const monthYear = dStart.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
    return `${String(dStart.getDate()).padStart(2, '0')}. – ${String(dEnd.getDate()).padStart(2, '0')}. ${monthYear}`;
  }

  if (sameYear) {
    const startStr = `${String(dStart.getDate()).padStart(2, '0')}. ${dStart.toLocaleDateString('de-DE', { month: 'short' })}`;
    const endStr = `${String(dEnd.getDate()).padStart(2, '0')}. ${dEnd.toLocaleDateString('de-DE', { month: 'short', year: 'numeric' })}`;
    return `${startStr} – ${endStr}`;
  }

  const startStr = dStart.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const endStr = dEnd.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return `${startStr} – ${endStr}`;
}

/**
 * Escapes characters for RFC 5545 iCalendar values.
 */
function escapeIcsText(str: string): string {
  if (!str) return '';
  return str
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, ' ');
}

function buildIcsDescription(text: string, url?: string): string {
  const cleanText = escapeIcsText(text.trim());
  const cleanUrl = (url || '').trim();
  if (!cleanUrl) return cleanText;
  const linkLine = `Mehr Infos: ${escapeIcsText(cleanUrl)}`;
  return cleanText ? `${cleanText}\\n\\n${linkLine}` : linkLine;
}

export interface ParsedTimePoint {
  h: number;
  m: number;
  hhmm: string;
}

export interface ParsedTimeRange {
  start?: ParsedTimePoint;
  end?: ParsedTimePoint;
}

function parseTimePoint(timeStr?: string | null): ParsedTimePoint | undefined {
  const match = (timeStr || '').match(/(\d{1,2}):(\d{2})/);
  if (!match) return undefined;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (h < 0 || h > 23 || m < 0 || m > 59) return undefined;
  return {
    h,
    m,
    hhmm: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
  };
}

/**
 * Formats structured start/end times for display, falling back to "TBA".
 */
export function formatEventTime(startTime?: string | null, endTime?: string | null): string {
  const start = typeof startTime === 'string' ? startTime.trim() : '';
  const end = typeof endTime === 'string' ? endTime.trim() : '';
  if (!start || start.toUpperCase() === 'TBA') return 'TBA';
  if (end && end.toUpperCase() !== 'TBA') return `${start} – ${end}`;
  return start.includes('Uhr') ? start : `${start} Uhr`;
}

/** Hides placeholder "TBA" / "Uhrzeit folgt" times for past events. */
export function getDisplayEventTime(
  time: string | null | undefined,
  isUpcoming: boolean
): string | undefined {
  const trimmed = (time || '').trim();
  if (!trimmed || /^(tba|uhrzeit folgt)$/i.test(trimmed)) {
    return isUpcoming ? trimmed || 'TBA' : undefined;
  }
  return trimmed;
}

/**
 * Extracts structured start and end times from `startTime` and `endTime`.
 */
export function parseEventTimeRange(
  startTime?: string | null,
  endTime?: string | null
): ParsedTimeRange {
  return {
    start: parseTimePoint(startTime),
    end: parseTimePoint(endTime),
  };
}

/**
 * Generates an RFC 5545 compliant data:text/calendar download URL.
 */
export function createIcsDownload(
  title: string,
  desc: string,
  location: string,
  dateStr: string,
  startTime = '19:00',
  endTime?: string | null,
  url?: string
): string {
  const cleanDate = dateStr.replace(/[^0-9]/g, '').slice(0, 8);
  const { start, end } = parseEventTimeRange(startTime, endTime);
  const startH = start ? start.h : 19;
  const startM = start ? start.m : 0;

  const year = parseInt(cleanDate.slice(0, 4), 10) || new Date().getFullYear();
  const month = (parseInt(cleanDate.slice(4, 6), 10) || 1) - 1;
  const day = parseInt(cleanDate.slice(6, 8), 10) || 1;

  const startDate = new Date(year, month, day, startH, startM, 0);
  let endDate: Date;
  if (end) {
    endDate = new Date(year, month, day, end.h, end.m, 0);
    if (endDate.getTime() <= startDate.getTime()) {
      endDate.setDate(endDate.getDate() + 1);
    }
  } else {
    endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000); // 2 hours default
  }

  const formatIcsDate = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dt = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${y}${m}${dt}T${h}${min}00`;
  };

  const dtStart = formatIcsDate(startDate);
  const dtEnd = formatIcsDate(endDate);

  const safeUid = `${cleanDate}-${(title || 'event').replace(/[^a-zA-Z0-9]/g, '')}@ok-lab-karlsruhe.de`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OK Lab Karlsruhe//Events//DE',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${safeUid}`,
    `DTSTAMP:${cleanDate}T000000Z`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${buildIcsDescription(desc, url)}`,
    `LOCATION:${escapeIcsText(location)}`,
    ...(url?.trim() ? [`URL:${url.trim()}`] : []),
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

const ICS_TEXT_ENCODER = new TextEncoder();

const EUROPE_BERLIN_VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  'TZID:Europe/Berlin',
  'X-LIC-LOCATION:Europe/Berlin',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'TZNAME:CEST',
  'DTSTART:19700329T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'TZNAME:CET',
  'DTSTART:19701025T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
];

// Folds lines at 75 UTF-8 octets per RFC 5545 §3.1 without splitting multi-byte chars.
function foldIcsLine(line: string): string {
  if (ICS_TEXT_ENCODER.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let bytes = 0;
  for (const char of line) {
    const charBytes = ICS_TEXT_ENCODER.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes + charBytes > limit && current) {
      parts.push(current);
      current = char;
      bytes = charBytes;
    } else {
      current += char;
      bytes += charBytes;
    }
  }
  if (current) parts.push(current);
  return parts.join('\r\n ');
}

function formatIcsUtcTimestamp(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

/**
 * Generates an RFC 5545 iCalendar feed for subscribing to all website events.
 */
export function buildEventsIcsFeed(
  events: EventLike[],
  siteUrl = 'https://ok-lab-karlsruhe.de',
  now: Date = new Date()
): string {
  const origin = siteUrl.replace(/\/$/, '');
  const dtstamp = formatIcsUtcTimestamp(now);
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const toYmd = (iso: string) => iso.replace(/-/g, '');
  const entries: Array<{ sortKey: string; uid: string; lines: string[] }> = [];

  for (const ev of events) {
    const id = getEventId(ev);
    const data = unwrapEventData(ev);
    if (!id || !data) continue;

    const rawDates =
      Array.isArray(data.dates) && data.dates.length > 0
        ? data.dates
        : data.date
          ? [data.date]
          : [];
    const runs = groupConsecutiveDateStrings(rawDates.map(toIsoDateString));
    if (runs.length === 0) continue;

    const title = (data.title || id).trim();
    const teaser = (data.teaser || '').trim();
    const location = (data.location || '').trim();
    const { start: tStart, end: tEnd } = parseEventTimeRange(data.startTime, data.endTime);
    const eventUrl = `${origin}/events/${id}`;

    const pushEntry = (sortKey: string, uid: string, dtStartLine: string, dtEndLine: string) => {
      const lines = [
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${dtstamp}`,
        dtStartLine,
        dtEndLine,
        `SUMMARY:${escapeIcsText(title)}`,
        `DESCRIPTION:${buildIcsDescription(teaser, eventUrl)}`,
        ...(location ? [`LOCATION:${escapeIcsText(location)}`] : []),
        `URL:${eventUrl}`,
        'STATUS:CONFIRMED',
        'END:VEVENT',
      ];
      entries.push({ sortKey, uid, lines });
    };

    for (const run of runs) {
      if (!tStart) {
        const first = run[0];
        const endExcl = addDaysToIsoDate(run[run.length - 1], 1);
        pushEntry(
          `${first}T000000`,
          `${id}-${first}@ok-lab-karlsruhe.de`,
          `DTSTART;VALUE=DATE:${toYmd(first)}`,
          `DTEND;VALUE=DATE:${toYmd(endExcl)}`
        );
        continue;
      }

      const startMinutes = tStart.h * 60 + tStart.m;
      const startHhmm = `${pad2(tStart.h)}${pad2(tStart.m)}`;

      for (const isoDate of run) {
        let endIsoDate = isoDate;
        let endHhmm: string;
        if (tEnd) {
          if (tEnd.h * 60 + tEnd.m <= startMinutes) {
            endIsoDate = addDaysToIsoDate(isoDate, 1);
          }
          endHhmm = `${pad2(tEnd.h)}${pad2(tEnd.m)}`;
        } else {
          const totalEnd = startMinutes + 120;
          if (totalEnd >= 1440) {
            endIsoDate = addDaysToIsoDate(isoDate, 1);
          }
          const wrapped = totalEnd % 1440;
          endHhmm = `${pad2(Math.floor(wrapped / 60))}${pad2(wrapped % 60)}`;
        }

        pushEntry(
          `${isoDate}T${startHhmm}00`,
          `${id}-${isoDate}@ok-lab-karlsruhe.de`,
          `DTSTART;TZID=Europe/Berlin:${toYmd(isoDate)}T${startHhmm}00`,
          `DTEND;TZID=Europe/Berlin:${toYmd(endIsoDate)}T${endHhmm}00`
        );
      }
    }
  }

  entries.sort((a, b) => a.sortKey.localeCompare(b.sortKey) || a.uid.localeCompare(b.uid));

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OK Lab Karlsruhe//Events//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'NAME:OK Lab Karlsruhe',
    'X-WR-CALNAME:OK Lab Karlsruhe',
    'X-WR-TIMEZONE:Europe/Berlin',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
    'X-PUBLISHED-TTL:PT12H',
    ...EUROPE_BERLIN_VTIMEZONE,
    ...entries.flatMap((e) => e.lines),
    'END:VCALENDAR',
  ];

  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

/**
 * Parses upcoming & past dates with calendar links for recurring event cards or detail pages.
 */
export function parseEventDatesList(
  ev: EventLike | null | undefined,
  siteUrl = 'https://ok-lab-karlsruhe.de'
): ParsedEventDate[] {
  if (!ev) return [];
  const id = getEventId(ev);
  const eventUrl = id ? `${siteUrl.replace(/\/$/, '')}/events/${id}` : undefined;
  const data = unwrapEventData(ev);
  const flat = ev as EventDataLike;
  const rawList: EventDateValue[] =
    Array.isArray(flat.dates) && flat.dates.length > 0
      ? flat.dates
      : Array.isArray(data?.dates) && data.dates.length > 0
        ? data.dates
        : flat.date || data?.date
          ? [(flat.date || data?.date)!]
          : [];

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const title = flat.title || data?.title || 'Event';
  const desc = flat.teaser || data?.teaser || flat.description || ev.body || '';
  const location = flat.location || data?.location || '';
  const startTime = flat.startTime ?? data?.startTime;
  const endTime = flat.endTime ?? data?.endTime;
  const time = formatEventTime(startTime, endTime);

  return rawList.map((d) => {
    const dStr =
      typeof d === 'string'
        ? d.split('T')[0]
        : d instanceof Date
          ? d.toISOString().split('T')[0]
          : String(d).split('T')[0];
    const [year, month, day] = dStr.split('-');
    const dateInst = parseDateSafe(dStr);
    const monthLabel = dateInst
      .toLocaleString('de-DE', { month: 'short' })
      .replace('.', '')
      .toUpperCase();
    const weekday = dateInst.toLocaleDateString('de-DE', { weekday: 'long' });
    const formatted = `${day}.${month}.${year}`;
    const timestamp = dateInst.getTime();

    return {
      iso: dStr,
      timestamp,
      day,
      month: monthLabel,
      year,
      weekday,
      formatted,
      time,
      isUpcoming: timestamp >= todayMidnight,
      icsUrl: createIcsDownload(
        title,
        desc,
        location,
        dStr,
        startTime ?? undefined,
        endTime,
        eventUrl
      ),
    };
  });
}

/**
 * Utility to get series metadata for an event from a list of events.
 */
export function getSeriesInfo(eventId: string, allEvents: EventLike[]): SeriesInfo | null {
  const event = allEvents.find((e) => getEventId(e) === eventId);
  if (!event) return null;

  const seriesKey = unwrapEventData(event)?.series;
  if (!seriesKey) return null;

  const seriesEvents = allEvents
    .filter((e) => {
      const s = unwrapEventData(e)?.series;
      const d = getEventPrimaryDate(e);
      return s === seriesKey && d;
    })
    .sort((a, b) => {
      const dateA = parseDateSafe(getEventPrimaryDate(a) || 0).getTime();
      const dateB = parseDateSafe(getEventPrimaryDate(b) || 0).getTime();
      return dateB - dateA;
    });

  if (seriesEvents.length === 0) return null;

  const currentIndex = seriesEvents.findIndex((e) => getEventId(e) === eventId);
  if (currentIndex === -1) return null;

  const years = [
    ...new Set(seriesEvents.map((e) => parseDateSafe(getEventPrimaryDate(e) || 0).getFullYear())),
  ];
  const editionNumber = seriesEvents.length - currentIndex;

  return {
    editionNumber: editionNumber > 0 ? editionNumber : null,
    years: years,
    seriesEvents: seriesEvents.map((e) => {
      const data = unwrapEventData(e);
      return {
        id: e.slug || e.id || '',
        title: data?.title || '',
        date: getEventPrimaryDate(e),
        series: data?.series,
      };
    }),
  };
}
