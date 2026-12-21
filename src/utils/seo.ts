import { FEDIVERSE_DEFAULT_URL, MASTODON_PROFILE_URL } from './blog';
import { getEffectiveEventDate, parseDateSafe, parseEventTimeRange } from './events';
import { stripMarkdown } from './qrcode';

export const SITE_URL = 'https://ok-lab-karlsruhe.de';
export const DEFAULT_OG_IMAGE = '/assets/images/home/hero/image.webp';
export const DEFAULT_DESCRIPTION =
  'OK Lab Karlsruhe – Offene Daten, Civic Tech und quelloffene Werkzeuge für Karlsruhe (Code for Germany).';

const GITHUB_ORG_URL = 'https://github.com/CodeforKarlsruhe';
const CODE_FOR_DE_URL = 'https://codefor.de';
const LOGO_PATH = '/assets/images/okl.svg';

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
  const normalized = withLead.length > 1 ? withLead.replace(/\/+$/, '') : '/';
  return `${getOrigin(site)}${normalized}`;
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
    sameAs: [GITHUB_ORG_URL, MASTODON_PROFILE_URL, FEDIVERSE_DEFAULT_URL, CODE_FOR_DE_URL],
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

  const { start: tStart, end: tEnd } = parseEventTimeRange(
    event.data.startTime,
    event.data.endTime
  );
  const startDate = tStart ? `${startDay}T${tStart.hhmm}:00` : startDay;

  let endDate: string | undefined;
  const sortedDays = (event.data.dates || [])
    .map((d) => toIsoDate(d))
    .filter((d): d is string => Boolean(d))
    .sort();
  const lastDay = sortedDays[sortedDays.length - 1];

  if (!event.data.isRegularMeeting && lastDay && lastDay > startDay) {
    endDate = tEnd ? `${lastDay}T${tEnd.hhmm}:00` : lastDay;
  } else if (tStart && tEnd) {
    let endDay = startDay;
    if (tEnd.h * 60 + tEnd.m <= tStart.h * 60 + tStart.m) {
      const next = parseDateSafe(startDay);
      next.setDate(next.getDate() + 1);
      endDay = toIsoDate(next) || startDay;
    }
    endDate = `${endDay}T${tEnd.hhmm}:00`;
  }

  const locationName = event.data.location?.trim();
  const location = locationName
    ? compact({
        '@type': 'Place',
        name: locationName,
        sameAs: event.data.locationUrl?.trim() || undefined,
      })
    : undefined;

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
    url: buildCanonicalUrl(`/events/${event.id}`, site),
    startDate,
    endDate,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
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
    ? (dataset.data.formats || []).filter(Boolean).map((fmt) => ({
        '@type': 'DataDownload',
        encodingFormat: fmt.toUpperCase(),
        contentUrl: dataset.data.url,
      }))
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
