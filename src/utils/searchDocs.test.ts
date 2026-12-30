import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockCollections: Record<string, unknown[]> = {};

vi.mock('astro:content', () => ({
  getCollection: vi.fn(async (name: string) => mockCollections[name] ?? []),
}));

import { buildSearchDocs } from './searchDocs';

describe('buildSearchDocs', () => {
  beforeEach(() => {
    for (const k of Object.keys(mockCollections)) delete mockCollections[k];
  });

  it('classifies projects, deduplicates IDs, filters unknown orgs, and normalizes images', async () => {
    mockCollections.persons = [
      { id: 'alice', data: { name: 'Alice Muster', role: 'Dev', image: 'assets/alice.webp' } },
    ];
    mockCollections.organizations = [
      {
        id: 'stadt-ka',
        data: {
          name: 'Stadt Karlsruhe',
          description: 'Kommunalverwaltung',
          region: 'karlsruhe',
          isOpenDataProvider: true,
        },
      },
    ];
    mockCollections.projects = [
      {
        id: 'intern-1',
        body: 'Beschreibung mit **Markdown**.',
        data: {
          title: 'Internes Tool',
          teaser: 'Teaser intern',
          scope: 'internal',
          category: 'Open Data',
          tags: ['Klima', 'klima'],
          image: 'assets/img/p1.webp',
          personIds: ['alice', 'alice'],
          organizationIds: ['stadt-ka', 'unknown-org'],
        },
      },
      {
        id: 'extern-1',
        body: '',
        data: {
          title: 'Externes Tool',
          teaser: 'Teaser extern',
          scope: 'external',
          category: 'Mobilität',
          tags: ['Radverkehr'],
          personIds: [],
          organizationIds: [],
        },
      },
      {
        id: 'idea-1',
        body: '',
        data: {
          title: 'Neue Idee',
          teaser: 'Teaser Idee',
          scope: 'idea',
          category: 'Politik',
          tags: ['Klima'],
          personIds: [],
          organizationIds: [],
        },
      },
    ];
    mockCollections.events = [];
    mockCollections.datasets = [
      {
        id: 'ds-1',
        data: {
          title: 'Baumdaten',
          description: 'Alle Bäume',
          publisherIds: ['stadt-ka'],
          tags: ['Klima'],
          personIds: [],
        },
      },
    ];
    mockCollections.protocols = [];
    mockCollections.blog = [
      {
        id: 'b-old',
        body: 'Älterer Beitrag ohne Titel.',
        data: { date: '2025-01-10', tags: ['Radverkehr'], authorId: 'alice' },
      },
      {
        id: 'b-new',
        body: 'Neuer Beitrag.',
        data: { title: 'Neuer Titel', date: '2026-06-01', tags: [] },
      },
    ];
    mockCollections.portale = [
      {
        id: 'portal-ka',
        data: {
          title: 'Transparenzportal',
          description: 'Offene Daten Karlsruhe',
          region: 'karlsruhe',
          tags: ['Open Data'],
          organizationIds: ['stadt-ka'],
          sections: [{ heading: 'Start', text: 'Übersicht', items: ['CSV'] }],
        },
      },
    ];

    const docs = await buildSearchDocs();

    const internal = docs.find((d) => d.id === 'project-intern-1');
    expect(internal?.type).toBe('project');
    expect(internal?.typeLabel).toBe('Lab-Projekt');
    expect(internal?.image).toBe('/assets/img/p1.webp');
    expect(internal?.personIds).toEqual(['alice']);
    expect(internal?.organizationIds).toEqual(['stadt-ka']);
    expect(internal?.body).toBe('Beschreibung mit Markdown .');

    const external = docs.find((d) => d.id === 'project-extern-1');
    expect(external?.type).toBe('project');
    expect(external?.typeLabel).toBe('Empfohlenes Projekt');

    const idea = docs.find((d) => d.id === 'project-idea-1');
    expect(idea?.type).toBe('idea');
    expect(idea?.typeLabel).toBe('Ideenschmiede');

    // Blog posts sorted newest-first with fallback title when title is empty
    const blogDocs = docs.filter((d) => d.type === 'blog');
    expect(blogDocs.map((d) => d.id)).toEqual(['blog-b-new', 'blog-b-old']);
    expect(blogDocs[1].title).toBe('Älterer Beitrag ohne Titel.');

    // Case-insensitive deduplicated tag count (Klima appears in intern-1 once, idea-1, ds-1 => 3)
    const klimaTag = docs.find((d) => d.id === 'tag-klima');
    expect(klimaTag?.description).toBe('3 Einträge mit diesem Tag');

    // Dataset, portal, person, org URLs
    expect(docs.find((d) => d.id === 'dataset-ds-1')?.url).toBe('/daten/ds-1');
    expect(docs.find((d) => d.id === 'portal-portal-ka')?.url).toBe('/daten/portale/portal-ka');
    expect(docs.find((d) => d.id === 'person-alice')?.image).toBe('/assets/alice.webp');
    expect(docs.find((d) => d.id === 'org-stadt-ka')?.url).toBe('/suche?org=stadt-ka');
  });

  it('returns an empty array when all collections are empty', async () => {
    expect(await buildSearchDocs()).toEqual([]);
  });
});
