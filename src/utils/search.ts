import type { IFuseOptions } from 'fuse.js';

export interface SearchDoc {
  id: string;
  slug?: string;
  title: string;
  description: string;
  body?: string;
  type:
    | 'project'
    | 'event'
    | 'dataset'
    | 'protocol'
    | 'blog'
    | 'idea'
    | 'portal'
    | 'person'
    | 'tag'
    | 'organization';
  typeLabel: string;
  url: string;
  category?: string;
  date?: string;
  tags?: string[];
  isExternal?: boolean;
  image?: string;
  imageAlt?: string;
  personIds?: string[];
  personNames?: string[];
  organizationIds?: string[];
  organizationNames?: string[];
}

export const SEARCH_FUSE_OPTIONS: IFuseOptions<SearchDoc> = {
  keys: [
    { name: 'title', weight: 0.4 },
    { name: 'slug', weight: 0.25 },
    { name: 'personNames', weight: 0.25 },
    { name: 'organizationNames', weight: 0.2 },
    { name: 'tags', weight: 0.2 },
    { name: 'typeLabel', weight: 0.15 },
    { name: 'category', weight: 0.1 },
    { name: 'description', weight: 0.08 },
    { name: 'body', weight: 0.05 },
  ],
  threshold: 0.38,
  ignoreLocation: true,
  includeScore: true,
};

export type SearchTypeBucket = 'all' | 'project' | 'event' | 'dataset' | 'protocol' | 'blog';

const NON_CONTENT_TYPES = new Set<SearchDoc['type']>(['person', 'tag', 'organization']);

export function isContentDoc(doc: Pick<SearchDoc, 'type'>): boolean {
  return !NON_CONTENT_TYPES.has(doc.type);
}

export function matchesSearchTypeFilter(docType: SearchDoc['type'], filter: string): boolean {
  if (filter === 'all') return true;
  if (filter === 'project') return docType === 'project' || docType === 'idea';
  if (filter === 'dataset') return docType === 'dataset' || docType === 'portal';
  return docType === filter;
}

export function normalizeSearchTypeParam(rawType: string | null | undefined): string {
  if (!rawType) return 'all';
  if (rawType === 'idea') return 'project';
  if (rawType === 'portal') return 'dataset';
  return rawType;
}

export function computeSearchTypeCounts(
  docs: Array<Pick<SearchDoc, 'type'>>
): Record<SearchTypeBucket, number> {
  const counts: Record<SearchTypeBucket, number> = {
    all: docs.length,
    project: 0,
    event: 0,
    dataset: 0,
    protocol: 0,
    blog: 0,
  };

  for (const item of docs) {
    if (item.type === 'project' || item.type === 'idea') counts.project++;
    else if (item.type === 'dataset' || item.type === 'portal') counts.dataset++;
    else if (item.type === 'event' || item.type === 'protocol' || item.type === 'blog') {
      counts[item.type]++;
    }
  }

  return counts;
}

export function filterSearchDocs(
  docs: SearchDoc[],
  filters: { tag?: string; person?: string; org?: string }
): SearchDoc[] {
  let result = docs;

  if (filters.tag && filters.tag !== 'all') {
    const tagLower = filters.tag.toLowerCase();
    result = result.filter(
      (doc) => Array.isArray(doc.tags) && doc.tags.some((t) => t.toLowerCase() === tagLower)
    );
  }

  if (filters.person && filters.person !== 'all') {
    result = result.filter(
      (doc) => Array.isArray(doc.personIds) && doc.personIds.includes(filters.person!)
    );
  }

  if (filters.org && filters.org !== 'all') {
    result = result.filter(
      (doc) => Array.isArray(doc.organizationIds) && doc.organizationIds.includes(filters.org!)
    );
  }

  return result;
}

export function formatSearchStatusText(
  count: number,
  query: string,
  filters: { tagLabel?: string; personLabel?: string; orgLabel?: string }
): string {
  const filterDesc: string[] = [];
  if (filters.tagLabel) filterDesc.push(`Tag "${filters.tagLabel}"`);
  if (filters.personLabel) filterDesc.push(`von ${filters.personLabel}`);
  if (filters.orgLabel) filterDesc.push(`Organisation "${filters.orgLabel}"`);

  if (filterDesc.length > 0) {
    const unit = count === 1 ? 'Eintrag' : 'Einträge';
    return query
      ? `${count} ${unit} (${filterDesc.join(', ')}) für "${query}"`
      : `${count} ${unit} (${filterDesc.join(', ')})`;
  }

  return query ? `${count} Treffer für "${query}"` : `${count} Einträge verfügbar`;
}

export function buildSearchUrlParams(state: {
  query?: string;
  type?: string;
  tag?: string;
  person?: string;
  org?: string;
}): string {
  const params = new URLSearchParams();
  if (state.query) params.set('q', state.query);
  if (state.type && state.type !== 'all') params.set('type', state.type);
  if (state.tag && state.tag !== 'all') params.set('tag', state.tag);
  if (state.person && state.person !== 'all') params.set('person', state.person);
  if (state.org && state.org !== 'all') params.set('org', state.org);
  return params.toString();
}

/** Strip Markdown, Markdoc tags, and HTML comments to plain text for full-text search indexing. */
export function stripMarkdownForSearch(md?: string): string {
  if (!md) return '';
  return md
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/\{%[\s\S]*?%\}/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[\r\n#*_`>~|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(url?: string): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return escapeHtml(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'http:' ||
      parsed.protocol === 'https:' ||
      parsed.protocol === 'mailto:'
    ) {
      return escapeHtml(trimmed);
    }
  } catch {
    // Malformed URL
  }
  return '#';
}

export function highlightHtml(text: string, query: string): string {
  if (!text) return '';
  if (!query || !query.trim()) return escapeHtml(text);

  const rawWords = query
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);

  if (rawWords.length === 0) return escapeHtml(text);

  const escapedTerms = rawWords.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const termSet = new Set(rawWords.map((w) => w.toLowerCase()));

  const regex = new RegExp(`(${escapedTerms.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts
    .map((part) => {
      if (!part) return '';
      if (termSet.has(part.toLowerCase())) {
        return `<strong class="highlight-match">${escapeHtml(part)}</strong>`;
      }
      return escapeHtml(part);
    })
    .join('');
}

export const typeIcons: Record<string, string> = {
  project:
    '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>',
  event:
    '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>',
  dataset:
    '<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>',
  protocol:
    '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line>',
  blog: '<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
  idea: '<path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M12 2a7 7 0 0 0-7 7c0 2.5 1.5 4.5 3 6h8c1.5-1.5 3-3.5 3-6a7 7 0 0 0-7-7z"></path>',
  portal:
    '<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>',
  person:
    '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>',
  tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line>',
  organization:
    '<rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M12 6h.01"></path><path d="M12 10h.01"></path><path d="M12 14h.01"></path><path d="M16 10h.01"></path><path d="M16 14h.01"></path><path d="M8 10h.01"></path><path d="M8 14h.01"></path>',
};

/** Extract a normalized search query from the final segment of a 404 URL pathname. */
export function extractNotFoundQuery(pathname: string): string {
  const trimmed = pathname.trim().replace(/\/+$/, '');
  const lastSlash = trimmed.lastIndexOf('/');
  const rawSegment = lastSlash === -1 ? trimmed : trimmed.slice(lastSlash + 1);

  let decoded = rawSegment;
  try {
    decoded = decodeURIComponent(rawSegment);
  } catch {
    // Keep raw segment if percent-encoding is malformed
  }

  const normalized = decoded
    .replace(/\.(html?|php|aspx)$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (normalized.length < 2) return '';
  const lower = normalized.toLowerCase();
  if (lower === '404' || lower === 'index') return '';

  return normalized;
}
