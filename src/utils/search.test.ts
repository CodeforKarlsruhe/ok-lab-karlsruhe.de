import { describe, it, expect } from 'vitest';
import {
  escapeHtml,
  sanitizeUrl,
  highlightHtml,
  stripMarkdownForSearch,
  SEARCH_FUSE_OPTIONS,
  extractNotFoundQuery,
  buildSearchUrlParams,
  computeSearchTypeCounts,
  filterSearchDocs,
  formatSearchStatusText,
  isContentDoc,
  matchesSearchTypeFilter,
  normalizeSearchTypeParam,
  typeIcons,
  type SearchDoc,
} from './search';

describe('search utils', () => {
  describe('escapeHtml', () => {
    it('escapes HTML special characters', () => {
      expect(escapeHtml('<script>alert("xss")&\'</script>')).toBe(
        '&lt;script&gt;alert(&quot;xss&quot;)&amp;&#39;&lt;/script&gt;'
      );
    });

    it('handles empty string', () => {
      expect(escapeHtml('')).toBe('');
    });
  });

  describe('sanitizeUrl', () => {
    it('allows relative paths and anchors', () => {
      expect(sanitizeUrl('/projekte/klima')).toBe('/projekte/klima');
      expect(sanitizeUrl('#details')).toBe('#details');
    });

    it('allows safe http and https URLs', () => {
      expect(sanitizeUrl('https://example.com/api?q=1')).toBe('https://example.com/api?q=1');
      expect(sanitizeUrl('http://insecure.org')).toBe('http://insecure.org');
      expect(sanitizeUrl('mailto:info@ok-lab-karlsruhe.de')).toBe(
        'mailto:info@ok-lab-karlsruhe.de'
      );
    });

    it('blocks dangerous javascript: URIs', () => {
      expect(sanitizeUrl('javascript:alert(document.cookie)')).toBe('#');
      expect(
        sanitizeUrl('javascript:/*--></title></style></textarea>*/<script>alert(1)</script>')
      ).toBe('#');
    });

    it('blocks invalid/unsupported protocols', () => {
      expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBe('#');
      expect(sanitizeUrl('file:///etc/passwd')).toBe('#');
    });

    it('handles empty or undefined values', () => {
      expect(sanitizeUrl('')).toBe('#');
      expect(sanitizeUrl(undefined)).toBe('#');
    });
  });

  describe('highlightHtml', () => {
    it('highlights matching term with strong tag', () => {
      const result = highlightHtml('Offene Daten für Karlsruhe', 'Daten');
      expect(result).toBe('Offene <strong class="highlight-match">Daten</strong> für Karlsruhe');
    });

    it('is case-insensitive', () => {
      const result = highlightHtml('Karlsruhe Open Data', 'karlsruhe');
      expect(result).toBe('<strong class="highlight-match">Karlsruhe</strong> Open Data');
    });

    it('handles multiple search terms', () => {
      const result = highlightHtml('Klima und Mobilität in Karlsruhe', 'Klima Mobilität');
      expect(result).toBe(
        '<strong class="highlight-match">Klima</strong> und <strong class="highlight-match">Mobilität</strong> in Karlsruhe'
      );
    });

    it('does not corrupt HTML entities when searching for entity substrings', () => {
      // If user searches "amp", it must not corrupt &amp;
      const result = highlightHtml('Klima & Umwelt', 'amp');
      expect(result).toBe('Klima &amp; Umwelt');
    });

    it('safely escapes special characters inside matching query', () => {
      const result = highlightHtml('Comparison: A < B', '<');
      expect(result).toBe('Comparison: A <strong class="highlight-match">&lt;</strong> B');
    });

    it('returns escaped string when query is empty', () => {
      expect(highlightHtml('A & B', '')).toBe('A &amp; B');
      expect(highlightHtml('A & B', '   ')).toBe('A &amp; B');
    });
  });

  describe('SearchDoc person filtering & indexing', () => {
    const sampleDocs = [
      {
        id: 'project-baum',
        title: 'Baumkataster',
        description: 'Baumdaten visualisieren',
        type: 'project' as const,
        typeLabel: 'Lab-Projekt',
        url: '/projekte/baumkataster',
        personIds: ['andreas-kugel', 'daniel-schwarz'],
        personNames: ['Dr. Andreas Kugel', 'Daniel Schwarz'],
      },
      {
        id: 'event-odd24',
        title: 'Open Data Day 2024',
        description: 'Hackathon für Open Data',
        type: 'event' as const,
        typeLabel: 'Event',
        url: '/events/odd24',
        personIds: ['andreas-kugel', 'martin-weis'],
        personNames: ['Dr. Andreas Kugel', 'Martin Weis'],
      },
      {
        id: 'dataset-fahrrad',
        title: 'Fahrradunfälle',
        description: 'Unfalldaten der Polizei',
        type: 'dataset' as const,
        typeLabel: 'Datensatz',
        url: '/daten/ka-fahrradunfaelle',
        personIds: ['max-liesegang'],
        personNames: ['Maximilian Liesegang'],
      },
    ];

    it('filters documents accurately by personId', () => {
      const andreasDocs = sampleDocs.filter((doc) => doc.personIds?.includes('andreas-kugel'));
      expect(andreasDocs).toHaveLength(2);
      expect(andreasDocs.map((d) => d.id)).toEqual(['project-baum', 'event-odd24']);

      const maxDocs = sampleDocs.filter((doc) => doc.personIds?.includes('max-liesegang'));
      expect(maxDocs).toHaveLength(1);
      expect(maxDocs[0].id).toBe('dataset-fahrrad');
    });

    it('finds documents by person name via Fuse.js keys', async () => {
      const Fuse = (await import('fuse.js')).default;
      const fuse = new Fuse(sampleDocs, {
        keys: [
          { name: 'title', weight: 0.4 },
          { name: 'personNames', weight: 0.25 },
        ],
        threshold: 0.35,
      });

      const results = fuse.search('Andreas');
      expect(results.length).toBeGreaterThanOrEqual(2);
      expect(results.map((r) => r.item.id)).toContain('project-baum');
      expect(results.map((r) => r.item.id)).toContain('event-odd24');

      const maxResults = fuse.search('Liesegang');
      expect(maxResults).toHaveLength(1);
      expect(maxResults[0].item.id).toBe('dataset-fahrrad');
    });
  });

  describe('tag & organization search support', () => {
    it('provides SVG icon paths for tag, organization and blog types', () => {
      expect(typeIcons.tag).toBeTruthy();
      expect(typeIcons.organization).toBeTruthy();
      expect(typeIcons.blog).toBeTruthy();
    });

    it('filters SearchDocs by tag and organizationIds and matches pill groups', async () => {
      const docs: SearchDoc[] = [
        {
          id: 'project-1',
          title: 'Klimadashboard',
          description: 'Klima',
          type: 'project',
          typeLabel: 'Lab-Projekt',
          url: '/projekte/klimadashboard',
          tags: ['Klima', 'Open Data'],
          organizationIds: ['stadt-karlsruhe'],
          organizationNames: ['Stadt Karlsruhe'],
        },
        {
          id: 'idea-1',
          title: 'Baum-Idee',
          description: 'Idee',
          type: 'idea',
          typeLabel: 'Ideenschmiede',
          url: '/projekte/baum-idee',
          tags: ['Umwelt'],
          organizationIds: [],
          organizationNames: [],
        },
        {
          id: 'portal-1',
          title: 'Transparenzportal',
          description: 'Portal',
          type: 'portal',
          typeLabel: 'Portal',
          url: 'https://transparenz.karlsruhe.de',
          tags: [],
        },
      ];

      const matchesTag = (tag: string) =>
        docs.filter((d) => d.tags?.some((t) => t.toLowerCase() === tag.toLowerCase()));
      expect(matchesTag('open data').map((d) => d.id)).toEqual(['project-1']);

      const byOrg = docs.filter((d) => d.organizationIds?.includes('stadt-karlsruhe'));
      expect(byOrg.map((d) => d.id)).toEqual(['project-1']);

      const projectGroup = docs.filter((d) => d.type === 'project' || d.type === 'idea');
      expect(projectGroup.map((d) => d.id)).toEqual(['project-1', 'idea-1']);

      const datasetGroup = docs.filter((d) => d.type === 'dataset' || d.type === 'portal');
      expect(datasetGroup.map((d) => d.id)).toEqual(['portal-1']);

      const blogDoc: SearchDoc = {
        id: 'blog-1',
        title: 'Zu Gast bei Effekte',
        description: 'Rückblick',
        type: 'blog',
        typeLabel: 'Blog',
        url: '/blog/2026-effekte',
        tags: ['Open Data'],
      };
      expect([...docs, blogDoc].filter((d) => d.type === 'blog').map((d) => d.id)).toEqual([
        'blog-1',
      ]);
    });
  });

  describe('stripMarkdownForSearch', () => {
    it('strips HTML comments, Markdoc tags, and Markdown syntax while preserving text', () => {
      const md = [
        '<!-- hidden comment -->',
        '## Überschrift',
        '{% table %}',
        '| Spalte | Wert |',
        '{% /table %}',
        'Text mit [Linktext](https://example.com) und ![Alt-Text](/img.webp).',
        '{% video src="/clip.mp4" /%}',
      ].join('\n');

      const stripped = stripMarkdownForSearch(md);
      expect(stripped).toBe('Überschrift Spalte Wert Text mit Linktext und Alt-Text.');
      expect(stripped).not.toContain('hidden comment');
      expect(stripped).not.toContain('{%');
    });

    it('handles undefined and empty input', () => {
      expect(stripMarkdownForSearch(undefined)).toBe('');
      expect(stripMarkdownForSearch('')).toBe('');
    });
  });

  describe('SEARCH_FUSE_OPTIONS slug and body search', () => {
    it('matches by slug and body, ranks title above body, and avoids prefixed id false matches', async () => {
      const Fuse = (await import('fuse.js')).default;
      const docs: SearchDoc[] = [
        {
          id: 'project-ris-ki',
          slug: 'ris-ki',
          title: 'Rathaus KI',
          description: 'Stadtratsvorlagen analysieren',
          body: 'Experiment mit Sprachmodellen im Gemeinderat.',
          type: 'project',
          typeLabel: 'Lab-Projekt',
          url: '/projekte/ris-ki',
        },
        {
          id: 'project-sensor',
          slug: 'ka-open-sense',
          title: 'Feinstaubsensor',
          description: 'Messwerte in Karlsruhe',
          body: 'Verknüpft mit dem Thema Nanodet und TensorFlow.',
          type: 'project',
          typeLabel: 'Lab-Projekt',
          url: '/projekte/ka-open-sense',
        },
        {
          id: 'project-nanodet',
          slug: 'kikaefer',
          title: 'Nanodet Insekten-Erkennung',
          description: 'Bildverarbeitung',
          body: 'Kamera am Gerät.',
          type: 'project',
          typeLabel: 'Lab-Projekt',
          url: '/projekte/kikaefer',
        },
      ];

      const fuse = new Fuse(docs, SEARCH_FUSE_OPTIONS);

      const bySlug = fuse.search('ris-ki');
      expect(bySlug[0]?.item.slug).toBe('ris-ki');

      const byBody = fuse.search('TensorFlow');
      expect(byBody.map((r) => r.item.slug)).toContain('ka-open-sense');

      const ranked = fuse.search('Nanodet');
      expect(ranked[0]?.item.slug).toBe('kikaefer');

      // "project" must not match all docs via their prefixed `project-*` id
      const prefixProbe = fuse.search('project-ris');
      expect(prefixProbe.every((r) => r.item.slug !== 'ka-open-sense')).toBe(true);
    });
  });

  describe('extractNotFoundQuery', () => {
    it('extracts normalized query from the last path segment', () => {
      expect(extractNotFoundQuery('/projekte/ris-ki')).toBe('ris ki');
      expect(extractNotFoundQuery('/alt/baumkataster')).toBe('baumkataster');
      expect(extractNotFoundQuery('/projekte/ris-ki/')).toBe('ris ki');
      expect(extractNotFoundQuery('///foo/bar///')).toBe('bar');
      expect(extractNotFoundQuery('/events/open_data-day')).toBe('open data day');
    });

    it('strips common static extensions and decodes German umlauts safely', () => {
      expect(extractNotFoundQuery('/events/odd-2025.html')).toBe('odd 2025');
      expect(extractNotFoundQuery('/old/page.php')).toBe('page');
      expect(extractNotFoundQuery('/themen/mobilit%C3%A4t')).toBe('mobilität');
      expect(() => extractNotFoundQuery('/bad/%E0%A4%A')).not.toThrow();
    });

    it('returns empty string for root, 404, index, and single-char segments', () => {
      expect(extractNotFoundQuery('/')).toBe('');
      expect(extractNotFoundQuery('/404')).toBe('');
      expect(extractNotFoundQuery('/404.html')).toBe('');
      expect(extractNotFoundQuery('/index.html')).toBe('');
      expect(extractNotFoundQuery('/a')).toBe('');
    });

    it('finds relevant top-3 matches when paired with Fuse.js', async () => {
      const Fuse = (await import('fuse.js')).default;
      const docs: SearchDoc[] = [
        {
          id: 'project-ris-ki',
          slug: 'ris-ki',
          title: 'RIS-KI',
          description: 'Stadtratsvorlagen analysieren',
          type: 'project',
          typeLabel: 'Lab-Projekt',
          url: '/projekte/ris-ki',
        },
        {
          id: 'project-ris-hub',
          slug: 'ris-hub-karlsruhe',
          title: 'RIS Hub Karlsruhe',
          description: 'Sammlung rund um Ratsinformationssysteme',
          type: 'idea',
          typeLabel: 'Idee',
          url: '/projekte/ris-hub-karlsruhe',
        },
        {
          id: 'event-odd25',
          slug: 'odd-2025',
          title: 'Open Data Day 2025',
          description: 'Hackathon 2025',
          type: 'event',
          typeLabel: 'Event',
          url: '/events/odd-2025',
        },
        {
          id: 'project-unrelated',
          slug: 'baumkataster',
          title: 'Baumkataster',
          description: 'Bäume in Karlsruhe',
          type: 'project',
          typeLabel: 'Lab-Projekt',
          url: '/projekte/baumkataster',
        },
      ];

      const query = extractNotFoundQuery('/alt/ris-ki-2025/');
      expect(query).toBe('ris ki 2025');
      const fuse = new Fuse(docs, SEARCH_FUSE_OPTIONS);
      const direct = fuse.search(extractNotFoundQuery('/alt/ris-ki/'));
      expect(direct[0]?.item.slug).toBe('ris-ki');
      expect(direct.some((r) => r.item.slug === 'baumkataster')).toBe(false);
    });
  });

  describe('shared search filter & URL helpers', () => {
    const sampleDocs: SearchDoc[] = [
      {
        id: 'project-1',
        title: 'Klimakarte',
        description: 'Klima',
        type: 'project',
        typeLabel: 'Lab-Projekt',
        url: '/projekte/klimakarte',
        tags: ['Klima', 'Open Data'],
        personIds: ['anna'],
        organizationIds: ['stadt-ka'],
      },
      {
        id: 'idea-1',
        title: 'Radidee',
        description: 'Idee',
        type: 'idea',
        typeLabel: 'Idee',
        url: '/projekte/radidee',
        tags: ['Mobilität'],
        personIds: ['ben'],
        organizationIds: ['adfc'],
      },
      {
        id: 'portal-1',
        title: 'Datenportal',
        description: 'Portal',
        type: 'portal',
        typeLabel: 'Portal',
        url: '/daten/portale/portal-1',
        tags: ['open data'],
      },
      {
        id: 'event-1',
        title: 'Treffen',
        description: 'Event',
        type: 'event',
        typeLabel: 'Event',
        url: '/events/treffen',
      },
      {
        id: 'person-anna',
        title: 'Anna',
        description: 'Mitglied',
        type: 'person',
        typeLabel: 'Person',
        url: '/suche?person=anna',
      },
    ];

    it('distinguishes content docs from meta entries', () => {
      expect(isContentDoc({ type: 'project' })).toBe(true);
      expect(isContentDoc({ type: 'person' })).toBe(false);
      expect(isContentDoc({ type: 'tag' })).toBe(false);
      expect(isContentDoc({ type: 'organization' })).toBe(false);
    });

    it('groups ideas under project and portals under dataset and normalizes URL params', () => {
      expect(matchesSearchTypeFilter('idea', 'project')).toBe(true);
      expect(matchesSearchTypeFilter('portal', 'dataset')).toBe(true);
      expect(matchesSearchTypeFilter('event', 'project')).toBe(false);
      expect(matchesSearchTypeFilter('event', 'all')).toBe(true);
      expect(normalizeSearchTypeParam('idea')).toBe('project');
      expect(normalizeSearchTypeParam('portal')).toBe('dataset');
      expect(normalizeSearchTypeParam(null)).toBe('all');
      expect(normalizeSearchTypeParam('blog')).toBe('blog');
    });

    it('computes grouped bucket counts and filters by tag, person, and organization', () => {
      const content = sampleDocs.filter(isContentDoc);
      expect(computeSearchTypeCounts(content)).toEqual({
        all: 4,
        project: 2,
        event: 1,
        dataset: 1,
        protocol: 0,
        blog: 0,
      });

      expect(filterSearchDocs(content, { tag: 'OPEN DATA' }).map((d) => d.id)).toEqual([
        'project-1',
        'portal-1',
      ]);
      expect(filterSearchDocs(content, { person: 'ben', org: 'adfc' }).map((d) => d.id)).toEqual([
        'idea-1',
      ]);
      expect(filterSearchDocs(content, { tag: 'all', person: 'all', org: 'all' })).toHaveLength(4);
    });

    it('formats German status text for singular/plural and builds query strings', () => {
      expect(formatSearchStatusText(1, '', { tagLabel: 'Klima' })).toBe('1 Eintrag (Tag "Klima")');
      expect(formatSearchStatusText(3, 'rad', { personLabel: 'Anna', orgLabel: 'Stadt KA' })).toBe(
        '3 Einträge (von Anna, Organisation "Stadt KA") für "rad"'
      );
      expect(formatSearchStatusText(5, '', {})).toBe('5 Einträge verfügbar');
      expect(formatSearchStatusText(2, 'baum', {})).toBe('2 Treffer für "baum"');

      expect(
        buildSearchUrlParams({
          query: 'klima',
          type: 'project',
          tag: 'Open Data',
          person: 'all',
          org: 'stadt-ka',
        })
      ).toBe('q=klima&type=project&tag=Open+Data&org=stadt-ka');
      expect(buildSearchUrlParams({ type: 'all', tag: 'all' })).toBe('');
    });
  });
});
