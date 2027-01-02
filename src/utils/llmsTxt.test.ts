import { describe, it, expect, vi } from 'vitest';

vi.mock('astro:content', () => ({
  getCollection: vi.fn(),
  getEntry: vi.fn(),
}));

import type { CollectionEntry } from 'astro:content';
import { buildLlmsTxt } from './llmsTxt';

function mockProject(
  id: string,
  overrides: Partial<CollectionEntry<'projects'>['data']> = {}
): CollectionEntry<'projects'> {
  return {
    id,
    collection: 'projects',
    body: '',
    data: {
      title: `Projekt ${id}`,
      teaser: `Kurzbeschreibung für ${id}.`,
      scope: 'internal',
      status: 'active',
      category: 'Daten & Tools',
      tags: [],
      personIds: [],
      organizationIds: [],
      datasetIds: [],
      relatedProjectIds: [],
      externalLinks: [],
      featured: false,
      press: [],
      ...overrides,
    },
  } as CollectionEntry<'projects'>;
}

function mockEvent(
  id: string,
  overrides: Partial<CollectionEntry<'events'>['data']> = {}
): CollectionEntry<'events'> {
  return {
    id,
    collection: 'events',
    body: '',
    data: {
      title: `Event ${id}`,
      teaser: `Teaser für ${id}.`,
      category: 'Treffen',
      tags: [],
      isRegularMeeting: false,
      dates: ['2026-10-10'],
      featured: false,
      pinned: false,
      registrationOpen: false,
      personIds: [],
      organizationIds: ['ok-lab-karlsruhe'],
      projectIds: [],
      datasetIds: [],
      externalLinks: [],
      galleryImages: [],
      facts: [],
      schedule: [],
      time: '19:00 Uhr',
      ...overrides,
    },
  } as CollectionEntry<'events'>;
}

function mockDataset(
  id: string,
  overrides: Partial<CollectionEntry<'datasets'>['data']> = {}
): CollectionEntry<'datasets'> {
  return {
    id,
    collection: 'datasets',
    body: '',
    data: {
      title: `Datensatz ${id}`,
      description: `Beschreibung für ${id}.`,
      publisherIds: [],
      url: `https://transparenz.karlsruhe.de/${id}`,
      tags: [],
      formats: ['CSV'],
      personIds: [],
      ...overrides,
    },
  } as CollectionEntry<'datasets'>;
}

describe('buildLlmsTxt', () => {
  const now = new Date('2026-06-15T12:00:00Z');

  it('emits llmstxt.org heading, summary blockquote, core sections and clean absolute URLs', () => {
    const out = buildLlmsTxt(
      {
        home: {
          data: {
            title: 'Start',
            hero: {
              lead: 'Wir erschließen **offene Daten** für Karlsruhe und bauen quelloffene Werkzeuge.',
            },
          },
        },
        projects: [mockProject('ris-ki', { title: 'RIS-KI', featured: true })],
        events: [mockEvent('odd27', { title: 'Open Data HackDays 2027', dates: ['2027-03-06'] })],
        datasets: [
          mockDataset('radverkehr', {
            title: 'Radverkehrszählstellen',
            teaser: 'Tageswerte aus Karlsruhe.',
          }),
        ],
      },
      'https://ok-lab-karlsruhe.de///',
      now
    );

    expect(out.startsWith('# OK Lab Karlsruhe\n\n> Wir erschließen offene Daten')).toBe(true);
    expect(out.endsWith('\n')).toBe(true);

    for (const heading of [
      '## Hauptseiten',
      '## Maschinenlesbare Endpunkte',
      '## Ausgewählte & aktive Projekte',
      '## Kommende Termine & regelmäßige Treffen',
      '## Offene Datensätze',
      '## Kontakt & Kanäle',
    ]) {
      expect(out).toContain(heading);
    }

    // No double slashes in any URL path
    const urls = [...out.matchAll(/https?:\/\/[^\s)]+/g)].map((m) => m[0]);
    expect(urls.length).toBeGreaterThan(10);
    for (const u of urls) {
      expect(u.replace(/^https?:\/\//, '')).not.toContain('//');
    }

    expect(out).toContain('https://ok-lab-karlsruhe.de/presse');
    expect(out).toContain('https://ok-lab-karlsruhe.de/blog/rss.xml');
    expect(out).toContain('https://ok-lab-karlsruhe.de/projects/projectlist.json');
    expect(out).toContain('https://ok-lab-karlsruhe.de/search-index.json');
    expect(out).toContain('https://ok-lab-karlsruhe.de/sitemap-index.xml');
    expect(out).toContain('mailto:info@ok-lab-karlsruhe.de');
    expect(out).toContain('https://github.com/CodeforKarlsruhe');
    expect(out).toContain('https://www.instagram.com/codeforka/');
    expect(out).toContain('https://www.youtube.com/@ok-lab-karlsruhe');
    expect(out).toContain('https://karlsruhe-social.de/@OKLabKA');
    expect(out).toContain('https://feddit.org/c/opendata_ka');
  });

  it('orders featured, active internal, idea, and recommended external projects without duplicates', () => {
    const out = buildLlmsTxt(
      {
        projects: [
          mockProject('idea-1', { title: 'Zukunfts-Hub', scope: 'idea', status: 'idea' }),
          mockProject('active-1', { title: 'Alpha Aktiv', scope: 'internal', status: 'active' }),
          mockProject('featured-completed', {
            title: 'Zeta Highlight',
            scope: 'internal',
            status: 'completed',
            featured: true,
          }),
          mockProject('featured-active', {
            title: 'Beta Highlight',
            scope: 'internal',
            status: 'active',
            featured: true,
          }),
          mockProject('featured-active', {
            title: 'Beta Highlight',
            scope: 'internal',
            status: 'active',
            featured: true,
          }),
          mockProject('completed-normal', {
            title: 'Altprojekt',
            scope: 'internal',
            status: 'completed',
          }),
          mockProject('ext-2', {
            title: 'Beta Empfehlung',
            scope: 'external',
            status: 'active',
          }),
          mockProject('ext-1', {
            title: 'Alpha Empfehlung',
            scope: 'external',
            status: 'active',
            featured: true,
          }),
          mockProject('ext-1', {
            title: 'Alpha Empfehlung',
            scope: 'external',
            status: 'active',
            featured: true,
          }),
        ],
        events: [],
        datasets: [],
      },
      'https://ok-lab-karlsruhe.de',
      now
    );

    expect(out).toContain('4 eigene Projekte, 1 Ideen-Hub, 2 empfohlene externe Projekte');
    expect(out).toContain('zentrales Verzeichnis für Civic-Tech- und Open-Source-Projekte');
    expect(out).toContain('https://ok-lab-karlsruhe.de/projekte#verwandte');

    const iBeta = out.indexOf('[Beta Highlight]');
    const iZeta = out.indexOf('[Zeta Highlight (abgeschlossen)]');
    const iAlpha = out.indexOf('[Alpha Aktiv]');
    const iIdea = out.indexOf('[Zukunfts-Hub (Idee)]');
    const iCompleted = out.indexOf('[Altprojekt (abgeschlossen)]');
    const iExtHeading = out.indexOf(
      '## Verzeichnis empfohlener Civic-Tech-Projekte (Karlsruhe & Region)'
    );
    const iExtAlpha = out.indexOf('[Alpha Empfehlung]');
    const iExtBeta = out.indexOf('[Beta Empfehlung]');

    expect(iBeta).toBeGreaterThan(-1);
    expect(iZeta).toBeGreaterThan(iBeta);
    expect(iAlpha).toBeGreaterThan(iZeta);
    expect(iIdea).toBeGreaterThan(iAlpha);
    expect(iCompleted).toBeGreaterThan(iIdea);
    expect(iExtHeading).toBeGreaterThan(iCompleted);
    expect(iExtAlpha).toBeGreaterThan(iExtHeading);
    expect(iExtBeta).toBeGreaterThan(iExtAlpha);

    // Deduplicated and includes completed internal projects labeled as completed
    expect(out.match(/\/projekte\/featured-active\/\)/g)).toHaveLength(1);
    expect(out.match(/\/projekte\/ext-1\/\)/g)).toHaveLength(1);
    expect(out).toContain(
      '[Altprojekt (abgeschlossen)](https://ok-lab-karlsruhe.de/projekte/completed-normal/)'
    );
  });

  it('includes regular meetings with rhythm, sorts upcoming events soonest first, and skips past non-regular events', () => {
    const out = buildLlmsTxt(
      {
        projects: [],
        events: [
          mockEvent('past-ev', { title: 'Vergangener Workshop', dates: ['2025-02-01'] }),
          mockEvent('later-ev', { title: 'Späterer Termin', dates: ['2026-11-20'] }),
          mockEvent('soon-ev', { title: 'Nächster Termin', dates: ['2026-07-05'] }),
          mockEvent('soon-ev', { title: 'Nächster Termin', dates: ['2026-07-05'] }),
          mockEvent('regular-ev', {
            title: 'Open Lab',
            isRegularMeeting: true,
            rhythm: 'Jeden 2. Dienstag im Monat ab 19:00 Uhr',
            dates: ['2025-01-14'],
          }),
        ],
        datasets: [
          mockDataset('b-ds', { title: 'Umweltdaten', description: 'Luftwerte in Karlsruhe.' }),
          mockDataset('a-ds', { title: 'Ämterdaten', teaser: 'Offene Verwaltungsdaten.' }),
        ],
      },
      'https://ok-lab-karlsruhe.de',
      now
    );

    const iRegular = out.indexOf('[Open Lab]');
    const iSoon = out.indexOf('[Nächster Termin]');
    const iLater = out.indexOf('[Späterer Termin]');

    expect(iRegular).toBeGreaterThan(-1);
    expect(out).toContain('Jeden 2. Dienstag im Monat ab 19:00 Uhr');
    expect(iSoon).toBeGreaterThan(iRegular);
    expect(iLater).toBeGreaterThan(iSoon);
    expect(out).not.toContain('past-ev');
    expect(out.match(/\/events\/soon-ev\/\)/g)).toHaveLength(1);

    // German alphabetical dataset ordering (Ämterdaten before Umweltdaten)
    const iA = out.indexOf('[Ämterdaten]');
    const iU = out.indexOf('[Umweltdaten]');
    expect(iA).toBeGreaterThan(-1);
    expect(iU).toBeGreaterThan(iA);
  });

  it('handles empty collections and missing home entry cleanly', () => {
    const out = buildLlmsTxt({ projects: [], events: [], datasets: [] }, undefined, now);

    expect(out).toContain('# OK Lab Karlsruhe');
    expect(out).toContain('> Das OK Lab Karlsruhe erschließt öffentliche Daten');
    expect(out).toContain('Aktuell sind keine Projekte hinterlegt.');
    expect(out).toContain(
      'Aktuell sind keine kommenden Termine oder regelmäßigen Treffen hinterlegt.'
    );
    expect(out).toContain('Aktuell sind keine Datensätze hinterlegt.');
  });

  it('includes portals and latest 10 blog posts (handling empty titles)', () => {
    const portals = [
      {
        id: 'basemap-de',
        collection: 'portale',
        data: {
          title: 'basemap.de',
          description: 'Amtliche Basiskarten für Deutschland.',
          region: 'deutschland',
          url: 'https://basemap.de/',
          tags: [],
          organizationIds: [],
          relatedProjectIds: [],
          subItems: [],
        },
      } as unknown as CollectionEntry<'portale'>,
    ];
    const blog = Array.from({ length: 12 }, (_, idx) => ({
      id: `post-${String(idx + 1).padStart(2, '0')}`,
      collection: 'blog',
      body: `Inhalt für Beitrag ${idx + 1}.`,
      data: {
        title: idx === 11 ? '' : `Beitrag ${idx + 1}`,
        date: `2026-01-${String(idx + 1).padStart(2, '0')}`,
        tags: [],
        projectIds: [],
        eventIds: [],
        datasetIds: [],
      },
    })) as unknown as CollectionEntry<'blog'>[];

    const out = buildLlmsTxt(
      { projects: [], events: [], datasets: [], portals, blog },
      undefined,
      now
    );
    expect(out).toContain('## Datenportale');
    expect(out).toContain('[basemap.de](https://ok-lab-karlsruhe.de/daten/portale/basemap-de/)');
    expect(out).toContain('## Aktuelle Blog-Beiträge');
    expect(out).toContain('[Inhalt für Beitrag 12.](https://ok-lab-karlsruhe.de/blog/post-12/)');
    expect(out).toContain('/blog/post-03/');
    expect(out).not.toContain('/blog/post-02/');
    expect(out).not.toContain('/blog/post-01/');
  });
});
