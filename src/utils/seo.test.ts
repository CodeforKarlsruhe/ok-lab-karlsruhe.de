import { describe, it, expect, vi } from 'vitest';

vi.mock('astro:content', () => ({
  getCollection: vi.fn(),
}));

import {
  DEFAULT_DESCRIPTION,
  SITE_URL,
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildDatasetJsonLd,
  buildEventJsonLd,
  buildOrganizationJsonLd,
  buildProjectJsonLd,
  buildWebsiteJsonLd,
  serializeJsonLd,
  toAbsoluteUrl,
  toMetaDescription,
} from './seo';

describe('SEO URL helpers', () => {
  it('converts relative paths to absolute URLs and preserves full URLs', () => {
    expect(toAbsoluteUrl('/assets/images/okl.svg')).toBe(`${SITE_URL}/assets/images/okl.svg`);
    expect(toAbsoluteUrl('assets/images/okl.svg', 'https://example.org/')).toBe(
      'https://example.org/assets/images/okl.svg'
    );
    expect(toAbsoluteUrl('https://cdn.example.org/img.png')).toBe(
      'https://cdn.example.org/img.png'
    );
    expect(toAbsoluteUrl('//assets/test.webp')).toBe(`${SITE_URL}/assets/test.webp`);
  });

  it('normalizes canonical URLs without query, hash, double slashes, or trailing slash', () => {
    expect(buildCanonicalUrl('/')).toBe(`${SITE_URL}/`);
    expect(buildCanonicalUrl('///')).toBe(`${SITE_URL}/`);
    expect(buildCanonicalUrl('/projekte/ris-ki/')).toBe(`${SITE_URL}/projekte/ris-ki`);
    expect(buildCanonicalUrl('/suche?q=klima#top')).toBe(`${SITE_URL}/suche`);
    expect(buildCanonicalUrl('events//odd27/?ref=1', new URL('https://example.org/'))).toBe(
      'https://example.org/events/odd27'
    );
  });
});

describe('toMetaDescription', () => {
  it('falls back to DEFAULT_DESCRIPTION for empty or tag-only input', () => {
    expect(toMetaDescription()).toBe(DEFAULT_DESCRIPTION);
    expect(toMetaDescription('   ')).toBe(DEFAULT_DESCRIPTION);
    expect(toMetaDescription('{% table %}{% /table %}<br>')).toBe(DEFAULT_DESCRIPTION);
  });

  it('strips Markdoc tags, HTML tags, and Markdown formatting', () => {
    const raw =
      '# Überschrift\n{% callout type="info" %}Hinweis{% /callout %} <a href="https://example.org"><strong>Offene</strong> Daten</a> für [Karlsruhe](https://karlsruhe.de).';
    expect(toMetaDescription(raw)).toBe('Hinweis Offene Daten für Karlsruhe.');
  });

  it('truncates long descriptions at a word boundary with ellipsis', () => {
    const longText =
      'Dies ist ein sehr langer Beschreibungstext über offene Daten, Umweltsensoren, kommunale Transparenz und quelloffene Werkzeuge für alle Bürgerinnen und Bürger in Karlsruhe und Umgebung.';
    const result = toMetaDescription(longText, 80);
    expect(result.endsWith('…')).toBe(true);
    expect(result.length).toBeLessThanOrEqual(80);
    expect(result).not.toMatch(/\s…$/);

    const defaultResult = toMetaDescription(longText);
    expect(defaultResult.endsWith('…')).toBe(true);
    expect(defaultResult.length).toBeLessThanOrEqual(155);
  });
});

describe('serializeJsonLd', () => {
  it('escapes "<" as "\\u003c" to prevent script tag breakout', () => {
    const serialized = serializeJsonLd({
      name: 'Test </script><script>alert(1)</script>',
    });
    expect(serialized).not.toContain('<');
    expect(serialized).toContain('\\u003c/script>');
  });
});

describe('JSON-LD builders', () => {
  it('builds Organization, WebSite, and BreadcrumbList schemas', () => {
    const org = buildOrganizationJsonLd();
    expect(org['@context']).toBe('https://schema.org');
    expect(org['@type']).toBe('Organization');
    expect(org.alternateName).toBe('Code for Karlsruhe');
    expect(org.logo).toBe(`${SITE_URL}/assets/images/okl.svg`);
    expect(Array.isArray(org.sameAs)).toBe(true);
    expect((org.sameAs as string[]).length).toBe(4);

    const site = buildWebsiteJsonLd();
    expect(site['@type']).toBe('WebSite');
    expect(site.inLanguage).toBe('de');
    expect((site.potentialAction as Record<string, unknown>).target).toBe(
      `${SITE_URL}/suche?q={search_term_string}`
    );

    const crumbs = buildBreadcrumbJsonLd([
      { name: 'Startseite', path: '/' },
      { name: 'Projekte', path: '/projekte/' },
    ]);
    expect(crumbs['@type']).toBe('BreadcrumbList');
    expect(crumbs.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Startseite', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Projekte', item: `${SITE_URL}/projekte` },
    ]);
  });

  it('builds SoftwareSourceCode for projects with repoUrl and CreativeWork otherwise', () => {
    const withRepo = buildProjectJsonLd(
      {
        id: 'ris-ki',
        data: {
          title: 'RIS-KI',
          teaser: 'KI-Suche für Ratsinformationen',
          repoUrl: 'https://github.com/CodeforKarlsruhe/ris-ki',
          projectUrl: 'https://karlsruhe.ris-ki.de',
          image: '/assets/images/ris-ki.webp',
          date: '2026-01-15',
          tags: ['RIS', 'KI'],
        },
      },
      [{ data: { name: 'Joachim Olma' } }],
      [{ data: { name: 'OK Lab Karlsruhe', url: SITE_URL } }]
    );
    expect(withRepo['@type']).toBe('SoftwareSourceCode');
    expect(withRepo.codeRepository).toBe('https://github.com/CodeforKarlsruhe/ris-ki');
    expect(withRepo.sameAs).toBe('https://karlsruhe.ris-ki.de');
    expect(withRepo.mainEntityOfPage).toBe(`${SITE_URL}/projekte/ris-ki`);
    expect(withRepo.datePublished).toBe('2026-01-15');
    expect(withRepo.contributor).toEqual([{ '@type': 'Person', name: 'Joachim Olma' }]);

    const withoutRepo = buildProjectJsonLd({
      id: 'ideen-projekt',
      data: {
        title: 'Idee',
        teaser: 'Nur eine Projektidee',
      },
    });
    expect(withoutRepo['@type']).toBe('CreativeWork');
    expect(withoutRepo.codeRepository).toBeUndefined();
    expect(withoutRepo.author).toBeUndefined();
  });

  it('returns null for events without a valid date and handles timed/multi-day events', () => {
    expect(
      buildEventJsonLd({
        id: 'ohne-datum',
        data: { title: 'Termin folgt', dates: [] },
      })
    ).toBeNull();

    const single = buildEventJsonLd({
      id: 'open-lab',
      data: {
        title: 'Open Lab Abend',
        teaser: 'Monatliches Treffen',
        dates: ['2099-05-12', '2099-06-09'],
        isRegularMeeting: true,
        startTime: '19:00',
        endTime: '21:30',
        location: 'Impact Hub Karlsruhe',
        registrationUrl: 'https://example.org/anmeldung',
      },
    });
    expect(single).not.toBeNull();
    expect(single!['@type']).toBe('Event');
    expect(single!.startDate).toBe('2099-05-12T19:00:00');
    expect(single!.endDate).toBe('2099-05-12T21:30:00');
    expect(single!.isAccessibleForFree).toBe(true);
    expect(single!.offers).toEqual({
      '@type': 'Offer',
      price: 0,
      priceCurrency: 'EUR',
      url: 'https://example.org/anmeldung',
    });

    const multiDay = buildEventJsonLd({
      id: 'odd27',
      data: {
        title: 'Open Data Hackdays 2027',
        dates: ['2027-03-05', '2027-03-06'],
        startTime: '10:00',
        endTime: '18:00',
      },
    });
    expect(multiDay!.startDate).toBe('2027-03-05T10:00:00');
    expect(multiDay!.endDate).toBe('2027-03-06T18:00:00');
  });

  it('builds Dataset and BlogPosting schemas cleanly', () => {
    const dataset = buildDatasetJsonLd(
      {
        id: 'baumkataster',
        data: {
          title: 'Baumkataster Karlsruhe',
          description: 'Alle städtischen Straßenbäume.',
          url: 'https://transparenz.karlsruhe.de/baumkataster',
          formats: ['geojson', 'csv'],
          tags: ['Umwelt'],
        },
      },
      [{ data: { name: 'Stadt Karlsruhe', url: 'https://karlsruhe.de' } }]
    );
    expect(dataset['@type']).toBe('Dataset');
    expect(dataset.sameAs).toBe('https://transparenz.karlsruhe.de/baumkataster');
    expect(dataset.distribution).toEqual([
      {
        '@type': 'DataDownload',
        encodingFormat: 'GEOJSON',
        contentUrl: 'https://transparenz.karlsruhe.de/baumkataster',
      },
      {
        '@type': 'DataDownload',
        encodingFormat: 'CSV',
        contentUrl: 'https://transparenz.karlsruhe.de/baumkataster',
      },
    ]);

    const post = buildBlogPostingJsonLd(
      {
        id: '2026-03-10-odd26',
        body: 'Rückblick auf die **Open Data Hackdays** in Karlsruhe.',
        data: {
          title: '',
          date: '2026-03-10',
          tags: ['ODD26'],
        },
      },
      undefined
    );
    expect(post['@type']).toBe('BlogPosting');
    expect(post.headline).toBe('Rückblick auf die Open Data Hackdays in Karlsruhe.');
    expect(post.datePublished).toBe('2026-03-10');
    expect((post.author as Record<string, unknown>)['@type']).toBe('Organization');
  });
});
