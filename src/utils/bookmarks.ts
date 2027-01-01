import type { SearchDoc } from './search';

export const BOOKMARKS_STORAGE_KEY = 'oklab_bookmarks';
export const LEGACY_SAVED_STORIES_KEY = 'oklab_saved_stories';
export const BOOKMARKS_CHANGE_EVENT = 'oklab:bookmarks-changed';
export const BOOKMARK_QUERY_PARAM = 'merkliste';
export const MAX_BOOKMARKS = 200;

export type BookmarkEntityType = 'project' | 'event' | 'dataset' | 'portal' | 'blog';

export interface BookmarkRecord {
  key: string;
  type: BookmarkEntityType;
  title: string;
  description: string;
  typeLabel: string;
  url: string;
  image?: string;
  imageAlt?: string;
  date?: string;
  category?: string;
}

export const BOOKMARK_TYPE_ORDER: BookmarkEntityType[] = [
  'project',
  'event',
  'dataset',
  'portal',
  'blog',
];

export const BOOKMARK_GROUP_LABELS: Record<BookmarkEntityType, string> = {
  project: 'Projekte & Ideen',
  event: 'Termine',
  dataset: 'Datensätze',
  portal: 'Datenportale',
  blog: 'Blog & Impulse',
};

export const BOOKMARK_FILTER_LABELS: Record<BookmarkEntityType, string> = {
  project: 'Projekte',
  event: 'Termine',
  dataset: 'Datensätze',
  portal: 'Portale',
  blog: 'Blog',
};

const BOOKMARK_KEY_PATTERN =
  /^(project|event|dataset|portal|blog):[a-zA-Z0-9][a-zA-Z0-9_-]{0,120}$/;

export function isValidBookmarkKey(value: unknown): value is string {
  return typeof value === 'string' && BOOKMARK_KEY_PATTERN.test(value);
}

/** Filters to valid entity keys, deduplicates preserving order, and enforces MAX_BOOKMARKS. */
export function normalizeBookmarkKeys(keys: Iterable<unknown>): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of keys) {
    if (!isValidBookmarkKey(raw) || seen.has(raw)) continue;
    seen.add(raw);
    result.push(raw);
    if (result.length >= MAX_BOOKMARKS) break;
  }
  return result;
}

export function getBookmarkType(key: string): BookmarkEntityType | null {
  if (!isValidBookmarkKey(key)) return null;
  const prefix = key.slice(0, key.indexOf(':'));
  return prefix as BookmarkEntityType;
}

/** Maps a SearchDoc to the canonical bookmark key (grouping `idea` under `project:`). */
export function searchDocToBookmarkKey(doc: Pick<SearchDoc, 'type' | 'slug'>): string | null {
  const slug = typeof doc.slug === 'string' ? doc.slug.trim() : '';
  if (!slug) return null;
  let type: BookmarkEntityType | null = null;
  if (doc.type === 'project' || doc.type === 'idea') type = 'project';
  else if (
    doc.type === 'event' ||
    doc.type === 'dataset' ||
    doc.type === 'portal' ||
    doc.type === 'blog'
  ) {
    type = doc.type;
  }
  if (!type) return null;
  const candidate = `${type}:${slug}`;
  return isValidBookmarkKey(candidate) ? candidate : null;
}

/** Resolves saved bookmark keys against /search-index.json docs in saved order. */
export function resolveBookmarkRecords(keys: string[], docs: SearchDoc[]): BookmarkRecord[] {
  const byKey = new Map<string, BookmarkRecord>();
  for (const doc of docs) {
    const key = searchDocToBookmarkKey(doc);
    if (!key) continue;
    const type = getBookmarkType(key);
    if (!type || byKey.has(key)) continue;
    byKey.set(key, {
      key,
      type,
      title: doc.title,
      description: doc.description || '',
      typeLabel: doc.typeLabel || BOOKMARK_FILTER_LABELS[type],
      url: doc.url,
      ...(doc.image ? { image: doc.image } : {}),
      ...(doc.imageAlt ? { imageAlt: doc.imageAlt } : {}),
      ...(doc.date ? { date: doc.date } : {}),
      ...(doc.category ? { category: doc.category } : {}),
    });
  }

  const resolved: BookmarkRecord[] = [];
  for (const key of normalizeBookmarkKeys(keys)) {
    const record = byKey.get(key);
    if (record) resolved.push(record);
  }
  return resolved;
}

function getDefaultStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function parseStoredArray(storage: Storage, key: string): string[] {
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? normalizeBookmarkKeys(parsed) : [];
  } catch {
    return [];
  }
}

function dispatchBookmarksChange(keys: string[]): void {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
  try {
    window.dispatchEvent(new CustomEvent(BOOKMARKS_CHANGE_EVENT, { detail: { keys } }));
  } catch {
    // Ignore environments without CustomEvent dispatch support
  }
}

/** Reads bookmarks and transparently migrates legacy `oklab_saved_stories` entries. */
export function readBookmarkKeys(storage: Storage | null = getDefaultStorage()): string[] {
  if (!storage) return [];
  const current = parseStoredArray(storage, BOOKMARKS_STORAGE_KEY);
  const legacyRaw = (() => {
    try {
      return storage.getItem(LEGACY_SAVED_STORIES_KEY);
    } catch {
      return null;
    }
  })();

  if (legacyRaw === null) return current;

  const legacy = parseStoredArray(storage, LEGACY_SAVED_STORIES_KEY);
  const merged = normalizeBookmarkKeys([...current, ...legacy]);
  try {
    storage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(merged));
    storage.removeItem(LEGACY_SAVED_STORIES_KEY);
  } catch {
    // Ignore quota or private-mode errors
  }
  return merged;
}

export function writeBookmarkKeys(
  keys: Iterable<unknown>,
  storage: Storage | null = getDefaultStorage()
): string[] {
  const normalized = normalizeBookmarkKeys(keys);
  if (storage) {
    try {
      storage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(normalized));
      storage.removeItem(LEGACY_SAVED_STORIES_KEY);
    } catch {
      // Ignore quota or private-mode errors
    }
  }
  dispatchBookmarksChange(normalized);
  return normalized;
}

export function toggleBookmarkKey(
  key: string,
  storage: Storage | null = getDefaultStorage()
): { saved: boolean; keys: string[] } {
  const current = readBookmarkKeys(storage);
  if (!isValidBookmarkKey(key)) {
    return { saved: false, keys: current };
  }
  if (current.includes(key)) {
    const next = writeBookmarkKeys(
      current.filter((item) => item !== key),
      storage
    );
    return { saved: false, keys: next };
  }
  // Place newly saved entries first so the latest bookmark sits at the top.
  const next = writeBookmarkKeys([key, ...current], storage);
  return { saved: true, keys: next };
}

export function mergeBookmarkKeys(
  incoming: Iterable<unknown>,
  storage: Storage | null = getDefaultStorage()
): { added: number; keys: string[] } {
  const current = readBookmarkKeys(storage);
  const currentSet = new Set(current);
  const newOnes = normalizeBookmarkKeys(incoming).filter((k) => !currentSet.has(k));
  if (newOnes.length === 0) {
    return { added: 0, keys: current };
  }
  const next = writeBookmarkKeys([...newOnes, ...current], storage);
  return { added: next.length - current.length, keys: next };
}

export function buildShareUrl(keys: Iterable<unknown>, origin: string): string {
  const normalized = normalizeBookmarkKeys(keys);
  const cleanOrigin = origin.replace(/\/+$/, '');
  if (normalized.length === 0) return `${cleanOrigin}/`;
  return `${cleanOrigin}/?${BOOKMARK_QUERY_PARAM}=${encodeURIComponent(normalized.join(','))}`;
}

export function parseSharedKeysFromSearch(search: string): string[] {
  if (!search) return [];
  const params = new URLSearchParams(search);
  const raw = params.get(BOOKMARK_QUERY_PARAM);
  if (!raw) return [];
  return normalizeBookmarkKeys(raw.split(',').map((part) => part.trim()));
}

function toAbsoluteUrl(urlPath: string, origin: string): string {
  if (/^https?:\/\//i.test(urlPath)) return urlPath;
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = urlPath.startsWith('/') ? urlPath : `/${urlPath}`;
  return `${cleanOrigin}${cleanPath}`;
}

export function formatBookmarksMarkdown(
  records: BookmarkRecord[],
  origin: string,
  dateIso: string = new Date().toISOString().slice(0, 10)
): string {
  const lines: string[] = [
    '# Merkliste – OK Lab Karlsruhe',
    '',
    `Exportiert am ${dateIso} · ${records.length} ${records.length === 1 ? 'Eintrag' : 'Einträge'}`,
    '',
  ];

  for (const type of BOOKMARK_TYPE_ORDER) {
    const group = records.filter((r) => r.type === type);
    if (group.length === 0) continue;
    lines.push(`## ${BOOKMARK_GROUP_LABELS[type]}`, '');
    for (const item of group) {
      const desc = item.description.replace(/\s+/g, ' ').trim();
      const shortDesc = desc.length > 140 ? `${desc.slice(0, 139).trim()}…` : desc;
      const absUrl = toAbsoluteUrl(item.url, origin);
      lines.push(
        shortDesc
          ? `- **[${item.title}](${absUrl})** — ${shortDesc}`
          : `- **[${item.title}](${absUrl})**`
      );
    }
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}

export function formatBookmarksJson(
  records: BookmarkRecord[],
  origin: string,
  exportedAt: string = new Date().toISOString()
): string {
  return JSON.stringify(
    {
      version: 1,
      source: 'ok-lab-karlsruhe.de',
      exportedAt,
      keys: records.map((r) => r.key),
      items: records.map((r) => ({
        key: r.key,
        type: r.type,
        title: r.title,
        url: toAbsoluteUrl(r.url, origin),
      })),
    },
    null,
    2
  );
}

/** Parses exported JSON object (`{ keys }`, `{ items: [{ key }] }`) or a raw string array. */
export function parseImportedBookmarksJson(raw: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Ungültige JSON-Datei.');
  }

  if (Array.isArray(parsed)) {
    return normalizeBookmarkKeys(parsed);
  }

  if (parsed && typeof parsed === 'object') {
    const obj = parsed as { keys?: unknown; items?: unknown };
    if (Array.isArray(obj.keys)) {
      return normalizeBookmarkKeys(obj.keys);
    }
    if (Array.isArray(obj.items)) {
      return normalizeBookmarkKeys(
        obj.items.map((item) =>
          item && typeof item === 'object' ? (item as { key?: unknown }).key : null
        )
      );
    }
  }

  throw new Error('Die Datei enthält keine erkennbare Merkliste.');
}
