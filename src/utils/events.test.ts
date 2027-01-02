import { describe, it, expect } from 'vitest';
import {
  parseDateSafe,
  formatEventDates,
  createIcsDownload,
  buildEventsIcsFeed,
  getSeriesInfo,
  getEventPrimaryDate,
  getEffectiveEventDate,
  getEventDayMonth,
  isEventUpcoming,
  splitUpcomingAndPastEvents,
  selectHomeMeetupEvents,
  parseEventDatesList,
  formatEventTime,
  getDisplayEventTime,
  parseEventTimeRange,
  addDaysToIsoDate,
  groupConsecutiveDateStrings,
  buildCalendarEvents,
  computeWeekTimeBounds,
  hasCalendarEventsInRange,
  findNextUpcomingCalendarEvent,
  resolveEventsPageView,
  toFullCalendarView,
  filterCalendarEventsByIds,
  dimCalendarEventsByIds,
} from './events';

describe('events utils', () => {
  describe('parseDateSafe', () => {
    it('anchors date-only string at noon so day does not shift', () => {
      const d = parseDateSafe('2026-03-14');
      expect(d.getFullYear()).toBe(2026);
      expect(d.getMonth()).toBe(2); // 0-indexed: March
      expect(d.getDate()).toBe(14);
      expect(d.getHours()).toBe(12);
    });

    it('anchors UTC Date instance at local noon so day does not shift', () => {
      const dUtc = new Date(Date.UTC(2026, 2, 14, 0, 0, 0));
      const d = parseDateSafe(dUtc);
      expect(d.getFullYear()).toBe(2026);
      expect(d.getMonth()).toBe(2);
      expect(d.getDate()).toBe(14);
      expect(d.getHours()).toBe(12);
    });
  });

  describe('getEventPrimaryDate', () => {
    it('returns first date from dates array', () => {
      expect(getEventPrimaryDate({ dates: ['2026-03-14', '2026-03-15'] })).toBe('2026-03-14');
    });

    it('falls back to single date field', () => {
      expect(getEventPrimaryDate({ date: '2026-05-20' })).toBe('2026-05-20');
    });

    it('returns null if no dates available', () => {
      expect(getEventPrimaryDate({})).toBeNull();
    });
  });

  describe('formatEventDates', () => {
    it('formats single date in German format', () => {
      const ev = { dates: ['2026-07-26'] };
      expect(formatEventDates(ev)).toBe('26. Juli 2026');
    });

    it('formats multi-day event in same month', () => {
      const ev = { dates: ['2026-03-14', '2026-03-15'] };
      expect(formatEventDates(ev)).toBe('14. – 15. März 2026');
    });

    it('formats multi-day event spanning different months in same year', () => {
      const ev = { dates: ['2026-03-31', '2026-04-02'] };
      expect(formatEventDates(ev)).toBe('31. Mär – 02. Apr. 2026');
    });

    it('returns rhythm if multiple dates and rhythm defined', () => {
      const ev = {
        dates: ['2026-01-10', '2026-02-10', '2026-03-10'],
        rhythm: 'Jeden 2. Dienstag im Monat',
      };
      expect(formatEventDates(ev)).toBe('Jeden 2. Dienstag im Monat');
    });

    it('returns fallback or "Termin folgt" if dates are empty', () => {
      expect(formatEventDates({})).toBe('Termin folgt');
      expect(formatEventDates({}, 'Bald verfügbar')).toBe('Bald verfügbar');
    });
  });

  describe('createIcsDownload', () => {
    it('generates a valid data:text/calendar URI with explicit end time when provided', () => {
      const icsUri = createIcsDownload(
        'Radverkehr Workshop',
        'Offener Workshop',
        'Kaiserstraße 97',
        '2026-06-01',
        '14:00',
        '17:30'
      );
      const decoded = decodeURIComponent(icsUri.replace('data:text/calendar;charset=utf-8,', ''));
      expect(decoded).toContain('DTSTART:20260601T140000');
      expect(decoded).toContain('DTEND:20260601T173000');
    });

    it('generates a valid data:text/calendar URI', () => {
      const icsUri = createIcsDownload(
        'Lab-Treffen',
        'Monatliches Arbeitstreffen, Austausch & Orga',
        'Impact Hub Karlsruhe, Kaiserstraße 97',
        '2026-03-14',
        '19:00'
      );

      expect(icsUri.startsWith('data:text/calendar;charset=utf-8,')).toBe(true);
      const decoded = decodeURIComponent(icsUri.replace('data:text/calendar;charset=utf-8,', ''));

      expect(decoded).toContain('BEGIN:VCALENDAR');
      expect(decoded).toContain('VERSION:2.0');
      expect(decoded).toContain('SUMMARY:Lab-Treffen');
      expect(decoded).toContain('LOCATION:Impact Hub Karlsruhe\\, Kaiserstraße 97');
      expect(decoded).toContain('DTSTART:20260314T190000');
      expect(decoded).toContain('DTEND:20260314T210000');
      expect(decoded).toContain('END:VCALENDAR');
    });

    it('appends the detail URL to DESCRIPTION and emits URL when provided', () => {
      const icsUri = createIcsDownload(
        'Open Lab',
        'Offenes Treffen',
        'Impact Hub',
        '2027-01-12',
        '19:00',
        '21:00',
        'https://ok-lab-karlsruhe.de/events/open-lab'
      );
      const decoded = decodeURIComponent(icsUri.replace('data:text/calendar;charset=utf-8,', ''));
      expect(decoded).toContain(
        'DESCRIPTION:Offenes Treffen\\n\\nMehr Infos: https://ok-lab-karlsruhe.de/events/open-lab'
      );
      expect(decoded).toContain('URL:https://ok-lab-karlsruhe.de/events/open-lab');

      const parsed = parseEventDatesList({
        id: 'open-lab',
        title: 'Open Lab',
        dates: ['2027-01-12'],
        startTime: '19:00',
      });
      const parsedDecoded = decodeURIComponent(
        parsed[0].icsUrl.replace('data:text/calendar;charset=utf-8,', '')
      );
      expect(parsedDecoded).toContain('Mehr Infos: https://ok-lab-karlsruhe.de/events/open-lab');
      expect(parsedDecoded).toContain('URL:https://ok-lab-karlsruhe.de/events/open-lab');
    });
  });

  describe('getSeriesInfo', () => {
    const mockEvents = [
      { id: 'fest-26', series: 'das-fest', dates: ['2026-07-26'], title: 'Das Fest 2026' },
      { id: 'fest-25', series: 'das-fest', dates: ['2025-07-25'], title: 'Das Fest 2025' },
      { id: 'fest-24', series: 'das-fest', dates: ['2024-07-24'], title: 'Das Fest 2024' },
      { id: 'other', series: 'unrelated', dates: ['2026-01-01'], title: 'Other' },
    ];

    it('calculates edition number correctly based on chronological order', () => {
      const info26 = getSeriesInfo('fest-26', mockEvents);
      expect(info26?.editionNumber).toBe(3);
      expect(info26?.years).toEqual([2026, 2025, 2024]);

      const info24 = getSeriesInfo('fest-24', mockEvents);
      expect(info24?.editionNumber).toBe(1);
    });

    it('returns null if event is not in a series', () => {
      const info = getSeriesInfo('other', [{ id: 'other', dates: ['2026-01-01'] }]);
      expect(info).toBeNull();
    });

    it('returns null if event id is not found', () => {
      const info = getSeriesInfo('nonexistent', mockEvents);
      expect(info).toBeNull();
    });
  });

  describe('parseEventDatesList', () => {
    it('falls back to "TBA" when startTime is undefined or empty', () => {
      expect(parseEventDatesList({ dates: ['2026-06-01'] })[0].time).toBe('TBA');
      expect(parseEventDatesList({ dates: ['2026-06-01'], startTime: '   ' })[0].time).toBe('TBA');
      expect(parseEventDatesList({ data: { dates: ['2026-06-01'], startTime: '' } })[0].time).toBe(
        'TBA'
      );
      expect(
        parseEventDatesList({ dates: ['2026-06-01'], startTime: '14:00', endTime: '17:30' })[0].time
      ).toBe('14:00 – 17:30');
    });
  });

  describe('formatEventTime & parseEventTimeRange', () => {
    it('formats startTime and endTime cleanly with TBA fallback', () => {
      expect(formatEventTime('14:00', '17:30')).toBe('14:00 – 17:30');
      expect(formatEventTime('19:00', undefined)).toBe('19:00 Uhr');
      expect(formatEventTime('TBA', undefined)).toBe('TBA');
      expect(formatEventTime('', '')).toBe('TBA');
    });

    it('parses separate startTime and endTime strings', () => {
      expect(parseEventTimeRange('14:00', '17:30')).toEqual({
        start: { h: 14, m: 0, hhmm: '14:00' },
        end: { h: 17, m: 30, hhmm: '17:30' },
      });
      expect(parseEventTimeRange('TBA', undefined)).toEqual({ start: undefined, end: undefined });
    });

    it('hides placeholder TBA times only for past events', () => {
      expect(getDisplayEventTime('TBA', false)).toBeUndefined();
      expect(getDisplayEventTime('', false)).toBeUndefined();
      expect(getDisplayEventTime('Uhrzeit folgt', false)).toBeUndefined();
      expect(getDisplayEventTime('19:00 – 21:00', false)).toBe('19:00 – 21:00');
      expect(getDisplayEventTime('TBA', true)).toBe('TBA');
      expect(getDisplayEventTime('', true)).toBe('TBA');
      expect(getDisplayEventTime('Uhrzeit folgt', true)).toBe('Uhrzeit folgt');
      expect(getDisplayEventTime('19:00 Uhr', true)).toBe('19:00 Uhr');
    });
  });

  describe('date-aware homepage meetup selection', () => {
    const openLab = {
      id: 'open-lab',
      dates: ['2027-03-09', '2027-02-09', '2026-12-08'],
    };
    const hackt = {
      id: 'okl-hackt',
      dates: ['2027-03-16', '2027-02-16', '2027-01-19', '2026-12-15'],
    };
    const odd27 = {
      id: 'odd27',
      dates: ['2027-03-06', '2027-03-07'],
    };

    it('resolves effective date and badge relative to explicit now date', () => {
      const dec16 = new Date(2026, 11, 16, 20, 48, 0);
      expect(getEffectiveEventDate(hackt, dec16)).toBe('2027-01-19');
      expect(getEventDayMonth(hackt, dec16)).toEqual({ day: '19', month: 'JAN', year: '2027' });
      expect(getEventDayMonth({ dates: ['2026-12-08'] }, dec16)).toEqual({
        day: '08',
        month: 'DEZ',
      });
      expect(getEventDayMonth({ dates: ['2025-07-27'] }, dec16)).toEqual({
        day: '27',
        month: 'JUL',
        year: '2025',
      });

      const jan19 = new Date(2027, 0, 19, 23, 30, 0);
      expect(getEffectiveEventDate(hackt, jan19)).toBe('2027-01-19');
      expect(isEventUpcoming(hackt, jan19)).toBe(true);

      const jan20 = new Date(2027, 0, 20, 9, 0, 0);
      expect(getEffectiveEventDate(openLab, jan20)).toBe('2027-02-09');
      expect(getEventDayMonth(openLab, jan20)).toEqual({ day: '09', month: 'FEB' });
    });

    it('picks the earlier regular meeting in slot 1 across 2027 Q1 dates', () => {
      expect(
        selectHomeMeetupEvents([openLab, hackt], odd27, new Date(2026, 11, 16)).map((e) => e.id)
      ).toEqual(['okl-hackt', 'odd27']);

      expect(
        selectHomeMeetupEvents([openLab, hackt], odd27, new Date(2027, 0, 19)).map((e) => e.id)
      ).toEqual(['okl-hackt', 'odd27']);

      expect(
        selectHomeMeetupEvents([openLab, hackt], odd27, new Date(2027, 0, 20)).map((e) => e.id)
      ).toEqual(['open-lab', 'odd27']);

      expect(
        selectHomeMeetupEvents([openLab, hackt], odd27, new Date(2027, 1, 10)).map((e) => e.id)
      ).toEqual(['okl-hackt', 'odd27']);

      expect(
        selectHomeMeetupEvents([openLab, hackt], odd27, new Date(2027, 1, 17)).map((e) => e.id)
      ).toEqual(['open-lab', 'odd27']);

      expect(
        selectHomeMeetupEvents([openLab, hackt], odd27, new Date(2027, 2, 8)).map((e) => e.id)
      ).toEqual(['open-lab', 'okl-hackt']);

      expect(
        selectHomeMeetupEvents([openLab, hackt], odd27, new Date(2027, 2, 10)).map((e) => e.id)
      ).toEqual(['okl-hackt', 'open-lab']);

      expect(
        selectHomeMeetupEvents([openLab, hackt], odd27, new Date(2027, 2, 17)).map((e) => e.id)
      ).toEqual(['open-lab', 'okl-hackt']);
    });

    it('orders both regular meetings by next date without highlight and preserves order on ties', () => {
      expect(
        selectHomeMeetupEvents([openLab, hackt], undefined, new Date(2026, 11, 16)).map((e) => e.id)
      ).toEqual(['okl-hackt', 'open-lab']);

      const tieA = { id: 'open-lab', dates: ['2027-02-09'] };
      const tieB = { id: 'okl-hackt', dates: ['2027-02-09'] };
      expect(
        selectHomeMeetupEvents([tieA, tieB], undefined, new Date(2027, 0, 1)).map((e) => e.id)
      ).toEqual(['open-lab', 'okl-hackt']);
    });
  });

  describe('splitUpcomingAndPastEvents', () => {
    it('partitions upcoming and past events and sorts each group appropriately', () => {
      const now = new Date(2026, 11, 16, 20, 0, 0); // 2026-12-16
      const events = [
        { id: 'past-old', dates: ['2024-03-01'] },
        { id: 'past-recent', dates: ['2026-12-08'] },
        { id: 'upcoming-later', dates: ['2027-03-06'] },
        { id: 'upcoming-today', dates: ['2026-12-16'] },
        { id: 'recurring-upcoming', dates: ['2026-12-08', '2027-01-19'] },
        { id: 'no-date' },
      ];

      const { upcoming, past } = splitUpcomingAndPastEvents(events, now);

      expect(upcoming.map((e) => e.id)).toEqual([
        'upcoming-today',
        'recurring-upcoming',
        'upcoming-later',
      ]);
      expect(past.map((e) => e.id)).toEqual(['past-recent', 'past-old', 'no-date']);
    });
  });

  describe('calendar helpers', () => {
    it('adds days safely and groups consecutive date runs', () => {
      expect(addDaysToIsoDate('2026-11-30', 1)).toBe('2026-12-01');
      expect(
        groupConsecutiveDateStrings([
          '2026-11-05',
          '2026-11-02',
          '2026-11-03',
          '2026-11-04',
          '2026-11-03',
          '2026-11-10',
        ])
      ).toEqual([['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05'], ['2026-11-10']]);
    });

    it('builds spanning blocks for multi-day untimed and timed events', () => {
      const built = buildCalendarEvents([
        {
          id: 'correlcon',
          title: 'CorrelCon 2026',
          dates: ['2026-11-13', '2026-11-14', '2026-11-15'],
        },
        {
          id: 'bfn',
          title: 'BfN-Tagung',
          dates: ['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05'],
          startTime: '09:00',
          endTime: '18:00',
        },
        {
          id: 'open-lab',
          title: 'Open Lab',
          dates: ['2026-11-10', '2026-12-08'],
          startTime: '19:00',
          endTime: '21:00',
        },
      ]);

      // Untimed multi-day: 1 spanning all-day event (all views)
      const correl = built.filter((e) => e.url === '/events/correlcon');
      expect(correl).toHaveLength(1);
      expect(correl[0]).toMatchObject({
        start: '2026-11-13',
        end: '2026-11-16',
        allDay: true,
      });
      expect(correl[0].extendedProps?.eventId).toBe('correlcon');
      expect(correl[0].extendedProps?.viewScope).toBeUndefined();

      // Timed multi-day: 1 month/list span + 4 per-day week timed entries
      const bfn = built.filter((e) => e.url === '/events/bfn');
      expect(bfn.filter((e) => e.extendedProps?.viewScope === 'month-list')).toHaveLength(1);
      expect(bfn.find((e) => e.extendedProps?.viewScope === 'month-list')).toMatchObject({
        start: '2026-11-02',
        end: '2026-11-06',
        allDay: true,
      });
      const bfnWeek = bfn.filter((e) => e.extendedProps?.viewScope === 'week');
      expect(bfnWeek).toHaveLength(4);
      expect(bfnWeek[0]).toMatchObject({
        start: '2026-11-02T09:00:00',
        end: '2026-11-02T18:00:00',
      });

      // Non-consecutive recurring: 2 separate timed events
      const openLab = built.filter((e) => e.url === '/events/open-lab');
      expect(openLab).toHaveLength(2);
      expect(openLab[0].start).toBe('2026-11-10T19:00:00');
      expect(openLab[1].start).toBe('2026-12-08T19:00:00');
    });

    it('computes compact week slotMinTime and slotMaxTime with 1h padding', () => {
      const events = buildCalendarEvents([
        {
          id: 'open-lab',
          title: 'Open Lab',
          dates: ['2026-11-10'],
          startTime: '19:00',
          endTime: '21:00',
        },
        {
          id: 'bfn',
          title: 'BfN',
          dates: ['2026-11-02', '2026-11-03'],
          startTime: '09:00',
          endTime: '18:00',
        },
        { id: 'correl', title: 'CorrelCon', dates: ['2026-11-13', '2026-11-14', '2026-11-15'] },
      ]);
      const weekEvents = events.filter((e) => e.extendedProps?.viewScope !== 'month-list');

      // Evening meetup week (Nov 9-16)
      expect(
        computeWeekTimeBounds(weekEvents, new Date(2026, 10, 9), new Date(2026, 10, 16))
      ).toEqual({ slotMinTime: '18:00:00', slotMaxTime: '22:00:00' });

      // Conference week (Nov 2-9)
      expect(
        computeWeekTimeBounds(weekEvents, new Date(2026, 10, 2), new Date(2026, 10, 9))
      ).toEqual({ slotMinTime: '08:00:00', slotMaxTime: '19:00:00' });

      // Empty week (Nov 23-30)
      expect(
        computeWeekTimeBounds(weekEvents, new Date(2026, 10, 23), new Date(2026, 10, 30))
      ).toEqual({ slotMinTime: '09:00:00', slotMaxTime: '18:00:00' });
    });

    it('finds next upcoming calendar event skipping week-scoped duplicates', () => {
      const events = buildCalendarEvents([
        {
          id: 'past',
          title: 'Past',
          dates: ['2026-11-02', '2026-11-03'],
          startTime: '09:00',
          endTime: '18:00',
        },
        {
          id: 'future',
          title: 'Future Event',
          dates: ['2027-01-13'],
          startTime: '19:00',
          endTime: '21:00',
        },
        {
          id: 'later',
          title: 'Later',
          dates: ['2027-03-06'],
          startTime: '10:00',
          endTime: '18:00',
        },
      ]);

      const next = findNextUpcomingCalendarEvent(events, new Date(2026, 11, 30));
      expect(next?.date).toBe('2027-01-13');
      expect(next?.title).toBe('Future Event');
      expect(next?.url).toBe('/events/future');
      expect(next?.label).toContain('13.');

      expect(findNextUpcomingCalendarEvent(events, new Date(2028, 0, 1))).toBeNull();
    });

    it('detects whether any calendar event overlaps a visible range', () => {
      const events = buildCalendarEvents([
        {
          id: 'single',
          title: 'Single Timed',
          dates: ['2027-01-13'],
          startTime: '19:00',
          endTime: '21:00',
        },
        {
          id: 'span',
          title: 'Multi-day Span',
          dates: ['2026-11-02', '2026-11-03', '2026-11-04'],
        },
        {
          id: 'midnight',
          title: 'Until Midnight',
          dates: ['2026-12-27'],
          startTime: '20:00',
          endTime: '00:00',
        },
      ]);

      // Single-day inside vs outside
      expect(hasCalendarEventsInRange(events, new Date(2027, 0, 1), new Date(2027, 1, 1))).toBe(
        true
      );
      expect(hasCalendarEventsInRange(events, new Date(2027, 1, 1), new Date(2027, 2, 1))).toBe(
        false
      );

      // Multi-day all-day spanning overlap vs exclusive end boundary
      expect(hasCalendarEventsInRange(events, new Date(2026, 10, 4), new Date(2026, 10, 10))).toBe(
        true
      );
      expect(hasCalendarEventsInRange(events, new Date(2026, 10, 5), new Date(2026, 10, 10))).toBe(
        false
      );

      // Timed event ending at 00:00 does not bleed into the next day
      expect(hasCalendarEventsInRange(events, new Date(2026, 11, 28), new Date(2027, 0, 4))).toBe(
        false
      );
    });

    it('resolves /events page views and maps calendar views cleanly', () => {
      expect(resolveEventsPageView('month')).toBe('month');
      expect(resolveEventsPageView('calendar')).toBe('month');
      expect(resolveEventsPageView('week')).toBe('week');
      expect(resolveEventsPageView('year')).toBe('year');
      expect(resolveEventsPageView('all')).toBe('all');
      expect(resolveEventsPageView('cards')).toBe('all');
      expect(resolveEventsPageView('overview')).toBe('all');
      expect(resolveEventsPageView(null, '#kalender')).toBe('month');
      expect(resolveEventsPageView(null, '#calendar')).toBe('month');
      expect(resolveEventsPageView('unknown', '')).toBe('all');

      expect(toFullCalendarView('month')).toBe('dayGridMonth');
      expect(toFullCalendarView('week')).toBe('timeGridWeek');
      expect(toFullCalendarView('year')).toBe('listYear');
    });

    it('filters calendar events by source eventId including multi-day week entries', () => {
      const events = buildCalendarEvents([
        {
          id: 'bfn',
          title: 'BfN-Tagung',
          dates: ['2026-11-02', '2026-11-03'],
          startTime: '09:00',
          endTime: '18:00',
        },
        {
          id: 'open-lab',
          title: 'Open Lab',
          dates: ['2026-11-10'],
          startTime: '19:00',
          endTime: '21:00',
        },
      ]);

      expect(filterCalendarEventsByIds(events, null)).toHaveLength(events.length);
      expect(filterCalendarEventsByIds(events, new Set(['bfn']))).toHaveLength(3);
      expect(filterCalendarEventsByIds(events, new Set(['open-lab'])).map((e) => e.url)).toEqual([
        '/events/open-lab',
      ]);
      expect(filterCalendarEventsByIds(events, new Set())).toEqual([]);
    });

    it('dims non-matching calendar events without removing them', () => {
      const events = buildCalendarEvents([
        {
          id: 'bfn',
          title: 'BfN-Tagung',
          dates: ['2026-11-02'],
          startTime: '09:00',
          endTime: '18:00',
        },
        {
          id: 'open-lab',
          title: 'Open Lab',
          dates: ['2026-11-10'],
          startTime: '19:00',
          endTime: '21:00',
        },
      ]);
      events[0].classNames = ['existing'];

      expect(dimCalendarEventsByIds(events, null)).toBe(events);

      const dimmed = dimCalendarEventsByIds(events, new Set(['open-lab']));
      expect(dimmed).toHaveLength(2);
      expect(dimmed[0].classNames).toEqual(['existing', 'fc-event-filtered-out']);
      expect(dimmed[1].classNames).toBeUndefined();
    });
  });

  describe('buildEventsIcsFeed', () => {
    const fixedNow = new Date('2027-01-02T01:23:45Z');
    const unfold = (ics: string) => ics.replace(/\r\n /g, '');

    it('emits valid RFC 5545 calendar headers, VTIMEZONE, CRLF, and subscription metadata', () => {
      const ics = buildEventsIcsFeed([], 'https://ok-lab-karlsruhe.de/', fixedNow);

      expect(ics.endsWith('\r\n')).toBe(true);
      expect(ics.replace(/\r\n/g, '')).not.toContain('\n');
      expect(ics).toContain('BEGIN:VCALENDAR\r\n');
      expect(ics).toContain('VERSION:2.0\r\n');
      expect(ics).toContain('PRODID:-//OK Lab Karlsruhe//Events//DE\r\n');
      expect(ics).toContain('CALSCALE:GREGORIAN\r\n');
      expect(ics).toContain('METHOD:PUBLISH\r\n');
      expect(ics).toContain('NAME:OK Lab Karlsruhe\r\n');
      expect(ics).toContain('X-WR-CALNAME:OK Lab Karlsruhe\r\n');
      expect(ics).toContain('X-WR-TIMEZONE:Europe/Berlin\r\n');
      expect(ics).toContain('REFRESH-INTERVAL;VALUE=DURATION:PT12H\r\n');
      expect(ics).toContain('X-PUBLISHED-TTL:PT12H\r\n');
      expect(ics).toContain('BEGIN:VTIMEZONE\r\nTZID:Europe/Berlin\r\n');
      expect(ics).toContain('TZNAME:CEST\r\n');
      expect(ics).toContain('TZNAME:CET\r\n');
      expect(ics).toContain('END:VTIMEZONE\r\n');
      expect(ics).toContain('END:VCALENDAR\r\n');
    });

    it('generates timed VEVENTs with stable UIDs, Europe/Berlin TZID, detail URL, and deterministic sorting', () => {
      const ics = buildEventsIcsFeed(
        [
          {
            id: 'open-lab',
            data: {
              title: 'Open Lab',
              teaser: 'Treffen, Austausch; Orga \\ Planung\nMehr Infos',
              location: 'Impact Hub, Kaiserstraße 97',
              dates: ['2027-02-09', '2027-01-12', '2027-01-12'],
              startTime: '19:00',
              endTime: '21:00',
            },
          },
          {
            id: 'odd27',
            data: {
              title: 'Open Data Day 2027',
              dates: ['2027-03-06', '2027-03-07'],
              startTime: '10:00',
              endTime: '18:00',
            },
          },
          {
            id: 'no-date',
            data: {
              title: 'Termin folgt',
              dates: [],
            },
          },
        ],
        'https://ok-lab-karlsruhe.de/',
        fixedNow
      );

      const unfolded = unfold(ics);
      const uids = [...unfolded.matchAll(/^UID:(.+)$/gm)].map((m) => m[1]);
      expect(uids).toEqual([
        'open-lab-2027-01-12@ok-lab-karlsruhe.de',
        'open-lab-2027-02-09@ok-lab-karlsruhe.de',
        'odd27-2027-03-06@ok-lab-karlsruhe.de',
        'odd27-2027-03-07@ok-lab-karlsruhe.de',
      ]);
      expect(unfolded).toContain('DTSTAMP:20270102T012345Z');
      expect(unfolded).toContain('DTSTART;TZID=Europe/Berlin:20270112T190000');
      expect(unfolded).toContain('DTEND;TZID=Europe/Berlin:20270112T210000');
      expect(unfolded).toContain('URL:https://ok-lab-karlsruhe.de/events/open-lab');
      expect(unfolded).toContain('URL:https://ok-lab-karlsruhe.de/events/odd27');
      expect(unfolded).toContain(
        'DESCRIPTION:Treffen\\, Austausch\\; Orga \\\\ Planung Mehr Infos\\n\\nMehr Infos: https://ok-lab-karlsruhe.de/events/open-lab'
      );
      expect(unfolded).toContain('LOCATION:Impact Hub\\, Kaiserstraße 97');
      expect(unfolded).not.toContain('no-date');
      // Events without teaser still include the detail link in DESCRIPTION and omit empty LOCATION.
      const oddBlock = unfolded.split('BEGIN:VEVENT').find((b) => b.includes('odd27-2027-03-06'));
      expect(oddBlock).toBeDefined();
      expect(oddBlock).toContain(
        'DESCRIPTION:Mehr Infos: https://ok-lab-karlsruhe.de/events/odd27'
      );
      expect(oddBlock).not.toContain('LOCATION:');
    });

    it('handles overnight events, missing endTime midnight rollover, and all-day date runs', () => {
      const ics = buildEventsIcsFeed(
        [
          {
            id: 'late-hack',
            title: 'Late Hack',
            dates: ['2026-11-10'],
            startTime: '22:00',
            endTime: '01:00',
          },
          {
            id: 'midnight-default',
            title: 'Default Duration',
            dates: ['2026-11-11'],
            startTime: '23:00',
          },
          {
            id: 'multi-day',
            title: 'GPN Festival',
            dates: ['2026-06-04', '2026-06-05', '2026-06-06', '2026-06-07'],
          },
          {
            id: 'single-allday',
            title: 'Aktionstag',
            date: '2026-06-20',
          },
        ],
        'https://ok-lab-karlsruhe.de',
        fixedNow
      );

      const unfolded = unfold(ics);
      expect(unfolded).toContain('DTSTART;TZID=Europe/Berlin:20261110T220000');
      expect(unfolded).toContain('DTEND;TZID=Europe/Berlin:20261111T010000');
      expect(unfolded).toContain('DTSTART;TZID=Europe/Berlin:20261111T230000');
      expect(unfolded).toContain('DTEND;TZID=Europe/Berlin:20261112T010000');
      expect(unfolded).toContain('UID:multi-day-2026-06-04@ok-lab-karlsruhe.de');
      expect(unfolded).toContain('DTSTART;VALUE=DATE:20260604');
      expect(unfolded).toContain('DTEND;VALUE=DATE:20260608');
      expect(unfolded).toContain('UID:single-allday-2026-06-20@ok-lab-karlsruhe.de');
      expect(unfolded).toContain('DTSTART;VALUE=DATE:20260620');
      expect(unfolded).toContain('DTEND;VALUE=DATE:20260621');
    });

    it('folds long UTF-8 lines to at most 75 octets without splitting characters', () => {
      const longTeaser =
        'Öffentliches Lab-Treffen für Bürger:innen – Daten, Civic Tech & Open Source! '.repeat(3);
      const ics = buildEventsIcsFeed(
        [
          {
            id: 'utf8-fold',
            title: 'Übung & Einführung: Öffentliche Daten für Karlsruher Bürger:innen',
            teaser: longTeaser,
            dates: ['2027-04-01'],
            startTime: '18:00',
            endTime: '20:00',
          },
        ],
        'https://ok-lab-karlsruhe.de',
        fixedNow
      );

      const encoder = new TextEncoder();
      const lines = ics.split('\r\n');
      for (const line of lines) {
        expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
      }
      expect(unfold(ics)).toContain(`DESCRIPTION:${longTeaser.trim().replace(/,/g, '\\,')}`);
    });
  });
});
