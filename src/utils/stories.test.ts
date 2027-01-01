import { describe, it, expect } from 'vitest';
import {
  buildStoriesData,
  clampProgress,
  extractFirstVideoSrc,
  getAdjacentCircleTarget,
  getAdjacentStoryTarget,
  getHighlightPreviewList,
  normalizeStoryTeaser,
  selectDailyEvergreenKeys,
  type StoryBuildSources,
} from './stories';

const sampleSources: StoryBuildSources = {
  projects: [
    {
      id: 'ris-ki',
      body: 'Durchsuchbare Ratsinformationen für Karlsruhe.',
      data: {
        title: 'RIS-KI',
        date: '2026-10-01',
        teaser: 'Semantische Suche und Wissensgraph für den Gemeinderat.',
        image: '/assets/images/projects/ris-ki/image.webp',
        imageAlt: 'RIS-KI Architektur',
        scope: 'internal',
        category: 'Politik',
        tags: ['RIS', 'KI'],
        featured: true,
      },
    },
    {
      id: 'missing-alt',
      body: 'Projekt ohne Alt-Text sollte gefiltert werden.',
      data: {
        title: 'Ohne Alt',
        date: '2026-09-01',
        teaser: 'Wird nicht aufgenommen.',
        image: '/assets/images/projects/ohne-alt/image.webp',
        imageAlt: '',
        scope: 'internal',
      },
    },
    {
      id: 'external-map',
      data: {
        title: 'Empfohlene Karte',
        date: '2026-08-01',
        teaser: 'Interaktive Karte aus der Community.',
        image: '/assets/images/projects/ext/image.webp',
        imageAlt: 'Screenshot Karte',
        scope: 'external',
        tags: ['Karte'],
      },
    },
    {
      id: 'old-project',
      data: {
        title: 'Älteres Projekt',
        date: '2024-01-15',
        teaser: 'Bewährtes Projekt aus dem Archiv.',
        image: '/assets/images/projects/old/image.webp',
        imageAlt: 'Archivprojekt Screenshot',
        scope: 'internal',
      },
    },
  ],
  events: [
    {
      id: 'odd26',
      body: `Kurzer Rückblick.\n{% video\n  src="/assets/videos/events/odd26/odd26recap.mp4"\n%}`,
      data: {
        title: 'ODD 2026',
        series: 'odd',
        dates: ['2026-03-14'],
        teaser: 'Zwei Tage offene Daten im FZI.',
        location: 'FZI Karlsruhe',
        image: '/assets/images/events/odd26/image.webp',
        imageAlt: 'Gruppenfoto ODD 2026',
        category: 'Hackathon',
        tags: ['Open Data'],
      },
    },
    {
      id: 'fest24',
      data: {
        title: 'DAS FEST 2024',
        series: 'fest',
        dates: ['2024-07-21'],
        teaser: 'Sensoren und Open Data bei DAS FEST.',
        image: '/assets/images/events/fest24/image.webp',
        imageAlt: 'Stand bei DAS FEST',
        category: 'Festival',
        tags: ['Sensoren'],
      },
    },
  ],
  blog: [
    {
      id: 'news-1',
      body: 'Neuer **Blogbeitrag** mit [Link](https://example.com) über offene Daten in Karlsruhe.',
      data: {
        title: 'Neuer Blogbeitrag',
        date: '2026-12-01',
        image: '/assets/images/blog/news-1/image.webp',
        imageAlt: 'Titelbild Blog',
        tags: ['Open Data'],
        fediverseUrl: 'https://karlsruhe-social.de/@OKLabKA/123',
      },
    },
  ],
  portale: [
    {
      id: 'datenraum-ka',
      data: {
        title: 'DATEN:RAUM:KARLSRUHE',
        description: 'Städtisches Open-Data-Portal.',
        image: '/assets/images/portale/datenraum-ka/image.webp',
        imageAlt: 'Screenshot Portal',
        tags: ['Open Data'],
      },
    },
  ],
  datasets: [],
};

describe('stories utilities', () => {
  it('extracts first local video path from Keystatic video tag', () => {
    const body = `Text\n{% video\n  src="/assets/videos/events/odd26/odd26recap.mp4"\n  controls=true\n%}`;
    expect(extractFirstVideoSrc(body)).toBe('/assets/videos/events/odd26/odd26recap.mp4');
    expect(extractFirstVideoSrc('{% video src="https://evil.example/v.mp4" %}')).toBeNull();
    expect(extractFirstVideoSrc('Nur Text ohne Video')).toBeNull();
  });

  it('strips markdown and truncates teasers on word boundaries', () => {
    expect(normalizeStoryTeaser('**Hallo** [Welt](https://example.com)')).toBe('Hallo Welt');
    const long = 'Dies ist ein längerer Beschreibungstext '.repeat(10);
    const out = normalizeStoryTeaser(long, 90);
    expect(out.length).toBeLessThanOrEqual(90);
    expect(out.endsWith('…')).toBe(true);
  });

  it('selects evergreen keys deterministically per date and rotates across days', () => {
    const pool = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const day1a = selectDailyEvergreenKeys(pool, 4, '2026-12-30');
    const day1b = selectDailyEvergreenKeys(pool, 4, '2026-12-30');
    const day2 = selectDailyEvergreenKeys(pool, 4, '2026-12-31');
    expect(day1a).toEqual(day1b);
    expect(day1a).toHaveLength(4);
    expect(day2).not.toEqual(day1a);
  });

  it('filters entries without alt text, orders festival videos first, and builds archive pool', () => {
    const { summaries, payload } = buildStoriesData(
      sampleSources,
      {
        enabled: true,
        circles: [
          {
            id: 'best-of',
            label: 'Best of',
            mode: 'curated',
            items: ['project:ris-ki', 'project:missing-alt'],
          },
          {
            id: 'festivals',
            label: 'Festivals',
            mode: 'tag',
            tags: ['Hackathon', 'Festival'],
            limit: 5,
          },
          {
            id: 'projekte',
            label: 'Projekte',
            mode: 'collection',
            collections: ['projects'],
            limit: 4,
          },
          { id: 'archiv', label: 'Archiv', mode: 'evergreen-daily', minAgeDays: 180, limit: 2 },
        ],
      },
      new Date('2026-12-30T12:00:00Z')
    );

    expect(summaries.map((s) => s.id)).toEqual(['best-of', 'festivals', 'projekte', 'archiv']);
    // Quality gate excludes missing-alt
    expect(payload.items['project:missing-alt']).toBeUndefined();
    expect(payload.circles.find((c) => c.id === 'best-of')?.itemKeys).toEqual(['project:ris-ki']);

    // Festival circle puts video event first
    const festivalKeys = payload.circles.find((c) => c.id === 'festivals')?.itemKeys || [];
    expect(festivalKeys[0]).toBe('event:odd26');
    expect(payload.items['event:odd26'].mediaType).toBe('video');
    expect(payload.items['event:odd26'].posterUrl).toBe('/assets/images/events/odd26/image.webp');

    // Projekte circle interleaves internal & external
    const projKeys = payload.circles.find((c) => c.id === 'projekte')?.itemKeys || [];
    expect(projKeys).toContain('project:ris-ki');
    expect(projKeys).toContain('project:external-map');

    // Archive pool contains entries older than 180 days (2024-01-15, 2024-07-21, 2026-03-14)
    const archiv = payload.circles.find((c) => c.id === 'archiv');
    expect(archiv?.evergreenPoolKeys).toContain('project:old-project');
    expect(archiv?.evergreenPoolKeys).toContain('event:fest24');
    expect(archiv?.itemKeys).toHaveLength(2);
  });

  it('resolves adjacent story targets within and across circles', () => {
    const circles = [
      { id: 'c1', label: 'Eins', mode: 'curated' as const, limit: 2, itemKeys: ['a', 'b'] },
      { id: 'c2', label: 'Zwei', mode: 'curated' as const, limit: 2, itemKeys: ['c', 'd'] },
    ];
    expect(getAdjacentStoryTarget(circles, 'c1', 0, -1)).toBeNull();
    expect(getAdjacentStoryTarget(circles, 'c1', 0, 1)).toEqual({
      circleId: 'c1',
      index: 1,
      itemKey: 'b',
    });
    expect(getAdjacentStoryTarget(circles, 'c1', 1, 1)).toEqual({
      circleId: 'c2',
      index: 0,
      itemKey: 'c',
    });
    expect(getAdjacentStoryTarget(circles, 'c2', 0, -1)).toEqual({
      circleId: 'c1',
      index: 1,
      itemKey: 'b',
    });
    expect(getAdjacentStoryTarget(circles, 'c2', 1, 1)).toBeNull();
    expect(getAdjacentStoryTarget(circles, 'unknown', 0, 1)).toBeNull();
  });

  it('clamps progress ratios and resolves adjacent highlight circles', () => {
    expect(clampProgress(-50, 1000)).toBe(0);
    expect(clampProgress(500, 1000)).toBe(0.5);
    expect(clampProgress(2000, 1000)).toBe(1);
    expect(clampProgress(100, 0)).toBe(0);

    const circles = [
      { id: 'c1', label: 'Eins', mode: 'curated' as const, limit: 2, itemKeys: ['a', 'b'] },
      { id: 'c2', label: 'Zwei', mode: 'curated' as const, limit: 2, itemKeys: ['c', 'd'] },
    ];
    expect(getAdjacentCircleTarget(circles, 'c1', -1)).toBeNull();
    expect(getAdjacentCircleTarget(circles, 'c1', 1)).toEqual({
      circleId: 'c2',
      index: 0,
      itemKey: 'c',
    });
    expect(getAdjacentCircleTarget(circles, 'c2', -1)).toEqual({
      circleId: 'c1',
      index: 0,
      itemKey: 'a',
    });
    expect(getAdjacentCircleTarget(circles, 'c2', 1)).toBeNull();
  });

  it('builds left-to-right desktop preview lists around the active highlight', () => {
    const circles = ['c1', 'c2', 'c3', 'c4', 'c5'].map((id) => ({
      id,
      label: id.toUpperCase(),
      mode: 'curated' as const,
      limit: 1,
      itemKeys: [`project:${id}`],
    }));
    const start = getHighlightPreviewList(circles, 'c1', 2);
    expect(start.prev).toEqual([]);
    expect(start.next.map((e) => [e.circle.id, e.distance])).toEqual([
      ['c2', 1],
      ['c3', 2],
    ]);

    const mid = getHighlightPreviewList(circles, 'c3', 2);
    expect(mid.prev.map((e) => [e.circle.id, e.distance])).toEqual([
      ['c1', 2],
      ['c2', 1],
    ]);
    expect(mid.next.map((e) => [e.circle.id, e.distance])).toEqual([
      ['c4', 1],
      ['c5', 2],
    ]);

    const end = getHighlightPreviewList(circles, 'c5', 2);
    expect(end.prev.map((e) => [e.circle.id, e.distance])).toEqual([
      ['c3', 2],
      ['c4', 1],
    ]);
    expect(end.next).toEqual([]);
  });

  it('prefers distinct normalized cover topics across circles when another candidate exists', () => {
    const { summaries } = buildStoriesData(
      {
        projects: [],
        blog: [
          {
            id: 'odd27-blog',
            body: 'Ankündigung für die Open Data HackDays 2027 in Karlsruhe.',
            data: {
              title: 'Open Data HackDays 2027',
              date: '2026-12-22',
              image: '/assets/images/blog/odd27/image.webp',
              imageAlt: 'Poster 2027',
            },
          },
        ],
        events: [
          {
            id: 'odd27',
            body: 'Großes Open-Data-Event in Karlsruhe.',
            data: {
              title: 'Open Data HackDays 2027',
              dates: ['2027-03-06'],
              image: '/assets/images/events/odd27/image.webp',
              imageAlt: 'Event Poster 2027',
              tags: ['Hackathon'],
            },
          },
          {
            id: 'odd26',
            body: 'Rückblick Open Data HackDays 2026.',
            data: {
              title: 'Open Data HackDays 2026',
              dates: ['2026-03-14'],
              image: '/assets/images/events/odd26/image.webp',
              imageAlt: 'Event Poster 2026',
              tags: ['Hackathon'],
            },
          },
          {
            id: 'fest24',
            body: 'Mitmach-Stand beim Fest Karlsruhe.',
            data: {
              title: 'DAS FEST 2024',
              dates: ['2024-07-20'],
              image: '/assets/images/events/fest24/image.webp',
              imageAlt: 'Fest Stand',
              tags: ['Festival'],
            },
          },
        ],
        portale: [],
        datasets: [],
      },
      {
        enabled: true,
        circles: [
          { id: 'aktuelles', label: 'Neu', mode: 'auto-recent', limit: 1 },
          { id: 'events', label: 'Events', mode: 'tag', tags: ['Hackathon', 'Festival'], limit: 3 },
        ],
      }
    );

    expect(summaries).toHaveLength(2);
    expect(summaries[0].coverUrl).toBe('/assets/images/events/odd27/image.webp');
    expect(summaries[1].coverUrl).toBe('/assets/images/events/fest24/image.webp');
  });

  it('excludes expired announcements from automatic circles and keeps fresh ones and recaps', () => {
    const sources: StoryBuildSources = {
      projects: [],
      events: [],
      portale: [],
      datasets: [],
      blog: [
        {
          id: '2026-02-13-anmeldung-odd26',
          body: 'Melde dich jetzt für die Open Data HackDays 2026 an.',
          data: {
            title: 'Anmeldung jetzt möglich!',
            date: '2026-02-13',
            image: '/assets/images/blog/old-invite/image.webp',
            imageAlt: 'Alte Einladung',
            tags: ['Hackathon'],
          },
        },
        {
          id: '2026-12-22-open-data-hackdays-2027',
          body: 'Save the Date für März 2027.',
          data: {
            title: 'Open Data HackDays 2027 – Save the Date',
            date: '2026-12-22',
            image: '/assets/images/blog/fresh-invite/image.webp',
            imageAlt: 'Neue Einladung',
            tags: ['Hackathon'],
          },
        },
        {
          id: '2024-03-01-odd24-recap',
          body: 'Rückblick.\n{% video src="/assets/videos/blog/odd24-recap.mp4" %}',
          data: {
            title: 'Day 1 Recap: Open Data HackDays 2024',
            date: '2024-03-01',
            image: '/assets/images/blog/odd24-recap/image.webp',
            imageAlt: 'Recap 2024',
          },
        },
      ],
    };

    const { payload } = buildStoriesData(
      sources,
      {
        enabled: true,
        circles: [
          { id: 'aktuelles', label: 'Neu', mode: 'auto-recent', limit: 5 },
          { id: 'festivals', label: 'Events', mode: 'tag', tags: ['Hackathon'], limit: 5 },
          { id: 'archiv', label: 'Rückblick', mode: 'evergreen-daily', minAgeDays: 180, limit: 5 },
        ],
      },
      new Date('2027-01-02T12:00:00Z')
    );

    const neu = payload.circles.find((c) => c.id === 'aktuelles')?.itemKeys || [];
    const events = payload.circles.find((c) => c.id === 'festivals')?.itemKeys || [];
    const archiv = payload.circles.find((c) => c.id === 'archiv')?.evergreenPoolKeys || [];

    expect(neu).not.toContain('blog:2026-02-13-anmeldung-odd26');
    expect(neu).toContain('blog:2026-12-22-open-data-hackdays-2027');
    expect(events).not.toContain('blog:2026-02-13-anmeldung-odd26');
    expect(events).toContain('blog:2026-12-22-open-data-hackdays-2027');
    expect(events).toContain('blog:2024-03-01-odd24-recap');
    expect(archiv).not.toContain('blog:2026-02-13-anmeldung-odd26');
    expect(archiv).toContain('blog:2024-03-01-odd24-recap');
  });

  it('deduplicates editions and video basenames within a circle while matching dated recap slugs', () => {
    const sources: StoryBuildSources = {
      projects: [],
      portale: [],
      datasets: [],
      events: [
        {
          id: 'odd27',
          body: 'Kommendes Event.\n{% video src="/assets/videos/events/odd27/odd26recap.mp4" %}',
          data: {
            title: 'Open Data HackDays 2027',
            dates: ['2027-03-06'],
            image: '/assets/images/events/odd27/image.webp',
            imageAlt: 'Poster 2027',
            tags: ['Hackathon'],
          },
        },
        {
          id: 'odd26',
          body: 'Vergangenes Event.\n{% video src="/assets/videos/events/odd26/odd26recap.mp4" %}',
          data: {
            title: 'Open Data HackDays 2026',
            dates: ['2026-03-14'],
            image: '/assets/images/events/odd26/image.webp',
            imageAlt: 'Poster 2026',
            tags: ['Hackathon'],
          },
        },
        {
          id: 'odd25',
          body: 'ODD 2025.\n{% video src="/assets/videos/events/odd25/odd25-day1.mp4" %}',
          data: {
            title: 'Open Data HackDays 2025',
            dates: ['2025-03-14'],
            image: '/assets/images/events/odd25/image.webp',
            imageAlt: 'Poster 2025',
            tags: ['Hackathon'],
          },
        },
      ],
      blog: [
        {
          id: '2026-12-22-open-data-hackdays-2027',
          body: 'Save the Date.',
          data: {
            title: 'Open Data HackDays 2027 – Save the Date',
            date: '2026-12-22',
            image: '/assets/images/blog/odd27/image.webp',
            imageAlt: 'Blog Poster 2027',
          },
        },
        {
          id: '2024-07-das-fest',
          body: 'Festival.\n{% video src="/assets/videos/blog/2024-07-das-fest/dasfest24.mp4" %}',
          data: {
            title: 'DAS FEST trifft Open Data!',
            date: '2024-07-30',
          },
        },
        {
          id: '2024-06-07-bunte-nacht',
          body: 'Rückblick.\n{% video src="/assets/videos/blog/2024-06-07-bunte-nacht/bunte-nacht-24.mp4" %}',
          data: {
            title: 'Rückblick: Bunte Nacht der Digitalisierung 2024',
            date: '2024-06-07',
          },
        },
        {
          id: '2024-03-01-odd24-recap',
          body: 'Recap.\n{% video src="/assets/videos/blog/2024-03-01-odd24-recap/odd24-recap.mp4" %}',
          data: {
            title: 'Day 1 Recap: Open Data HackDays 2024',
            date: '2024-03-01',
          },
        },
      ],
    };

    const { payload } = buildStoriesData(
      sources,
      {
        enabled: true,
        circles: [
          { id: 'aktuelles', label: 'Neu', mode: 'auto-recent', limit: 5 },
          {
            id: 'festivals',
            label: 'Events',
            mode: 'tag',
            tags: ['Hackathon', 'Festival'],
            limit: 6,
          },
        ],
      },
      new Date('2027-01-02T12:00:00Z')
    );

    const neu = payload.circles.find((c) => c.id === 'aktuelles')?.itemKeys || [];
    const events = payload.circles.find((c) => c.id === 'festivals')?.itemKeys || [];

    // event:odd27 beats duplicate blog:2026-12-22-open-data-hackdays-2027
    expect(neu).toContain('event:odd27');
    expect(neu).not.toContain('blog:2026-12-22-open-data-hackdays-2027');

    // Duplicate odd26recap.mp4 collapsed; distinct years and dated blog recaps kept
    expect(events).toEqual([
      'event:odd27',
      'event:odd25',
      'blog:2024-07-das-fest',
      'blog:2024-06-07-bunte-nacht',
      'blog:2024-03-01-odd24-recap',
    ]);
  });

  it('prefers internal non-curated projects in Projekte circle and skips recurring meetups in Rückblick', () => {
    const sources: StoryBuildSources = {
      projects: [
        {
          id: 'curated-one',
          data: {
            title: 'Kuratiertes Projekt',
            date: '2026-11-01',
            teaser: 'Bereits im Best of.',
            image: '/assets/images/projects/c1/image.webp',
            imageAlt: 'C1',
            scope: 'internal',
            featured: true,
          },
        },
        {
          id: 'fresh-internal',
          data: {
            title: 'Eigenes Projekt',
            date: '2026-09-01',
            teaser: 'Eigenes OK-Lab-Projekt.',
            image: '/assets/images/projects/f1/image.webp',
            imageAlt: 'F1',
            scope: 'internal',
          },
        },
        {
          id: 'ext-one',
          data: {
            title: 'Externes Projekt',
            date: '2026-12-01',
            teaser: 'Fremdprojekt.',
            image: '/assets/images/projects/e1/image.webp',
            imageAlt: 'E1',
            scope: 'external',
          },
        },
        {
          id: 'old-internal',
          data: {
            title: 'Altes Projekt',
            date: '2024-01-01',
            teaser: 'Rückblick-Projekt.',
            image: '/assets/images/projects/o1/image.webp',
            imageAlt: 'O1',
            scope: 'internal',
          },
        },
      ],
      events: [
        {
          id: 'open-lab',
          data: {
            title: 'Open Lab',
            dates: ['2024-02-01'],
            teaser: 'Reguläres Treffen.',
            image: '/assets/images/events/open-lab/image.webp',
            imageAlt: 'Open Lab',
          },
        },
        {
          id: 'okl-hackt',
          data: {
            title: 'OK Lab HACKT@Entropia',
            dates: ['2024-03-01'],
            teaser: 'Regulärer Abend.',
            image: '/assets/images/events/hackt/image.webp',
            imageAlt: 'Hackt',
          },
        },
      ],
      blog: [],
      portale: [],
      datasets: [],
    };

    const { payload } = buildStoriesData(
      sources,
      {
        enabled: true,
        circles: [
          { id: 'best-of', label: 'Best of', mode: 'curated', items: ['project:curated-one'] },
          {
            id: 'projekte',
            label: 'Projekte',
            mode: 'collection',
            collections: ['projects'],
            limit: 3,
          },
          { id: 'archiv', label: 'Rückblick', mode: 'evergreen-daily', minAgeDays: 180, limit: 5 },
        ],
      },
      new Date('2027-01-02T12:00:00Z')
    );

    const projekte = payload.circles.find((c) => c.id === 'projekte')?.itemKeys || [];
    expect(projekte).toEqual([
      'project:fresh-internal',
      'project:old-internal',
      'project:curated-one',
    ]);

    const archiv = payload.circles.find((c) => c.id === 'archiv')?.evergreenPoolKeys || [];
    expect(archiv).toEqual(['project:old-internal']);
  });
});
