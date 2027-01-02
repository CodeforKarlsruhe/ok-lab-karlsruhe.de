import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, getEntry } from 'astro:content';
import {
  buildEventOgSchedule,
  renderOgCardPng,
  shouldSkipOgImages,
  type OgCardInput,
} from '../../utils/ogCard';
import { stripMarkdown } from '../../utils/qrcode';
import { parseDateSafe } from '../../utils/events';
import { DEFAULT_DESCRIPTION } from '../../utils/seo';

export const prerender = true;

function formatProjectBadge(scope: string, category?: string): string {
  const cat = category?.trim();
  if (scope === 'idea') return cat ? `Idee · ${cat}` : 'Ideenschmiede';
  if (scope === 'external') return cat ? `Empfehlung · ${cat}` : 'Empfehlung';
  return cat ? `Projekt · ${cat}` : 'Projekt';
}

function resolveNames(ids: string[] | undefined, lookup: Map<string, string>): string[] {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const seen = new Set<string>();
  const names: string[] = [];
  for (const id of ids) {
    const name = lookup.get(id);
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}

export const getStaticPaths: GetStaticPaths = async () => {
  if (shouldSkipOgImages()) {
    return [];
  }

  const [
    projects,
    events,
    datasets,
    portale,
    blog,
    protocols,
    persons,
    organizations,
    homeEntry,
    aboutEntry,
    impressumEntry,
    satzungEntry,
    guideEntry,
  ] = await Promise.all([
    getCollection('projects'),
    getCollection('events'),
    getCollection('datasets'),
    getCollection('portale'),
    getCollection('blog'),
    getCollection('protocols'),
    getCollection('persons'),
    getCollection('organizations'),
    getEntry('pages', 'home'),
    getEntry('pages', 'about'),
    getEntry('pages', 'impressum'),
    getEntry('pages', 'satzung'),
    getEntry('pages', 'civic-tech-guide'),
  ]);

  const homeData = homeEntry?.data;
  const aboutData = aboutEntry?.data;
  const personById = new Map(persons.map((p) => [p.id, p.data.name]));
  const orgById = new Map(organizations.map((o) => [o.id, o.data.name]));

  const homeTitle =
    [homeData?.hero?.titleLine1, homeData?.hero?.titleHighlight].filter(Boolean).join(' ') ||
    'Offene Daten für ein besseres Karlsruhe';

  const paths: Array<{ params: { slug: string }; props: { card: OgCardInput } }> = [
    {
      params: { slug: 'default' },
      props: {
        card: {
          title: 'OK Lab Karlsruhe',
          subtitle: DEFAULT_DESCRIPTION,
          badge: 'Code for Karlsruhe',
          tags: ['Open Data', 'Civic Tech', 'Open Source'],
          image: null,
        },
      },
    },
    {
      params: { slug: 'home' },
      props: {
        card: {
          title: homeTitle,
          subtitle:
            homeData?.hero?.lead ||
            'Ehrenamtliche Civic-Tech-Community für offene Daten und Open Source in Karlsruhe.',
          badge: 'Code for Karlsruhe',
          tags: ['Open Data', 'Civic Tech', 'Open Source'],
          image: homeData?.hero?.image ?? null,
          imageCrop: 'attention',
        },
      },
    },
    {
      params: { slug: 'projekte' },
      props: {
        card: {
          title: 'Unsere Projekte',
          subtitle:
            'Eigene Open-Source-Projekte aus dem Lab, ein regionales Verzeichnis für Civic Tech rund um Karlsruhe und offene Ideen zum Mitmachen.',
          badge: 'Übersicht',
          highlightMeta: `${projects.length} Einträge`,
          highlightMetaKind: 'stat',
          tags: ['Open Source', 'Civic Tech', 'Karlsruhe'],
          image: null,
        },
      },
    },
    {
      params: { slug: 'events' },
      props: {
        card: {
          title: 'Termine',
          subtitle: 'Treffen, Workshops und Veranstaltungen rund um Open Data in Karlsruhe.',
          badge: 'Übersicht',
          highlightMeta: `${events.length} Termine`,
          highlightMetaKind: 'stat',
          tags: ['Community', 'Workshops', 'Hackdays'],
          image: null,
        },
      },
    },
    {
      params: { slug: 'daten' },
      props: {
        card: {
          title: 'Offene Daten & Portale',
          subtitle:
            'Kuratierte Sammlung offener Datensätze, kommunaler Portale und Schnittstellen für Karlsruhe und Baden-Württemberg.',
          badge: 'Übersicht',
          highlightMeta: `${datasets.length} Datensätze · ${portale.length} Portale`,
          highlightMetaKind: 'stat',
          tags: ['Open Data', 'APIs', 'Baden-Württemberg'],
          image: null,
        },
      },
    },
    {
      params: { slug: 'blog' },
      props: {
        card: {
          title: 'Blog & Impulse',
          subtitle:
            'Kurze Eindrücke von Veranstaltungen, spannende Links und Neuigkeiten aus dem OK Lab Karlsruhe.',
          badge: 'Übersicht',
          highlightMeta: `${blog.length} Beiträge`,
          highlightMetaKind: 'stat',
          tags: ['Berichte', 'News', 'Community'],
          image: null,
        },
      },
    },
    {
      params: { slug: 'about' },
      props: {
        card: {
          title: 'Über uns',
          subtitle:
            aboutData?.hero?.lead ||
            'Ehrenamtliche entwickeln offene Datenanwendungen und Civic-Tech-Werkzeuge für Karlsruhe.',
          badge: 'Community',
          tags: ['Open Data', 'Civic Tech', 'Open Source'],
          image: aboutData?.hero?.image ?? null,
          imageCrop: 'attention',
        },
      },
    },
    {
      params: { slug: 'suche' },
      props: {
        card: {
          title: 'Suche',
          subtitle:
            'Durchsuche alle Projekte, Events, Datensätze, Protokolle, Ideen und Datenportale des OK Lab Karlsruhe.',
          tags: ['Projekte', 'Termine', 'Daten', 'Blog'],
          image: null,
        },
      },
    },
    {
      params: { slug: 'tooling' },
      props: {
        card: {
          title: 'Internes Tooling',
          subtitle: 'Interne Werkzeuge und Dienste des OK Lab Karlsruhe.',
          tags: ['Nextcloud', 'GitHub', 'Keystatic'],
          image: null,
        },
      },
    },
    {
      params: { slug: 'protokolle' },
      props: {
        card: {
          title: 'Protokolle',
          subtitle:
            'Alle öffentlichen Treffen, Beschlüsse und Arbeitsergebnisse des OK Lab Karlsruhe transparent dokumentiert.',
          badge: 'Übersicht',
          tags: ['Plenum', 'Vorstand', 'Beschlüsse'],
          image: null,
        },
      },
    },
    {
      params: { slug: 'mitgliedsantrag' },
      props: {
        card: {
          title: 'Mitgliedsantrag',
          subtitle:
            'Aufnahmeantrag und Mitgliedsdatenbogen für den Verein Code for Karlsruhe (Verein in Gründung).',
          badge: 'Verein',
          tags: ['Code for Karlsruhe', 'Mitmachen'],
          image: null,
        },
      },
    },
    {
      params: { slug: 'impressum' },
      props: {
        card: {
          title: impressumEntry?.data?.title || 'Impressum & Datenschutz',
          subtitle: impressumEntry?.data?.description || DEFAULT_DESCRIPTION,
          badge: 'Rechtliches',
          image: null,
        },
      },
    },
    {
      params: { slug: 'satzung' },
      props: {
        card: {
          title: satzungEntry?.data?.title || 'Satzung',
          subtitle: satzungEntry?.data?.description || DEFAULT_DESCRIPTION,
          badge: 'Verein',
          image: null,
        },
      },
    },
    {
      params: { slug: 'civic-tech-guide' },
      props: {
        card: {
          title: guideEntry?.data?.title || 'Civic-Tech-Leitfaden',
          subtitle: guideEntry?.data?.description || DEFAULT_DESCRIPTION,
          badge: 'Leitfaden',
          image: null,
        },
      },
    },
  ];

  for (const project of projects) {
    const categoryLower = project.data.category?.trim().toLowerCase() || '';
    const projectTags = (project.data.tags || []).filter(
      (t): t is string => Boolean(t) && t.trim().toLowerCase() !== categoryLower
    );
    const isExternal = project.data.scope === 'external';
    const contributors = isExternal
      ? resolveNames(
          [...(project.data.organizationIds || []), ...(project.data.personIds || [])],
          new Map([...orgById, ...personById])
        )
      : [];
    paths.push({
      params: { slug: `projekte/${project.id}` },
      props: {
        card: {
          title: project.data.title,
          subtitle: project.data.teaser || stripMarkdown(project.body || ''),
          badge: formatProjectBadge(project.data.scope, project.data.category),
          ...(isExternal
            ? { footerText: contributors.join(' · '), tags: [] }
            : { tags: projectTags }),
          image: project.data.image,
          imageCrop: 'top',
        },
      },
    });
  }

  for (const event of events) {
    const eventSchedule = buildEventOgSchedule({
      dates: event.data.dates,
      isRegularMeeting: event.data.isRegularMeeting,
      rhythm: event.data.rhythm,
      location: event.data.location,
    });
    paths.push({
      params: { slug: `events/${event.id}` },
      props: {
        card: {
          title: event.data.title,
          subtitle: event.data.teaser || stripMarkdown(event.body || ''),
          badge: event.data.category || undefined,
          eventSchedule,
          tags: [
            ...(event.data.registrationOpen ? ['Anmeldung offen'] : []),
            ...(event.data.tags || []),
          ],
          image: event.data.image,
          imageCrop: 'attention',
        },
      },
    });
  }

  for (const dataset of datasets) {
    const formats = (dataset.data.formats || []).slice(0, 4).map((f) => f.toUpperCase());
    const publishers = resolveNames(dataset.data.publisherIds, orgById);
    paths.push({
      params: { slug: `daten/${dataset.id}` },
      props: {
        card: {
          title: dataset.data.title,
          subtitle: dataset.data.teaser || dataset.data.description,
          badge: 'Datensatz',
          ...(publishers.length > 0
            ? { publisherLabel: 'Herausgeber', publisherLine: publishers.join(' · ') }
            : {}),
          formats,
          tags: dataset.data.tags,
          image: dataset.data.image,
          imageCrop: 'top',
        },
      },
    });
  }

  for (const portal of portale) {
    const providers = resolveNames(portal.data.organizationIds, orgById);
    paths.push({
      params: { slug: `daten/portale/${portal.id}` },
      props: {
        card: {
          title: portal.data.title,
          subtitle: portal.data.description,
          badge: 'Datenportal',
          ...(providers.length > 0
            ? { publisherLabel: 'Anbieter', publisherLine: providers.join(' · ') }
            : {}),
          tags: portal.data.tags,
          image: portal.data.image,
          imageCrop: 'top',
        },
      },
    });
  }

  for (const post of blog) {
    const dateLabel = post.data.date
      ? parseDateSafe(post.data.date).toLocaleDateString('de-DE', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : undefined;
    paths.push({
      params: { slug: `blog/${post.id}` },
      props: {
        card: {
          title: post.data.title,
          subtitle: stripMarkdown(post.body || ''),
          badge: 'Blog',
          highlightMeta: dateLabel,
          highlightMetaKind: 'date',
          tags: post.data.tags,
          image: post.data.image,
          imageCrop: 'attention',
        },
      },
    });
  }

  for (const proto of protocols) {
    const dateLabel = proto.data.date
      ? parseDateSafe(proto.data.date).toLocaleDateString('de-DE', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : undefined;
    paths.push({
      params: { slug: `protokolle/${proto.id}` },
      props: {
        card: {
          title: proto.data.title,
          subtitle: stripMarkdown(proto.body || ''),
          badge: 'Protokoll',
          highlightMeta: dateLabel,
          highlightMetaKind: 'date',
          image: null,
        },
      },
    });
  }

  return paths;
};

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOgCardPng((props as { card: OgCardInput }).card);
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
    },
  });
};
