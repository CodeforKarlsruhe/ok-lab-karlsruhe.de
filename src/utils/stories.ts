import { stripMarkdown } from './qrcode';
import { getEffectiveEventDate, parseDateSafe } from './events';

export type StoryEntityType = 'project' | 'event' | 'blog' | 'portal' | 'dataset';
export type StoryCircleMode = 'auto-recent' | 'curated' | 'tag' | 'collection' | 'evergreen-daily';

export interface StoryItem {
  key: string;
  type: StoryEntityType;
  title: string;
  teaser: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  posterUrl?: string;
  subtitleUrl?: string;
  mediaAlt: string;
  date?: string;
  dateLabel?: string;
  location?: string;
  badge: string;
  tags: string[];
  href: string;
}

export interface StoryCircleConfig {
  id: string;
  label: string;
  mode: StoryCircleMode;
  limit?: number;
  items?: string[];
  tags?: string[];
  collections?: Array<'projects' | 'events' | 'blog' | 'portale' | 'datasets'>;
  minAgeDays?: number;
}

export interface StoryHighlightsConfig {
  enabled?: boolean;
  circles: StoryCircleConfig[];
}

export interface StoryCircleSummary {
  id: string;
  label: string;
  coverUrl: string;
  coverAlt: string;
  itemKeys: string[];
}

export interface StoriesCirclePayload {
  id: string;
  label: string;
  mode: StoryCircleMode;
  limit: number;
  itemKeys: string[];
  evergreenPoolKeys?: string[];
}

export interface StoriesIndexPayload {
  circles: StoriesCirclePayload[];
  items: Record<string, StoryItem>;
}

export interface StoryProjectSource {
  id: string;
  body?: string;
  data: {
    title: string;
    date?: string | Date;
    teaser?: string;
    image?: string | null;
    imageAlt?: string;
    scope?: 'internal' | 'external' | 'idea';
    status?: string;
    category?: string;
    tags?: string[];
    featured?: boolean;
  };
}

export interface StoryEventSource {
  id: string;
  body?: string;
  data: {
    title: string;
    series?: string;
    dates?: Array<string | Date>;
    date?: string | Date;
    teaser?: string;
    location?: string;
    image?: string | null;
    imageAlt?: string;
    category?: string;
    tags?: string[];
  };
}

export interface StoryBlogSource {
  id: string;
  body?: string;
  data: {
    title?: string;
    date?: string | Date;
    image?: string | null;
    imageAlt?: string;
    tags?: string[];
    fediverseUrl?: string;
    instagramUrl?: string;
  };
}

export interface StoryPortalSource {
  id: string;
  data: {
    title: string;
    description?: string;
    image?: string | null;
    imageAlt?: string;
    tags?: string[];
  };
}

export interface StoryDatasetSource {
  id: string;
  data: {
    title: string;
    teaser?: string;
    description?: string;
    image?: string | null;
    imageAlt?: string;
    tags?: string[];
    formats?: string[];
  };
}

export interface StoryBuildSources {
  projects: StoryProjectSource[];
  events: StoryEventSource[];
  blog: StoryBlogSource[];
  portale: StoryPortalSource[];
  datasets: StoryDatasetSource[];
}

/** Extracts the first local Keystatic {% video src="..." %} path from markdown. */
export function extractFirstVideoSrc(markdownBody?: string | null): string | null {
  if (!markdownBody) return null;
  for (const match of markdownBody.matchAll(/\{%\s*video([\s\S]*?)%\}/g)) {
    const srcMatch = match[1].match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/);
    const src = (srcMatch?.[1] || srcMatch?.[2] || '').trim();
    if (src.startsWith('/') && !src.startsWith('//')) {
      return src;
    }
  }
  return null;
}

/** Strips markdown formatting and truncates cleanly at a word boundary. */
export function normalizeStoryTeaser(raw?: string | null, maxChars = 220): string {
  const clean = stripMarkdown(String(raw || ''))
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, Math.max(1, maxChars - 1));
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > maxChars * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.replace(/[,;:.!?–—-]+$/, '').trim()}…`;
}

function toIsoDate(value?: string | Date | null): string | undefined {
  if (!value) return undefined;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const s = String(value).trim();
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : undefined;
}

function formatShortGermanDate(iso?: string): string | undefined {
  if (!iso) return undefined;
  return parseDateSafe(iso).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function fnv1aHash(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export const STORY_AUTO_ADVANCE_MS = 6500;
export const STORY_HELP_IDLE_MS = 3500;

/** Clamps playback progress to [0, 1]. */
export function clampProgress(elapsedMs: number, durationMs: number): number {
  if (!Number.isFinite(elapsedMs) || !Number.isFinite(durationMs) || durationMs <= 0) return 0;
  return Math.max(0, Math.min(1, elapsedMs / durationMs));
}

export interface AdjacentStoryTarget {
  circleId: string;
  index: number;
  itemKey: string;
}

export interface HighlightPreviewEntry {
  circle: StoriesCirclePayload;
  distance: 1 | 2;
}

/** Returns up to `maxPerSide` previous/next highlight circles ordered left-to-right for desktop previews. */
export function getHighlightPreviewList(
  circles: StoriesCirclePayload[],
  circleId: string,
  maxPerSide = 2
): { prev: HighlightPreviewEntry[]; next: HighlightPreviewEntry[] } {
  const idx = circles.findIndex((c) => c.id === circleId);
  if (idx === -1) return { prev: [], next: [] };
  const limit = Math.max(0, Math.min(2, maxPerSide));

  const prev: HighlightPreviewEntry[] = [];
  for (let d = limit; d >= 1; d--) {
    const circle = circles[idx - d];
    if (circle && circle.itemKeys.length > 0) {
      prev.push({ circle, distance: d as 1 | 2 });
    }
  }

  const next: HighlightPreviewEntry[] = [];
  for (let d = 1; d <= limit; d++) {
    const circle = circles[idx + d];
    if (circle && circle.itemKeys.length > 0) {
      next.push({ circle, distance: d as 1 | 2 });
    }
  }

  return { prev, next };
}

/** Returns the first item of the previous/next highlight circle, or null at the ends. */
export function getAdjacentCircleTarget(
  circles: StoriesCirclePayload[],
  circleId: string,
  delta: -1 | 1
): AdjacentStoryTarget | null {
  const circleIdx = circles.findIndex((c) => c.id === circleId);
  if (circleIdx === -1) return null;
  const targetCircle = circles[circleIdx + delta];
  if (!targetCircle || targetCircle.itemKeys.length === 0) return null;
  return { circleId: targetCircle.id, index: 0, itemKey: targetCircle.itemKeys[0] };
}

/** Returns the previous/next story item, crossing circle boundaries when needed. */
export function getAdjacentStoryTarget(
  circles: StoriesCirclePayload[],
  circleId: string,
  index: number,
  delta: -1 | 1
): AdjacentStoryTarget | null {
  const circleIdx = circles.findIndex((c) => c.id === circleId);
  if (circleIdx === -1) return null;
  const circle = circles[circleIdx];
  if (!circle || circle.itemKeys.length === 0) return null;

  const nextIdx = index + delta;
  if (nextIdx >= 0 && nextIdx < circle.itemKeys.length) {
    return { circleId: circle.id, index: nextIdx, itemKey: circle.itemKeys[nextIdx] };
  }

  if (delta > 0 && circleIdx < circles.length - 1) {
    const nextCircle = circles[circleIdx + 1];
    if (nextCircle && nextCircle.itemKeys.length > 0) {
      return { circleId: nextCircle.id, index: 0, itemKey: nextCircle.itemKeys[0] };
    }
  } else if (delta < 0 && circleIdx > 0) {
    const prevCircle = circles[circleIdx - 1];
    if (prevCircle && prevCircle.itemKeys.length > 0) {
      const lastIdx = prevCircle.itemKeys.length - 1;
      return { circleId: prevCircle.id, index: lastIdx, itemKey: prevCircle.itemKeys[lastIdx] };
    }
  }

  return null;
}

/** Deterministically selects `limit` keys for a given YYYY-MM-DD date seed. */
export function selectDailyEvergreenKeys(
  poolKeys: string[],
  limit: number,
  dateKey: string
): string[] {
  if (limit <= 0 || poolKeys.length === 0) return [];
  const scored = poolKeys.map((key) => ({
    key,
    score: fnv1aHash(`${dateKey}:${key}`),
  }));
  scored.sort((a, b) => a.score - b.score || a.key.localeCompare(b.key));
  return scored.slice(0, limit).map((entry) => entry.key);
}

function isLocalAsset(url?: string | null): url is string {
  return typeof url === 'string' && url.trim().startsWith('/') && !url.trim().startsWith('//');
}

function toProjectBadge(data: StoryProjectSource['data']): string {
  if (data.scope === 'idea') return 'Ideenschmiede';
  if (data.scope === 'external') return 'Empfehlung';
  return 'OK Lab Projekt';
}

type CandidateItem = StoryItem & {
  featured?: boolean;
  scope?: string;
  category?: string;
  series?: string;
  slug: string;
};

function buildCandidates(sources: StoryBuildSources): Map<string, CandidateItem> {
  const map = new Map<string, CandidateItem>();

  for (const p of sources.projects) {
    const videoUrl = extractFirstVideoSrc(p.body);
    const imgUrl = isLocalAsset(p.data.image) ? p.data.image.trim() : null;
    const alt = (p.data.imageAlt || '').trim();
    const teaser = normalizeStoryTeaser(p.data.teaser || p.body);
    if ((!videoUrl && (!imgUrl || !alt)) || !teaser) continue;
    const date = toIsoDate(p.data.date);
    const key = `project:${p.id}`;
    map.set(key, {
      key,
      slug: p.id,
      type: 'project',
      title: p.data.title,
      teaser,
      mediaType: videoUrl ? 'video' : 'image',
      mediaUrl: videoUrl || imgUrl!,
      posterUrl: videoUrl && imgUrl ? imgUrl : undefined,
      mediaAlt: alt || p.data.title,
      date,
      dateLabel: formatShortGermanDate(date),
      badge: toProjectBadge(p.data),
      tags: (p.data.tags || []).slice(0, 5),
      href: `/projekte/${p.id}`,
      featured: Boolean(p.data.featured),
      scope: p.data.scope,
      category: p.data.category,
    });
  }

  for (const ev of sources.events) {
    const videoUrl = extractFirstVideoSrc(ev.body);
    const imgUrl = isLocalAsset(ev.data.image) ? ev.data.image.trim() : null;
    const alt = (ev.data.imageAlt || '').trim();
    const teaser = normalizeStoryTeaser(ev.data.teaser || ev.body);
    if ((!videoUrl && (!imgUrl || !alt)) || !teaser) continue;
    const date = toIsoDate(getEffectiveEventDate(ev) || ev.data.date);
    const key = `event:${ev.id}`;
    map.set(key, {
      key,
      slug: ev.id,
      type: 'event',
      title: ev.data.title,
      teaser,
      mediaType: videoUrl ? 'video' : 'image',
      mediaUrl: videoUrl || imgUrl!,
      posterUrl: videoUrl && imgUrl ? imgUrl : undefined,
      mediaAlt: alt || ev.data.title,
      date,
      dateLabel: formatShortGermanDate(date),
      location: ev.data.location?.trim() || undefined,
      badge: ev.data.category ? `Termin · ${ev.data.category}` : 'Termin',
      tags: (ev.data.tags || []).slice(0, 5),
      href: `/events/${ev.id}`,
      category: ev.data.category,
      series: ev.data.series,
    });
  }

  for (const b of sources.blog) {
    const videoUrl = extractFirstVideoSrc(b.body);
    const imgUrl = isLocalAsset(b.data.image) ? b.data.image.trim() : null;
    const alt = (b.data.imageAlt || '').trim();
    const bodyText = stripMarkdown(b.body || '');
    const title = (b.data.title || '').trim() || normalizeStoryTeaser(bodyText, 64);
    const teaser = normalizeStoryTeaser(b.body);
    if ((!videoUrl && (!imgUrl || !alt)) || !title || !teaser) continue;
    const date = toIsoDate(b.data.date);
    const key = `blog:${b.id}`;
    map.set(key, {
      key,
      slug: b.id,
      type: 'blog',
      title,
      teaser,
      mediaType: videoUrl ? 'video' : 'image',
      mediaUrl: videoUrl || imgUrl!,
      posterUrl: videoUrl && imgUrl ? imgUrl : undefined,
      mediaAlt: alt || title,
      date,
      dateLabel: formatShortGermanDate(date),
      badge: 'News',
      tags: (b.data.tags || []).slice(0, 5),
      href: `/blog/${b.id}`,
    });
  }

  for (const portal of sources.portale) {
    const imgUrl = isLocalAsset(portal.data.image) ? portal.data.image.trim() : null;
    const alt = (portal.data.imageAlt || '').trim();
    const teaser = normalizeStoryTeaser(portal.data.description);
    if (!imgUrl || !alt || !teaser) continue;
    const key = `portal:${portal.id}`;
    map.set(key, {
      key,
      slug: portal.id,
      type: 'portal',
      title: portal.data.title,
      teaser,
      mediaType: 'image',
      mediaUrl: imgUrl,
      mediaAlt: alt,
      badge: 'Datenportal',
      tags: (portal.data.tags || []).slice(0, 5),
      href: `/daten/portale/${portal.id}`,
    });
  }

  for (const ds of sources.datasets) {
    const imgUrl = isLocalAsset(ds.data.image) ? ds.data.image.trim() : null;
    const alt = (ds.data.imageAlt || '').trim();
    const teaser = normalizeStoryTeaser(ds.data.teaser || ds.data.description);
    if (!imgUrl || !alt || !teaser) continue;
    const key = `dataset:${ds.id}`;
    const formats = (ds.data.formats || []).slice(0, 2).map((f) => f.toUpperCase());
    map.set(key, {
      key,
      slug: ds.id,
      type: 'dataset',
      title: ds.data.title,
      teaser,
      mediaType: 'image',
      mediaUrl: imgUrl,
      mediaAlt: alt,
      badge: formats.length > 0 ? `Datensatz · ${formats.join('/')}` : 'Datensatz',
      tags: (ds.data.tags || []).slice(0, 5),
      href: `/daten/${ds.id}`,
    });
  }

  return map;
}

const FESTIVAL_SLUG_PATTERN = /(?:^|-)(odd\d*|fest\d*|das-?fest|kamuna|bunte-nacht)/i;
const EXPIRED_ANNOUNCEMENT_DAYS = 45;
const EXPIRED_ANNOUNCEMENT_PATTERN =
  /\b(anmeldung|einladung|invite|save[\s-]the[\s-]date|dieses\s+wochenende|wir\s+laden\s+ein)\b/i;
const RECURRING_MEETUP_SLUGS = new Set(['open-lab', 'okl-hackt']);

function isRecurringMeetup(slug: string): boolean {
  return RECURRING_MEETUP_SLUGS.has(slug.toLowerCase());
}

function isExpiredAnnouncementBlog(item: CandidateItem, todayMs: number): boolean {
  if (item.type !== 'blog' || !item.date) return false;
  const itemMs = new Date(`${item.date}T00:00:00Z`).getTime();
  return (
    todayMs - itemMs > EXPIRED_ANNOUNCEMENT_DAYS * 86_400_000 &&
    (EXPIRED_ANNOUNCEMENT_PATTERN.test(item.slug) || EXPIRED_ANNOUNCEMENT_PATTERN.test(item.title))
  );
}

function normalizeEditionKey(item: CandidateItem): string {
  const haystack = `${item.slug} ${item.title}`;
  const oddMatch = haystack.match(
    /(?:open\s+data\s+(?:hack\s*)?days?|\bodd)[\s-]*(?:20)?(\d{2})\b/i
  );
  if (oddMatch) return `odd:20${oddMatch[1]}`;
  const festMatch = haystack.match(/(?:das[\s-]?fest|\bfest)[\s-]*(?:20)?(\d{2})\b/i);
  if (festMatch) return `fest:20${festMatch[1]}`;
  const bunteMatch = haystack.match(/bunte[\s-]nacht[^\d]*(?:20)?(\d{2})\b/i);
  if (bunteMatch) return `bunte-nacht:20${bunteMatch[1]}`;
  return item.title
    .toLowerCase()
    .replace(/[^a-z0-9äöüß]+/g, ' ')
    .trim();
}

function mediaBasename(url: string): string {
  const idx = url.lastIndexOf('/');
  return (idx >= 0 ? url.slice(idx + 1) : url).toLowerCase();
}

function dedupeCircleItems(items: CandidateItem[]): CandidateItem[] {
  const seenKeys = new Set<string>();
  const seenMediaUrls = new Set<string>();
  const seenVideoFiles = new Set<string>();
  const seenEditions = new Set<string>();
  const result: CandidateItem[] = [];

  for (const item of items) {
    const mediaKey = item.mediaUrl.toLowerCase();
    const videoFile = item.mediaType === 'video' ? mediaBasename(item.mediaUrl) : null;
    const editionKey = normalizeEditionKey(item);
    if (
      seenKeys.has(item.key) ||
      seenMediaUrls.has(mediaKey) ||
      seenEditions.has(editionKey) ||
      (videoFile !== null && seenVideoFiles.has(videoFile))
    ) {
      continue;
    }
    seenKeys.add(item.key);
    seenMediaUrls.add(mediaKey);
    seenEditions.add(editionKey);
    if (videoFile !== null) seenVideoFiles.add(videoFile);
    result.push(item);
  }

  return result;
}

function normalizeCoverTopic(title: string): string {
  return title
    .toLowerCase()
    .replace(/\b20\d{2}\b/g, '')
    .replace(/[^a-z0-9äöüß]+/g, ' ')
    .trim();
}

function compareDateDesc(a?: { date?: string }, b?: { date?: string }): number {
  return (b?.date || '0000-00-00').localeCompare(a?.date || '0000-00-00');
}

function compareDateAsc(a?: { date?: string }, b?: { date?: string }): number {
  return (a?.date || '9999-99-99').localeCompare(b?.date || '9999-99-99');
}

function toPublicItem(item: CandidateItem): StoryItem {
  return {
    key: item.key,
    type: item.type,
    title: item.title,
    teaser: item.teaser,
    mediaType: item.mediaType,
    mediaUrl: item.mediaUrl,
    ...(item.posterUrl ? { posterUrl: item.posterUrl } : {}),
    ...(item.subtitleUrl ? { subtitleUrl: item.subtitleUrl } : {}),
    mediaAlt: item.mediaAlt,
    ...(item.date ? { date: item.date } : {}),
    ...(item.dateLabel ? { dateLabel: item.dateLabel } : {}),
    ...(item.location ? { location: item.location } : {}),
    badge: item.badge,
    tags: item.tags,
    href: item.href,
  };
}

/** Builds lightweight homepage circle summaries and the lazy-loaded viewer payload. */
export function buildStoriesData(
  sources: StoryBuildSources,
  config?: StoryHighlightsConfig | null,
  now: Date = new Date()
): { summaries: StoryCircleSummary[]; payload: StoriesIndexPayload } {
  if (!config || config.enabled === false || !Array.isArray(config.circles)) {
    return { summaries: [], payload: { circles: [], items: {} } };
  }

  const candidates = buildCandidates(sources);
  const allList = [...candidates.values()];
  const todayIso = now.toISOString().slice(0, 10);
  const todayMs = new Date(`${todayIso}T00:00:00Z`).getTime();
  const curatedKeys = new Set<string>();
  for (const circle of config.circles) {
    if (circle.mode !== 'curated') continue;
    for (const key of circle.items || []) {
      if (candidates.has(key)) curatedKeys.add(key);
    }
  }

  const summaries: StoryCircleSummary[] = [];
  const circlePayloads: StoriesCirclePayload[] = [];
  const usedItems: Record<string, StoryItem> = {};
  const usedCoverUrls = new Set<string>();
  const usedCoverTopics = new Set<string>();

  const recordKeys = (keys: string[]) => {
    for (const key of keys) {
      const entry = candidates.get(key);
      if (entry && !usedItems[key]) {
        usedItems[key] = toPublicItem(entry);
      }
    }
  };

  for (const circle of config.circles) {
    const limit = Math.max(1, circle.limit ?? 8);
    let itemKeys: string[] = [];
    let evergreenPoolKeys: string[] | undefined;

    if (circle.mode === 'curated') {
      itemKeys = (circle.items || []).filter((k) => candidates.has(k));
    } else if (circle.mode === 'auto-recent') {
      const upcomingEvents = allList
        .filter((i) => i.type === 'event' && i.date && i.date >= todayIso)
        .sort(
          (a, b) =>
            Number(b.mediaType === 'video') - Number(a.mediaType === 'video') ||
            Number(isRecurringMeetup(a.slug)) - Number(isRecurringMeetup(b.slug)) ||
            compareDateAsc(a, b)
        );
      const recentEvents =
        upcomingEvents.length > 0
          ? upcomingEvents.slice(0, 3)
          : allList
              .filter((i) => i.type === 'event' && !isRecurringMeetup(i.slug))
              .sort(compareDateDesc)
              .slice(0, 3);
      const recentBlog = allList
        .filter((i) => i.type === 'blog' && !isExpiredAnnouncementBlog(i, todayMs))
        .sort(compareDateDesc)
        .slice(0, 4);
      const internalProjects = allList.filter(
        (i) => i.type === 'project' && i.scope === 'internal'
      );
      const recentProjects = (
        internalProjects.length > 0 ? internalProjects : allList.filter((i) => i.type === 'project')
      )
        .sort(compareDateDesc)
        .slice(0, 4);
      const interleaved: CandidateItem[] = [];
      for (let idx = 0; idx < 4; idx++) {
        for (const group of [recentEvents, recentBlog, recentProjects]) {
          const item = group[idx];
          if (item) interleaved.push(item);
        }
      }
      itemKeys = dedupeCircleItems(interleaved)
        .slice(0, limit)
        .map((i) => i.key);
    } else if (circle.mode === 'tag') {
      const targetTags = new Set((circle.tags || []).map((t) => t.trim().toLowerCase()));
      const matching = allList.filter((item) => {
        if (isExpiredAnnouncementBlog(item, todayMs)) return false;
        const tagHit = item.tags.some((t) => targetTags.has(t.toLowerCase()));
        const catHit = item.category ? targetTags.has(item.category.toLowerCase()) : false;
        const slugHit =
          circle.id === 'festivals' &&
          (item.type === 'event' || item.type === 'blog') &&
          (FESTIVAL_SLUG_PATTERN.test(item.slug) ||
            (item.series ? FESTIVAL_SLUG_PATTERN.test(item.series) : false));
        return tagHit || catHit || slugHit;
      });
      matching.sort(
        (a, b) =>
          Number(b.mediaType === 'video') - Number(a.mediaType === 'video') || compareDateDesc(a, b)
      );
      itemKeys = dedupeCircleItems(matching)
        .slice(0, limit)
        .map((i) => i.key);
    } else if (circle.mode === 'collection') {
      const cols = new Set(circle.collections || []);
      const typeMap: Record<string, StoryEntityType> = {
        projects: 'project',
        events: 'event',
        blog: 'blog',
        portale: 'portal',
        datasets: 'dataset',
      };
      const wantedTypes = new Set([...cols].map((c) => typeMap[c]).filter(Boolean));
      if (wantedTypes.size === 1 && wantedTypes.has('project')) {
        const internal = allList
          .filter((i) => i.type === 'project' && i.scope === 'internal')
          .sort(
            (a, b) =>
              Number(curatedKeys.has(a.key)) - Number(curatedKeys.has(b.key)) ||
              Number(b.mediaType === 'video') - Number(a.mediaType === 'video') ||
              Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
              compareDateDesc(a, b)
          );
        const external = allList
          .filter((i) => i.type === 'project' && i.scope !== 'internal')
          .sort(compareDateDesc);
        itemKeys = dedupeCircleItems([...internal, ...external])
          .slice(0, limit)
          .map((i) => i.key);
      } else {
        const matching = allList
          .filter((i) => wantedTypes.has(i.type) && !isExpiredAnnouncementBlog(i, todayMs))
          .sort((a, b) =>
            wantedTypes.has('blog')
              ? compareDateDesc(a, b)
              : Number(b.mediaType === 'video') - Number(a.mediaType === 'video') ||
                compareDateDesc(a, b)
          );
        itemKeys = dedupeCircleItems(matching)
          .slice(0, limit)
          .map((i) => i.key);
      }
    } else if (circle.mode === 'evergreen-daily') {
      const minAgeMs = (circle.minAgeDays ?? 180) * 86_400_000;
      const pool = allList
        .filter((i) => {
          if (i.type !== 'project' && i.type !== 'event' && i.type !== 'blog') return false;
          if (isExpiredAnnouncementBlog(i, todayMs) || isRecurringMeetup(i.slug)) return false;
          if (!i.date) return false;
          const itemMs = new Date(`${i.date}T00:00:00Z`).getTime();
          return todayMs - itemMs >= minAgeMs;
        })
        .map((i) => i.key)
        .sort();
      evergreenPoolKeys = pool;
      itemKeys = selectDailyEvergreenKeys(pool, limit, todayIso);
      recordKeys(pool);
    }

    if (itemKeys.length === 0) continue;
    recordKeys(itemKeys);

    const coverCandidates = itemKeys
      .map((k) => candidates.get(k))
      .filter((item): item is NonNullable<typeof item> =>
        Boolean(item && (item.posterUrl?.endsWith('.webp') || item.mediaUrl.endsWith('.webp')))
      );
    const coverCandidate =
      coverCandidates.find((item) => {
        const url = item.posterUrl || item.mediaUrl;
        const topic = normalizeCoverTopic(item.title);
        const altTopic = normalizeCoverTopic(item.mediaAlt);
        return (
          !usedCoverUrls.has(url) && !usedCoverTopics.has(topic) && !usedCoverTopics.has(altTopic)
        );
      }) ||
      coverCandidates.find((item) => !usedCoverUrls.has(item.posterUrl || item.mediaUrl)) ||
      coverCandidates[0];
    if (!coverCandidate) continue;
    const coverUrl = coverCandidate.posterUrl || coverCandidate.mediaUrl;
    usedCoverUrls.add(coverUrl);
    usedCoverTopics.add(normalizeCoverTopic(coverCandidate.title));
    usedCoverTopics.add(normalizeCoverTopic(coverCandidate.mediaAlt));
    summaries.push({
      id: circle.id,
      label: circle.label,
      coverUrl,
      coverAlt: coverCandidate.mediaAlt,
      itemKeys,
    });

    circlePayloads.push({
      id: circle.id,
      label: circle.label,
      mode: circle.mode,
      limit,
      itemKeys,
      ...(evergreenPoolKeys ? { evergreenPoolKeys } : {}),
    });
  }

  return {
    summaries,
    payload: {
      circles: circlePayloads,
      items: usedItems,
    },
  };
}
