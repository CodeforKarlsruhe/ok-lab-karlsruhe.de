import { describe, expect, it } from 'vitest';
import type { SearchDoc } from './search';
import {
  BOOKMARKS_STORAGE_KEY,
  LEGACY_SAVED_STORIES_KEY,
  MAX_BOOKMARKS,
  buildShareUrl,
  formatBookmarksJson,
  formatBookmarksMarkdown,
  isValidBookmarkKey,
  mergeBookmarkKeys,
  normalizeBookmarkKeys,
  parseImportedBookmarksJson,
  parseSharedKeysFromSearch,
  readBookmarkKeys,
  resolveBookmarkRecords,
  searchDocToBookmarkKey,
  toggleBookmarkKey,
  writeBookmarkKeys,
} from './bookmarks';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

const sampleDocs: SearchDoc[] = [
  {
    id: 'project-ris-ki',
    slug: 'ris-ki',
    title: 'RIS-KI',
    description: 'Ratsinformationssystem mit KI durchsuchen.',
    type: 'project',
    typeLabel: 'Lab-Projekt',
    url: '/projekte/ris-ki',
  },
  {
    id: 'project-kvv-hub',
    slug: 'kvv-hub',
    title: 'KVV-Hub',
    description: 'Ideensammlung Bahnprojekte.',
    type: 'idea',
    typeLabel: 'Ideenschmiede',
    url: '/projekte/kvv-hub',
  },
  {
    id: 'event-odd27',
    slug: 'odd27',
    title: 'Open Data HackDays 2027',
    description: 'Offene Daten in Karlsruhe.',
    type: 'event',
    typeLabel: 'Event',
    url: '/events/odd27',
    date: '2027-03-06',
  },
  {
    id: 'dataset-ka-ris',
    slug: 'ka-ris',
    title: 'RIS Karlsruhe',
    description: 'Volltexte aus dem Gemeinderat.',
    type: 'dataset',
    typeLabel: 'Datensatz',
    url: '/daten/ka-ris',
  },
  {
    id: 'portal-datenraum',
    slug: 'datenraum-karlsruhe',
    title: 'Daten:Raum Karlsruhe',
    description: 'Urbanes Datenportal.',
    type: 'portal',
    typeLabel: 'Portal',
    url: '/daten/portale/datenraum-karlsruhe',
  },
  {
    id: 'blog-post',
    slug: '2026-12-22-open-data-hackdays-2027',
    title: 'Save the Date ODD27',
    description: 'Anmeldung ist offen.',
    type: 'blog',
    typeLabel: 'Blog',
    url: '/blog/2026-12-22-open-data-hackdays-2027',
  },
  {
    id: 'person-alex',
    slug: 'alexander-melde',
    title: 'Alexander Melde',
    description: 'Vorstand',
    type: 'person',
    typeLabel: 'Person',
    url: '/suche?person=alexander-melde',
  },
];

describe('bookmarks utilities', () => {
  it('validates keys strictly and deduplicates/caps lists', () => {
    expect(isValidBookmarkKey('project:ris-ki')).toBe(true);
    expect(isValidBookmarkKey('blog:2026-12-22-odd27')).toBe(true);
    expect(isValidBookmarkKey('person:alex')).toBe(false);
    expect(isValidBookmarkKey('project:<script>')).toBe(false);
    expect(isValidBookmarkKey('project:../etc')).toBe(false);

    const normalized = normalizeBookmarkKeys([
      'project:ris-ki',
      'invalid:foo',
      'project:ris-ki',
      'event:odd27',
      42,
    ]);
    expect(normalized).toEqual(['project:ris-ki', 'event:odd27']);

    const many = Array.from({ length: MAX_BOOKMARKS + 25 }, (_, i) => `project:item-${i}`);
    expect(normalizeBookmarkKeys(many)).toHaveLength(MAX_BOOKMARKS);
  });

  it('maps SearchDoc entries (including ideas under project:) and preserves order', () => {
    expect(searchDocToBookmarkKey(sampleDocs[1])).toBe('project:kvv-hub');
    expect(searchDocToBookmarkKey(sampleDocs[6])).toBeNull();

    const records = resolveBookmarkRecords(
      ['event:odd27', 'project:kvv-hub', 'project:missing', 'dataset:ka-ris'],
      sampleDocs
    );
    expect(records.map((r) => r.key)).toEqual(['event:odd27', 'project:kvv-hub', 'dataset:ka-ris']);
  });

  it('migrates legacy oklab_saved_stories entries transparently into oklab_bookmarks', () => {
    const storage = createMemoryStorage({
      [BOOKMARKS_STORAGE_KEY]: JSON.stringify(['event:odd27']),
      [LEGACY_SAVED_STORIES_KEY]: JSON.stringify(['project:ris-ki', 'event:odd27', 'bad']),
    });
    const keys = readBookmarkKeys(storage);
    expect(keys).toEqual(['event:odd27', 'project:ris-ki']);
    expect(storage.getItem(LEGACY_SAVED_STORIES_KEY)).toBeNull();
    expect(JSON.parse(storage.getItem(BOOKMARKS_STORAGE_KEY) || '[]')).toEqual([
      'event:odd27',
      'project:ris-ki',
    ]);
  });

  it('toggles, writes, and merges bookmarks cleanly', () => {
    const storage = createMemoryStorage();
    expect(toggleBookmarkKey('project:ris-ki', storage)).toEqual({
      saved: true,
      keys: ['project:ris-ki'],
    });
    expect(toggleBookmarkKey('event:odd27', storage)).toEqual({
      saved: true,
      keys: ['event:odd27', 'project:ris-ki'],
    });
    expect(toggleBookmarkKey('project:ris-ki', storage)).toEqual({
      saved: false,
      keys: ['event:odd27'],
    });
    expect(mergeBookmarkKeys(['dataset:ka-ris', 'event:odd27', 'bad:x'], storage)).toEqual({
      added: 1,
      keys: ['dataset:ka-ris', 'event:odd27'],
    });
    expect(writeBookmarkKeys([], storage)).toEqual([]);
  });

  it('builds and parses share URLs securely', () => {
    const url = buildShareUrl(
      ['project:ris-ki', 'invalid:xss', 'event:odd27'],
      'https://ok-lab-karlsruhe.de/'
    );
    expect(url).toBe('https://ok-lab-karlsruhe.de/?merkliste=project%3Aris-ki%2Cevent%3Aodd27');
    expect(parseSharedKeysFromSearch(new URL(url).search)).toEqual([
      'project:ris-ki',
      'event:odd27',
    ]);
    expect(parseSharedKeysFromSearch('?merkliste=project:bad<>,portal:datenraum')).toEqual([
      'portal:datenraum',
    ]);
    expect(buildShareUrl([], 'https://ok-lab-karlsruhe.de')).toBe('https://ok-lab-karlsruhe.de/');
  });

  it('exports Markdown and JSON and validates JSON imports', () => {
    const records = resolveBookmarkRecords(['project:ris-ki', 'event:odd27'], sampleDocs);
    const md = formatBookmarksMarkdown(records, 'https://ok-lab-karlsruhe.de', '2026-12-31');
    expect(md).toContain('# Merkliste – OK Lab Karlsruhe');
    expect(md).toContain('## Projekte & Ideen');
    expect(md).toContain('**[RIS-KI](https://ok-lab-karlsruhe.de/projekte/ris-ki)**');
    expect(md).toContain('## Termine');

    const json = formatBookmarksJson(
      records,
      'https://ok-lab-karlsruhe.de',
      '2026-12-31T00:00:00Z'
    );
    expect(parseImportedBookmarksJson(json)).toEqual(['project:ris-ki', 'event:odd27']);
    expect(parseImportedBookmarksJson('["dataset:ka-ris","bad"]')).toEqual(['dataset:ka-ris']);
    expect(parseImportedBookmarksJson('{"items":[{"key":"portal:datenraum-karlsruhe"}]}')).toEqual([
      'portal:datenraum-karlsruhe',
    ]);
    expect(() => parseImportedBookmarksJson('kein json')).toThrow('Ungültige JSON-Datei.');
    expect(() => parseImportedBookmarksJson('{"foo":"bar"}')).toThrow(
      'Die Datei enthält keine erkennbare Merkliste.'
    );
  });
});
