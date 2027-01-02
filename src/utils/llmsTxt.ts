import type { CollectionEntry } from 'astro:content';
import { FEDIVERSE_DEFAULT_URL, MASTODON_PROFILE_URL, formatBlogDate } from './blog';
import { formatEventDates, getEffectiveEventDate, isEventUpcoming, parseDateSafe } from './events';
import {
  INSTAGRAM_PROFILE_URL,
  YOUTUBE_CHANNEL_URL,
  toAbsoluteUrl as toAbsoluteSeoUrl,
} from './seo';
import { stripMarkdown } from './qrcode';

export const DEFAULT_BASE_URL = 'https://ok-lab-karlsruhe.de';

const DEFAULT_SUMMARY =
  'Das OK Lab Karlsruhe erschließt öffentliche Daten und baut quelloffene Werkzeuge für Karlsruhe – als ehrenamtliche Gruppe von Code for Germany.';

export interface LlmsTxtInput {
  home?: Pick<CollectionEntry<'pages'>, 'data'>;
  projects: CollectionEntry<'projects'>[];
  events: CollectionEntry<'events'>[];
  datasets: CollectionEntry<'datasets'>[];
  portals?: CollectionEntry<'portale'>[];
  blog?: CollectionEntry<'blog'>[];
}

function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, '');
  return trimmed || DEFAULT_BASE_URL;
}

function cleanText(input?: string, maxLength = 180): string {
  if (!input) return '';
  const withoutTags = input.replace(/\{%[\s\S]*?%\}/g, ' ').replace(/<[^>]+>/g, ' ');
  const stripped = stripMarkdown(withoutTags);
  if (!stripped || stripped.length <= maxLength) return stripped;

  const slice = stripped.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > maxLength * 0.5 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,;:–—-]+$/, '').trimEnd()}…`;
}

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
  }
  return result;
}

function byTitleDe(a: { data: { title: string } }, b: { data: { title: string } }): number {
  return a.data.title.localeCompare(b.data.title, 'de');
}

function formatBullet(label: string, url: string, detail?: string): string {
  const title = label.trim();
  return detail ? `- [${title}](${url}): ${detail}` : `- [${title}](${url})`;
}

/**
 * Generates the llmstxt.org Markdown overview for the OK Lab Karlsruhe website.
 */
export function buildLlmsTxt(
  input: LlmsTxtInput,
  baseUrl = DEFAULT_BASE_URL,
  now = new Date()
): string {
  const base = normalizeBaseUrl(baseUrl);
  const url = (path: string) => toAbsoluteSeoUrl(path, base);

  const rawLead =
    typeof input.home?.data?.hero?.lead === 'string' ? input.home.data.hero.lead : undefined;
  const summary = cleanText(rawLead, 320) || DEFAULT_SUMMARY;

  // Projects: featured (non-external) first, then active internal, then idea hubs.
  const projects = dedupeById(input.projects);
  const internalCount = projects.filter((p) => p.data.scope === 'internal').length;
  const ideaCount = projects.filter((p) => p.data.scope === 'idea').length;
  const externalProjects = projects.filter((p) => p.data.scope === 'external').sort(byTitleDe);
  const externalCount = externalProjects.length;

  const usedProjectIds = new Set<string>();
  const pickProjects = (predicate: (p: CollectionEntry<'projects'>) => boolean) =>
    projects
      .filter((p) => !usedProjectIds.has(p.id) && predicate(p))
      .sort(byTitleDe)
      .map((p) => {
        usedProjectIds.add(p.id);
        return p;
      });

  const orderedProjects = [
    ...pickProjects((p) => p.data.featured && p.data.scope !== 'external'),
    ...pickProjects((p) => p.data.scope === 'internal' && p.data.status === 'active'),
    ...pickProjects((p) => p.data.scope === 'idea'),
    ...pickProjects((p) => p.data.scope === 'internal' && p.data.status !== 'active'),
  ];

  const projectLines: string[] = [];
  if (projects.length > 0) {
    const countParts = [
      internalCount === 1 ? '1 eigenes Projekt' : `${internalCount} eigene Projekte`,
      ideaCount === 1 ? '1 Ideen-Hub' : `${ideaCount} Ideen-Hubs`,
      externalCount === 1
        ? '1 empfohlenes externes Projekt'
        : `${externalCount} empfohlene externe Projekte`,
    ];
    projectLines.push(`Übersicht über ${countParts.join(', ')}.`);
    projectLines.push('');
  }

  for (const project of orderedProjects) {
    const teaser = cleanText(project.data.teaser, 160);
    const label =
      project.data.scope === 'idea'
        ? `${project.data.title} (Idee)`
        : project.data.status === 'completed'
          ? `${project.data.title} (abgeschlossen)`
          : project.data.status === 'archived'
            ? `${project.data.title} (archiviert)`
            : project.data.title;
    projectLines.push(formatBullet(label, url(`/projekte/${project.id}/`), teaser));
  }

  const externalProjectLines: string[] = [];
  if (externalProjects.length > 0) {
    externalProjectLines.push(
      `Wir bauen ein zentrales Verzeichnis für Civic-Tech- und Open-Source-Projekte in und um Karlsruhe auf ([alle empfohlenen Projekte](${url('/projekte#verwandte')})).`
    );
    externalProjectLines.push('');
    for (const project of externalProjects) {
      externalProjectLines.push(
        formatBullet(
          project.data.title,
          url(`/projekte/${project.id}/`),
          cleanText(project.data.teaser, 160)
        )
      );
    }
  }

  // Events: regular meetings with rhythm + upcoming non-regular events sorted soonest first.
  const events = dedupeById(input.events);
  const regularMeetings = events
    .filter((ev) => ev.data.isRegularMeeting)
    .sort((a, b) => {
      const da = getEffectiveEventDate(a, now) || '9999-99-99';
      const db = getEffectiveEventDate(b, now) || '9999-99-99';
      return da.localeCompare(db) || byTitleDe(a, b);
    });

  const upcomingEvents = events
    .filter((ev) => !ev.data.isRegularMeeting && isEventUpcoming(ev, now))
    .sort((a, b) => {
      const da = getEffectiveEventDate(a, now) || '9999-99-99';
      const db = getEffectiveEventDate(b, now) || '9999-99-99';
      return da.localeCompare(db) || byTitleDe(a, b);
    });

  const eventLines: string[] = [];
  for (const ev of regularMeetings) {
    const rhythm = cleanText(ev.data.rhythm, 120) || formatEventDates(ev.data);
    const teaser = cleanText(ev.data.teaser, 140);
    const detail = teaser ? `${rhythm} – ${teaser}` : rhythm;
    eventLines.push(formatBullet(ev.data.title, url(`/events/${ev.id}/`), detail));
  }
  for (const ev of upcomingEvents) {
    const dateLabel = formatEventDates(ev.data);
    const teaser = cleanText(ev.data.teaser, 140);
    const detail = teaser ? `${dateLabel} – ${teaser}` : dateLabel;
    eventLines.push(formatBullet(ev.data.title, url(`/events/${ev.id}/`), detail));
  }

  // Portals: sorted alphabetically in German.
  const portals = dedupeById(input.portals || []).sort(byTitleDe);
  const portalLines = portals.map((portal) =>
    formatBullet(
      portal.data.title,
      url(`/daten/portale/${portal.id}/`),
      cleanText(portal.data.description, 160)
    )
  );

  // Blog: latest 10 posts sorted newest first.
  const blogPosts = dedupeById(input.blog || [])
    .sort((a, b) => parseDateSafe(b.data.date).getTime() - parseDateSafe(a.data.date).getTime())
    .slice(0, 10);
  const blogLines = blogPosts.map((post) => {
    const explicitTitle = post.data.title?.trim();
    const title =
      explicitTitle ||
      cleanText(post.body, 70) ||
      `Blog-Beitrag vom ${formatBlogDate(post.data.date)}`;
    const dateLabel = formatBlogDate(post.data.date);
    return formatBullet(title, url(`/blog/${post.id}/`), dateLabel);
  });

  // Datasets: sorted alphabetically in German.
  const datasets = dedupeById(input.datasets).sort(byTitleDe);
  const datasetLines = datasets.map((ds) =>
    formatBullet(
      ds.data.title,
      url(`/daten/${ds.id}/`),
      cleanText(ds.data.teaser || ds.data.description, 160)
    )
  );

  const sections: string[] = [
    '# OK Lab Karlsruhe',
    '',
    `> ${summary}`,
    '',
    '## Hauptseiten',
    '',
    formatBullet('Startseite', url('/'), 'Überblick, nächste Termine und ausgewählte Projekte'),
    formatBullet('Über uns', url('/about'), 'Verein, Arbeitsweise, Team und Mitmachmöglichkeiten'),
    formatBullet(
      'Projekte',
      url('/projekte'),
      'Eigene Projekte, Ideen-Hubs und ein zentrales Verzeichnis für Civic-Tech-Projekte in und um Karlsruhe'
    ),
    formatBullet('Termine', url('/events'), 'Regelmäßige Treffen, Hackdays und Workshops'),
    formatBullet(
      'Offene Daten & Portale',
      url('/daten'),
      'Datensätze und Datenportale für Karlsruhe'
    ),
    formatBullet('Blog & Impulse', url('/blog'), 'Berichte, Notizen und Links aus dem Lab'),
    formatBullet(
      'Protokolle',
      url('/protokolle'),
      'Öffentliche Protokolle von Treffen und Sitzungen'
    ),
    formatBullet(
      'Presse & Design',
      url('/presse'),
      'Kurzbeschreibung, Logos, Farben, Typografie und Pressekontakt'
    ),
    formatBullet('Satzung', url('/satzung'), 'Vereinssatzung von Code for Karlsruhe (i. G.)'),
    formatBullet(
      'Impressum & Datenschutz',
      url('/impressum'),
      'Rechtliche Angaben und Datenschutz'
    ),
    '',
    '## Maschinenlesbare Endpunkte',
    '',
    formatBullet('RSS-Feed', url('/blog/rss.xml'), 'Aktuelle Blog-Beiträge als RSS 2.0'),
    formatBullet(
      'Projectlist',
      url('/projects/projectlist.json'),
      'Projekte und Termine im Code-for-Germany-Format'
    ),
    formatBullet('Suchindex', url('/search-index.json'), 'Volltextindex der Website-Inhalte'),
    formatBullet('Sitemap', url('/sitemap-index.xml'), 'XML-Sitemap aller indexierbaren Seiten'),
    '',
    '## Ausgewählte & aktive Projekte',
    '',
    ...(projectLines.length > 0 ? projectLines : ['Aktuell sind keine Projekte hinterlegt.']),
    ...(externalProjectLines.length > 0
      ? [
          '',
          '## Verzeichnis empfohlener Civic-Tech-Projekte (Karlsruhe & Region)',
          '',
          ...externalProjectLines,
        ]
      : []),
    '',
    '## Kommende Termine & regelmäßige Treffen',
    '',
    ...(eventLines.length > 0
      ? eventLines
      : ['Aktuell sind keine kommenden Termine oder regelmäßigen Treffen hinterlegt.']),
    '',
    '## Offene Datensätze',
    '',
    ...(datasetLines.length > 0 ? datasetLines : ['Aktuell sind keine Datensätze hinterlegt.']),
    ...(portalLines.length > 0 ? ['', '## Datenportale', '', ...portalLines] : []),
    ...(blogLines.length > 0 ? ['', '## Aktuelle Blog-Beiträge', '', ...blogLines] : []),
    '',
    '## Kontakt & Kanäle',
    '',
    formatBullet('E-Mail', 'mailto:info@ok-lab-karlsruhe.de', 'info@ok-lab-karlsruhe.de'),
    formatBullet('GitHub', 'https://github.com/CodeforKarlsruhe', 'Quellcode und Issue-Tracker'),
    formatBullet('Instagram', INSTAGRAM_PROFILE_URL, 'Einblicke, Reels und Veranstaltungshinweise'),
    formatBullet('YouTube', YOUTUBE_CHANNEL_URL, 'Vorträge, Rückblicke und Projektvideos'),
    formatBullet('Mastodon', MASTODON_PROFILE_URL, 'Neuigkeiten im Fediverse'),
    formatBullet('Feddit', FEDIVERSE_DEFAULT_URL, 'Community-Austausch zu Open Data in Karlsruhe'),
    '',
  ];

  return sections.join('\n');
}
