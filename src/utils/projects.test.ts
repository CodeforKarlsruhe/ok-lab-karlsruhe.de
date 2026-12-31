import { describe, it, expect } from 'vitest';
import { getRelatedProjects, getLighthouseProjects, getProjectStatusLabel } from './projects';
import type { CollectionEntry } from 'astro:content';

function mockProject(
  id: string,
  category: CollectionEntry<'projects'>['data']['category'],
  scope: 'internal' | 'external' | 'idea' = 'internal',
  relatedProjectIds: Array<string | { id: string; collection: 'projects' }> = [],
  tags: string[] = []
): CollectionEntry<'projects'> {
  return {
    id,
    collection: 'projects',
    data: {
      title: `Project ${id}`,
      teaser: `Teaser for ${id}`,
      scope,
      category,
      relatedProjectIds:
        relatedProjectIds as unknown as CollectionEntry<'projects'>['data']['relatedProjectIds'],
      tags,
      personIds: [],
      organizationIds: [],
      datasetIds: [],
      externalLinks: [],
      featured: false,
      press: [],
      status: 'active',
    },
  } as CollectionEntry<'projects'>;
}

describe('getRelatedProjects', () => {
  it('returns explicit related projects and title "Verknüpfte Projekte"', () => {
    const current = mockProject('p1', 'Urban Data', 'internal', ['p2', 'p3']);
    const p2 = mockProject('p2', 'Dateninfrastruktur & Werkzeuge', 'internal');
    const p3 = mockProject('p3', 'Politik & Transparenz', 'external');
    const p4 = mockProject('p4', 'Urban Data', 'internal');

    const result = getRelatedProjects(current, [current, p2, p3, p4]);

    expect(result.type).toBe('explicit');
    expect(result.title).toBe('Verknüpfte Projekte');
    expect(result.projects.map((p) => p.id)).toEqual(['p2', 'p3']);
  });

  it('returns same-category projects and title "Weitere <Kategorie> Projekte" when no explicit related projects exist', () => {
    const current = mockProject('p1', 'Urban Data', 'internal');
    const p2 = mockProject('p2', 'Urban Data', 'internal');
    const p3 = mockProject('p3', 'Urban Data', 'external');
    const p4 = mockProject('p4', 'Politik & Transparenz', 'internal');

    const result = getRelatedProjects(current, [current, p2, p3, p4]);

    expect(result.type).toBe('category');
    expect(result.title).toBe('Weitere Urban Data Projekte');
    expect(result.projects.map((p) => p.id)).toEqual(['p2', 'p3']);
  });

  it('falls back to other projects and title "Weitere Projekte" if no project in the same category exists', () => {
    const current = mockProject('p1', 'Urban Data', 'internal');
    const p2 = mockProject('p2', 'Umwelt & Klima', 'internal');
    const p3 = mockProject('p3', 'Politik & Transparenz', 'external');

    const result = getRelatedProjects(current, [current, p2, p3]);

    expect(result.type).toBe('fallback');
    expect(result.title).toBe('Weitere Projekte');
    expect(result.projects.map((p) => p.id)).toEqual(['p2', 'p3']);
  });

  it('handles idea scope by finding other ideas in the same category', () => {
    const currentIdea = mockProject('i1', 'Umwelt & Klima', 'idea');
    const ideaSameCat = mockProject('i2', 'Umwelt & Klima', 'idea');
    const projectSameCat = mockProject('p1', 'Umwelt & Klima', 'internal');

    const result = getRelatedProjects(currentIdea, [currentIdea, ideaSameCat, projectSameCat]);

    expect(result.type).toBe('category');
    expect(result.title).toBe('Weitere Umwelt & Klima Ideen');
    expect(result.projects.map((p) => p.id)).toEqual(['i2']);
  });

  it('falls back to any ideas with title "Weitere Ideen" if no same category idea exists', () => {
    const currentIdea = mockProject('i1', 'Dateninfrastruktur & Werkzeuge', 'idea');
    const otherIdea = mockProject('i2', 'Politik & Transparenz', 'idea');
    const regularProject = mockProject('p1', 'Dateninfrastruktur & Werkzeuge', 'internal');

    const result = getRelatedProjects(currentIdea, [currentIdea, otherIdea, regularProject]);

    expect(result.type).toBe('fallback');
    expect(result.title).toBe('Weitere Ideen');
    expect(result.projects.map((p) => p.id)).toEqual(['i2']);
  });

  it('returns explicit related projects for ideas too', () => {
    const currentIdea = mockProject('i1', 'Urban Data', 'idea', ['p2']);
    const p2 = mockProject('p2', 'Dateninfrastruktur & Werkzeuge', 'internal');
    const result = getRelatedProjects(currentIdea, [currentIdea, p2]);

    expect(result.type).toBe('explicit');
    expect(result.title).toBe('Verknüpfte Projekte');
    expect(result.projects.map((p) => p.id)).toEqual(['p2']);
  });

  it('respects the limit argument', () => {
    const current = mockProject('p1', 'Kultur & Stadtgesellschaft', 'internal');
    const p2 = mockProject('p2', 'Kultur & Stadtgesellschaft', 'internal');
    const p3 = mockProject('p3', 'Kultur & Stadtgesellschaft', 'internal');
    const p4 = mockProject('p4', 'Kultur & Stadtgesellschaft', 'internal');

    const result = getRelatedProjects(current, [current, p2, p3, p4], 2);

    expect(result.projects).toHaveLength(2);
    expect(result.projects.map((p) => p.id)).toEqual(['p2', 'p3']);
  });

  it('never includes the current project itself', () => {
    const current = mockProject('p1', 'Urban Data', 'internal', ['p1']);
    const result = getRelatedProjects(current, [current]);

    expect(result.projects).toHaveLength(0);
  });

  it('resolves incoming backlinks bidirectionally even when current project has no outgoing links', () => {
    const p1 = mockProject('p1', 'Urban Data', 'internal', ['p2']);
    const p2 = mockProject('p2', 'Dateninfrastruktur & Werkzeuge', 'internal', []);
    const p3 = mockProject('p3', 'Kultur & Stadtgesellschaft', 'internal', [
      { collection: 'projects', id: 'p2' },
    ]);

    const result = getRelatedProjects(p2, [p1, p2, p3]);

    expect(result.type).toBe('explicit');
    expect(result.title).toBe('Verknüpfte Projekte');
    expect(result.projects.map((p) => p.id)).toEqual(['p1', 'p3']);
  });

  it('merges outgoing links first, deduplicates mutual links, and does not cap curated explicit links by limit', () => {
    const p1 = mockProject('p1', 'Urban Data', 'internal', ['p2', 'p3']);
    const p2 = mockProject('p2', 'Dateninfrastruktur & Werkzeuge', 'internal', ['p1']);
    const p3 = mockProject('p3', 'Politik & Transparenz', 'external');
    const p4 = mockProject('p4', 'Kultur & Stadtgesellschaft', 'internal', ['p1']);
    const p5 = mockProject('p5', 'Kultur & Stadtgesellschaft', 'internal', ['p1']);

    const result = getRelatedProjects(p1, [p1, p2, p3, p4, p5], 3);

    expect(result.type).toBe('explicit');
    expect(result.projects.map((p) => p.id)).toEqual(['p2', 'p3', 'p4', 'p5']);
  });

  it('ranks tag-overlapping projects case-insensitively with deterministic id tie-break', () => {
    const current = mockProject(
      'p1',
      'Politik & Transparenz',
      'internal',
      [],
      ['RIS', 'Open Government', 'Transparenz']
    );
    const pLow = mockProject(
      'p-low',
      'Kultur & Stadtgesellschaft',
      'internal',
      [],
      ['open government']
    );
    const pHighB = mockProject(
      'p-b',
      'Dateninfrastruktur & Werkzeuge',
      'external',
      [],
      ['ris', 'open government']
    );
    const pHighA = mockProject(
      'p-a',
      'Dateninfrastruktur & Werkzeuge',
      'internal',
      [],
      ['RIS', 'Open Government', 'open government']
    );
    const pSameCatNoTag = mockProject('p-cat', 'Politik & Transparenz', 'internal', [], []);

    const result = getRelatedProjects(current, [current, pLow, pHighB, pHighA, pSameCatNoTag], 3);

    expect(result.type).toBe('tags');
    expect(result.title).toBe('Ähnliche Projekte');
    expect(result.projects.map((p) => p.id)).toEqual(['p-a', 'p-b', 'p-low']);
  });

  it('matches scope for tag-overlap tier and returns "Ähnliche Ideen" for ideas', () => {
    const currentIdea = mockProject('i1', 'Politik & Transparenz', 'idea', [], ['OParl', 'RIS']);
    const matchingIdea = mockProject('i2', 'Dateninfrastruktur & Werkzeuge', 'idea', [], ['ris']);
    const regularProject = mockProject(
      'p1',
      'Politik & Transparenz',
      'internal',
      [],
      ['OParl', 'RIS']
    );

    const result = getRelatedProjects(currentIdea, [currentIdea, matchingIdea, regularProject]);

    expect(result.type).toBe('tags');
    expect(result.title).toBe('Ähnliche Ideen');
    expect(result.projects.map((p) => p.id)).toEqual(['i2']);
  });

  it('prefers explicit links over tag overlap and caps tag matches by limit', () => {
    const current = mockProject(
      'p1',
      'Politik & Transparenz',
      'internal',
      ['p-exp'],
      ['RIS', 'OParl']
    );
    const pExp = mockProject('p-exp', 'Kultur & Stadtgesellschaft', 'internal', [], []);
    const pTag = mockProject('p-tag', 'Politik & Transparenz', 'internal', [], ['RIS', 'OParl']);

    const explicitResult = getRelatedProjects(current, [current, pExp, pTag]);
    expect(explicitResult.type).toBe('explicit');
    expect(explicitResult.projects.map((p) => p.id)).toEqual(['p-exp']);

    const currentNoExplicit = mockProject('p2', 'Politik & Transparenz', 'internal', [], ['RIS']);
    const t1 = mockProject('t1', 'Dateninfrastruktur & Werkzeuge', 'internal', [], ['ris']);
    const t2 = mockProject('t2', 'Dateninfrastruktur & Werkzeuge', 'internal', [], ['RIS']);
    const t3 = mockProject('t3', 'Dateninfrastruktur & Werkzeuge', 'internal', [], ['ris']);

    const limitedResult = getRelatedProjects(currentNoExplicit, [currentNoExplicit, t3, t1, t2], 2);
    expect(limitedResult.type).toBe('tags');
    expect(limitedResult.projects.map((p) => p.id)).toEqual(['t1', 't2']);
  });
});

describe('getLighthouseProjects', () => {
  it('selects configured projects first and fills remaining slots with newest featured ones', () => {
    const makeProj = (id: string, featured = false, date?: string) => ({
      ...mockProject(id, 'Kultur & Stadtgesellschaft', 'internal'),
      data: {
        ...mockProject(id, 'Kultur & Stadtgesellschaft', 'internal').data,
        featured,
        date,
      },
    });
    const pool = [
      makeProj('a', true, '2024-01-01'),
      makeProj('b', true, '2026-01-01'),
      makeProj('c', false, '2026-05-01'),
      makeProj('picked', false),
    ];

    const selected = getLighthouseProjects(pool, ['picked', 'missing']);
    expect(selected.map((p) => p.id)).toEqual(['picked', 'b', 'a']);
  });
});

describe('getProjectStatusLabel', () => {
  it('returns status labels for internal and idea projects', () => {
    expect(getProjectStatusLabel('active', 'internal')).toBe('Aktiv');
    expect(getProjectStatusLabel('completed', 'internal')).toBe('Abgeschlossen');
    expect(getProjectStatusLabel('archived', 'internal')).toBe('Archiviert');
    expect(getProjectStatusLabel('idea', 'idea')).toBe('Ideenschmiede');
  });

  it('shows completed and archived labels for external recommended projects', () => {
    expect(getProjectStatusLabel('active', 'external')).toBe('Empfehlung');
    expect(getProjectStatusLabel('completed', 'external')).toBe('Abgeschlossen');
    expect(getProjectStatusLabel('archived', 'external')).toBe('Archiviert');
  });
});
