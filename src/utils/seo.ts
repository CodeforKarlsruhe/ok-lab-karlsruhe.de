import fs from 'node:fs';
import path from 'node:path';
import { FEDIVERSE_DEFAULT_URL, MASTODON_PROFILE_URL } from './blog';
import { getEffectiveEventDate, parseDateSafe, parseEventTimeRange } from './events';
import { stripMarkdown } from './qrcode';

export const SITE_URL = 'https://ok-lab-karlsruhe.de';
export const DEFAULT_OG_IMAGE = '/assets/images/home/hero/image.webp';
export const DEFAULT_DESCRIPTION =
  'OK Lab Karlsruhe – Offene Daten, Civic Tech und quelloffene Werkzeuge für Karlsruhe (Code for Germany).';
export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/codeforka/';
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@ok-lab-karlsruhe';

const GITHUB_ORG_URL = 'https://github.com/CodeforKarlsruhe';
const CODE_FOR_DE_URL = 'https://codefor.de';
const LOGO_PATH = '/assets/images/okl-logo.webp';
const KARLSRUHE_VENUE_RE =
  /karlsruhe|zkm|fzi|triangel|impact\s?hub|entropia|klima-akademie|st[äa]ndehaus|kronenplatz|friedrichsplatz|marktplatz|schlossplatz|kit spark/i;
const ONLINE_EVENT_RE = /\b(online|virtuell|remote|livestream)\b/i;
const PLACEHOLDER_LOCATION_RE = /^(tba|tbd|ort folgt)$/i;

const DATASET_MIME_TYPES: Record<string, string | null> = {
  api: 'API',
  citygml: 'application/gml+xml',
  csv: 'text/csv',
  embeddings: 'EMBEDDINGS',
  geojson: 'application/geo+json',
  glb: 'model/gltf-binary',
  gpkg: 'application/geopackage+sqlite3',
  json: 'application/json',
  osm: 'application/vnd.openstreetmap.data+xml',
  pdf: 'application/pdf',
  shp: 'application/x-shapefile',
  sonstige: null,
  sql: 'application/sql',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

const MIME_BY_EXT: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
};

function getOrigin(site?: URL | string): string {
  return String(site || SITE_URL).replace(/\/+$/, '');
}

function compact(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value) && value.length === 0) continue;
    result[key] = value;
  }
  return result;
}

function toIsoDate(value?: string | Date | null): string | undefined {
  if (!value) return undefined;
  const d = parseDateSafe(value);
  if (isNaN(d.getTime())) return undefined;
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

export function toAbsoluteUrl(pathOrUrl: string, site?: URL | string): string {
  const trimmed = String(pathOrUrl || '').trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const origin = getOrigin(site);
  const path = `/${trimmed.replace(/^\/+/, '')}`;
  return `${origin}${path}`;
}

export function buildCanonicalUrl(pathname: string, site?: URL | string): string {
  const raw = String(pathname || '/').split(/[?#]/, 1)[0];
  const collapsed = raw.replace(/\/{2,}/g, '/');
  const withLead = collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
  const withoutTrailing = withLead.length > 1 ? withLead.replace(/\/+$/, '') : '';
  return `${getOrigin(site)}${withoutTrailing}/`;
}

export function formatPageTitle(
  title: string,
  siteName = 'OK Lab Karlsruhe',
  maxLength = 60
): string {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return siteName;
  const withSuffix = `${cleanTitle} — ${siteName}`;
  if (withSuffix.length <= maxLength) return withSuffix;
  return cleanTitle;
}

export interface LocalImageMeta {
  width: number;
  height: number;
  type: string;
}

function readRasterDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 12) return null;
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return buf.length >= 24 ? { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) } : null;
  }
  const head6 = buf.subarray(0, 6).toString('ascii');
  if (head6 === 'GIF87a' || head6 === 'GIF89a') {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    const chunk = buf.subarray(12, 16).toString('ascii');
    if (chunk === 'VP8 ' && buf.length >= 30) {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    }
    if (chunk === 'VP8L' && buf.length >= 25) {
      const b = buf.readUInt32LE(21);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    if (chunk === 'VP8X' && buf.length >= 30) {
      return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
    }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset++;
        continue;
      }
      while (offset < buf.length && buf[offset] === 0xff) offset++;
      if (offset >= buf.length) break;
      const marker = buf[offset++];
      if (
        marker === 0xd8 ||
        marker === 0xd9 ||
        marker === 0x01 ||
        (marker >= 0xd0 && marker <= 0xd7)
      ) {
        continue;
      }
      if (offset + 2 > buf.length) break;
      const segLen = buf.readUInt16BE(offset);
      const isSof =
        marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof && offset + 7 <= buf.length) {
        return { height: buf.readUInt16BE(offset + 3), width: buf.readUInt16BE(offset + 5) };
      }
      if (segLen < 2) break;
      offset += segLen;
    }
  }
  return null;
}

const imageMetaCache = new Map<string, LocalImageMeta | null>();

export function getLocalImageMeta(imagePath?: string | null): LocalImageMeta | null {
  if (!imagePath || /^https?:\/\//i.test(imagePath)) return null;
  const cleanRel = imagePath.split(/[?#]/, 1)[0].replace(/^\/+/, '');
  if (!cleanRel) return null;
  if (/^og\/.+\.png$/i.test(cleanRel)) {
    return { width: 1200, height: 630, type: 'image/png' };
  }
  if (imageMetaCache.has(cleanRel)) return imageMetaCache.get(cleanRel) ?? null;

  const type = MIME_BY_EXT[path.posix.extname(cleanRel).toLowerCase()];
  if (!type) {
    imageMetaCache.set(cleanRel, null);
    return null;
  }

  try {
    const absPath = path.resolve(process.cwd(), 'public', cleanRel);
    const dims = readRasterDimensions(fs.readFileSync(absPath));
    const meta = dims ? { ...dims, type } : null;
    imageMetaCache.set(cleanRel, meta);
    return meta;
  } catch {
    imageMetaCache.set(cleanRel, null);
    return null;
  }
}

export function getBerlinUtcOffset(isoDate: string): string {
  const ref = new Date(`${isoDate}T12:00:00Z`);
  if (isNaN(ref.getTime())) return '+01:00';
  const part = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Berlin',
    timeZoneName: 'shortOffset',
  })
    .formatToParts(ref)
    .find((p) => p.type === 'timeZoneName')?.value;
  const m = part?.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!m) return '+01:00';
  return `${m[1]}${m[2].padStart(2, '0')}:${(m[3] || '00').padStart(2, '0')}`;
}

export function toMetaDescription(input?: string, maxLength = 155): string {
  if (!input) return DEFAULT_DESCRIPTION;
  const cleaned = stripMarkdown(input.replace(/\{%[\s\S]*?%\}/g, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return DEFAULT_DESCRIPTION;
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, Math.max(1, maxLength - 1));
  const lastSpace = sliced.lastIndexOf(' ');
  const truncated = (lastSpace > maxLength * 0.5 ? sliced.slice(0, lastSpace) : sliced).replace(
    /[,;:.!?\s–—-]+$/,
    ''
  );
  return `${truncated}…`;
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

interface OrgRef {
  data: { name: string; url?: string };
}

interface PersonRef {
  data: { name: string };
}

function toOrgSchema(org: OrgRef): Record<string, unknown> {
  return compact({
    '@type': 'Organization',
    name: org.data.name,
    url: org.data.url || undefined,
  });
}

function buildLabOrgSummary(site?: URL | string, withLogo = false): Record<string, unknown> {
  return compact({
    '@type': 'Organization',
    name: 'OK Lab Karlsruhe',
    url: toAbsoluteUrl('/', site),
    logo: withLogo
      ? {
          '@type': 'ImageObject',
          url: toAbsoluteUrl(LOGO_PATH, site),
        }
      : undefined,
  });
}

export function buildOrganizationJsonLd(site?: URL | string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'OK Lab Karlsruhe',
    alternateName: 'Code for Karlsruhe',
    url: toAbsoluteUrl('/', site),
    logo: toAbsoluteUrl(LOGO_PATH, site),
    email: 'mailto:info@ok-lab-karlsruhe.de',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Karlsruhe',
      addressRegion: 'Baden-Württemberg',
      addressCountry: 'DE',
    },
    sameAs: [
      GITHUB_ORG_URL,
      INSTAGRAM_PROFILE_URL,
      YOUTUBE_CHANNEL_URL,
      MASTODON_PROFILE_URL,
      FEDIVERSE_DEFAULT_URL,
      CODE_FOR_DE_URL,
    ],
  };
}

export function buildWebsiteJsonLd(site?: URL | string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'OK Lab Karlsruhe',
    url: toAbsoluteUrl('/', site),
    inLanguage: 'de',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${toAbsoluteUrl('/suche', site)}?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
  site?: URL | string
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path, site),
    })),
  };
}

export function buildProjectJsonLd(
  project: {
    id: string;
    body?: string;
    data: {
      title: string;
      teaser?: string;
      repoUrl?: string;
      projectUrl?: string;
      image?: string | null;
      date?: string | Date;
      tags?: string[];
    };
  },
  persons: PersonRef[] = [],
  orgs: OrgRef[] = [],
  site?: URL | string
): Record<string, unknown> {
  const url = buildCanonicalUrl(`/projekte/${project.id}`, site);
  const orgEntities = orgs.map(toOrgSchema);
  const personEntities = persons.map((p) => ({ '@type': 'Person', name: p.data.name }));

  return compact({
    '@context': 'https://schema.org',
    '@type': project.data.repoUrl ? 'SoftwareSourceCode' : 'CreativeWork',
    name: project.data.title,
    description: toMetaDescription(project.data.teaser || project.body),
    url,
    mainEntityOfPage: url,
    codeRepository: project.data.repoUrl || undefined,
    sameAs: project.data.projectUrl || undefined,
    image: project.data.image ? toAbsoluteUrl(project.data.image, site) : undefined,
    datePublished: toIsoDate(project.data.date),
    keywords: (project.data.tags || []).filter(Boolean),
    author:
      orgEntities.length > 0 ? orgEntities : personEntities.length > 0 ? personEntities : undefined,
    contributor: orgEntities.length > 0 && personEntities.length > 0 ? personEntities : undefined,
    inLanguage: 'de',
  });
}

export function buildEventJsonLd(
  event: {
    id: string;
    body?: string;
    data: {
      title: string;
      teaser?: string;
      dates?: Array<string | Date>;
      isRegularMeeting?: boolean;
      startTime?: string | null;
      endTime?: string | null;
      location?: string;
      locationUrl?: string;
      registrationUrl?: string;
      image?: string | null;
    };
  },
  orgs: OrgRef[] = [],
  site?: URL | string
): Record<string, unknown> | null {
  const effectiveRaw = getEffectiveEventDate(event);
  const startDay = toIsoDate(effectiveRaw);
  if (!startDay) return null;

  const eventUrl = buildCanonicalUrl(`/events/${event.id}`, site);
  const { start: tStart, end: tEnd } = parseEventTimeRange(
    event.data.startTime,
    event.data.endTime
  );
  const startDate = tStart
    ? `${startDay}T${tStart.hhmm}:00${getBerlinUtcOffset(startDay)}`
    : startDay;

  let endDate: string | undefined;
  const sortedDays = (event.data.dates || [])
    .map((d) => toIsoDate(d))
    .filter((d): d is string => Boolean(d))
    .sort();
  const lastDay = sortedDays[sortedDays.length - 1];

  if (!event.data.isRegularMeeting && lastDay && lastDay > startDay) {
    endDate = tEnd ? `${lastDay}T${tEnd.hhmm}:00${getBerlinUtcOffset(lastDay)}` : lastDay;
  } else if (tStart && tEnd) {
    let endDay = startDay;
    if (tEnd.h * 60 + tEnd.m <= tStart.h * 60 + tStart.m) {
      const next = parseDateSafe(startDay);
      next.setDate(next.getDate() + 1);
      endDay = toIsoDate(next) || startDay;
    }
    endDate = `${endDay}T${tEnd.hhmm}:00${getBerlinUtcOffset(endDay)}`;
  }

  const locationName = event.data.location?.trim();
  const isOnline = Boolean(locationName && ONLINE_EVENT_RE.test(locationName));
  const isPlaceholder = Boolean(locationName && PLACEHOLDER_LOCATION_RE.test(locationName));

  let location: Record<string, unknown> | undefined;
  if (isOnline) {
    location = compact({
      '@type': 'VirtualLocation',
      name: locationName,
      url: event.data.locationUrl?.trim() || eventUrl,
    });
  } else if (locationName && !isPlaceholder) {
    const address = KARLSRUHE_VENUE_RE.test(locationName)
      ? {
          '@type': 'PostalAddress',
          addressLocality: 'Karlsruhe',
          addressRegion: 'Baden-Württemberg',
          addressCountry: 'DE',
        }
      : /\bettlingen\b/i.test(locationName)
        ? {
            '@type': 'PostalAddress',
            addressLocality: 'Ettlingen',
            addressRegion: 'Baden-Württemberg',
            addressCountry: 'DE',
          }
        : {
            '@type': 'PostalAddress',
            addressCountry: 'DE',
          };
    location = compact({
      '@type': 'Place',
      name: locationName,
      address,
      sameAs: event.data.locationUrl?.trim() || undefined,
    });
  }

  const organizer = orgs.length > 0 ? orgs.map(toOrgSchema) : buildLabOrgSummary(site);
  const offers = event.data.registrationUrl?.trim()
    ? {
        '@type': 'Offer',
        price: 0,
        priceCurrency: 'EUR',
        url: event.data.registrationUrl.trim(),
      }
    : undefined;

  return compact({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.data.title,
    description: toMetaDescription(event.data.teaser || event.body),
    url: eventUrl,
    startDate,
    endDate,
    eventAttendanceMode: isOnline
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    isAccessibleForFree: true,
    location,
    organizer,
    offers,
    image: event.data.image ? toAbsoluteUrl(event.data.image, site) : undefined,
    inLanguage: 'de',
  });
}

export function buildDatasetJsonLd(
  dataset: {
    id: string;
    data: {
      title: string;
      description?: string;
      teaser?: string;
      url?: string;
      tags?: string[];
      formats?: string[];
      image?: string | null;
    };
  },
  publishers: OrgRef[] = [],
  site?: URL | string
): Record<string, unknown> {
  const publisherEntities = publishers.map(toOrgSchema);
  const distribution = dataset.data.url
    ? (dataset.data.formats || []).filter(Boolean).map((fmt) => {
        const key = fmt.trim().toLowerCase();
        const encodingFormat =
          key in DATASET_MIME_TYPES ? DATASET_MIME_TYPES[key] : fmt.toUpperCase();
        return compact({
          '@type': 'DataDownload',
          encodingFormat: encodingFormat ?? undefined,
          contentUrl: dataset.data.url,
        });
      })
    : [];

  return compact({
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: dataset.data.title,
    description: toMetaDescription(dataset.data.teaser || dataset.data.description),
    url: buildCanonicalUrl(`/daten/${dataset.id}`, site),
    sameAs: dataset.data.url || undefined,
    inLanguage: 'de',
    publisher: publisherEntities.length > 0 ? publisherEntities : undefined,
    keywords: (dataset.data.tags || []).filter(Boolean),
    distribution,
    image: dataset.data.image ? toAbsoluteUrl(dataset.data.image, site) : undefined,
  });
}

export function buildBlogPostingJsonLd(
  post: {
    id: string;
    body?: string;
    data: {
      title?: string;
      date: string | Date;
      image?: string | null;
      tags?: string[];
    };
  },
  authorName?: string,
  site?: URL | string
): Record<string, unknown> {
  const trimmedAuthor = authorName?.trim();
  return compact({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.data.title?.trim() || toMetaDescription(post.body, 90),
    description: toMetaDescription(post.body || post.data.title),
    url: buildCanonicalUrl(`/blog/${post.id}`, site),
    datePublished: toIsoDate(post.data.date),
    inLanguage: 'de',
    author: trimmedAuthor ? { '@type': 'Person', name: trimmedAuthor } : buildLabOrgSummary(site),
    publisher: buildLabOrgSummary(site, true),
    image: post.data.image ? toAbsoluteUrl(post.data.image, site) : undefined,
    keywords: (post.data.tags || []).filter(Boolean),
  });
}
