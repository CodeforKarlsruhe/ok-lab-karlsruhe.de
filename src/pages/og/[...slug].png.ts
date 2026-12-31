import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, getEntry } from 'astro:content';
import { formatEventOgMeta, renderOgCardPng, type OgCardInput } from '../../utils/ogCard';
import { stripMarkdown } from '../../utils/qrcode';
import { parseDateSafe } from '../../utils/events';

export const prerender = true;

function formatProjectBadge(scope: string, status: string): string {
  if (scope === 'idea') return 'Ideenschmiede';
  if (scope === 'external') {
    if (status === 'completed') return 'Empfehlung · Abgeschlossen';
    if (status === 'archived') return 'Empfehlung · Archiviert';
    return 'Empfehlung';
  }
  const statusMap: Record<string, string> = {
    active: 'Aktiv',
    completed: 'Abgeschlossen',
    idea: 'Idee',
    archived: 'Archiviert',
  };
  return statusMap[status] ? `Projekt · ${statusMap[status]}` : 'Projekt';
}

export const getStaticPaths: GetStaticPaths = async () => {
  const [projects, events, datasets, portale, blog, homeEntry, aboutEntry] = await Promise.all([
    getCollection('projects'),
    getCollection('events'),
    getCollection('datasets'),
    getCollection('portale'),
    getCollection('blog'),
    getEntry('pages', 'home'),
    getEntry('pages', 'about'),
  ]);

  const homeData = homeEntry?.data;
  const aboutData = aboutEntry?.data;

  const paths: Array<{ params: { slug: string }; props: { card: OgCardInput } }> = [
    {
      params: { slug: 'home' },
      props: {
        card: {
          title: 'Offene Daten für ein besseres Karlsruhe',
          subtitle:
            homeData?.hero?.lead ||
            'Ehrenamtliche Civic-Tech-Community für offene Daten und Open Source in Karlsruhe.',
          badge: 'Code for Germany',
          image: homeData?.hero?.image || '/assets/images/home/hero/image.webp',
        },
      },
    },
    {
      params: { slug: 'projekte' },
      props: {
        card: {
          title: 'Unsere Projekte',
          subtitle:
            'Eigene Open-Source-Projekte, regionales Civic-Tech-Verzeichnis und offene Ideen.',
          badge: 'Übersicht',
          metaPill: `${projects.length} Einträge`,
          image: homeData?.hero?.image || '/assets/images/home/hero/image.webp',
        },
      },
    },
    {
      params: { slug: 'events' },
      props: {
        card: {
          title: 'Termine & Veranstaltungen',
          subtitle: 'Treffen, Workshops, Hackdays und Vorträge rund um Open Data in Karlsruhe.',
          badge: 'Übersicht',
          metaPill: `${events.length} Termine`,
          image: homeData?.hero?.image || '/assets/images/home/hero/image.webp',
        },
      },
    },
    {
      params: { slug: 'daten' },
      props: {
        card: {
          title: 'Offene Daten & Portale',
          subtitle: 'Kuratierte Datensätze, Portale und Schnittstellen für Karlsruhe und BW.',
          badge: 'Übersicht',
          metaPill: `${datasets.length} Datensätze · ${portale.length} Portale`,
          image: homeData?.hero?.image || '/assets/images/home/hero/image.webp',
        },
      },
    },
    {
      params: { slug: 'blog' },
      props: {
        card: {
          title: 'Blog & Impulse',
          subtitle: 'Berichte von Veranstaltungen, Links und Neuigkeiten aus dem OK Lab Karlsruhe.',
          badge: 'Übersicht',
          metaPill: `${blog.length} Beiträge`,
          image: homeData?.hero?.image || '/assets/images/home/hero/image.webp',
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
          image: aboutData?.hero?.image || '/assets/images/home/hero/image.webp',
        },
      },
    },
  ];

  for (const project of projects) {
    paths.push({
      params: { slug: `projekte/${project.id}` },
      props: {
        card: {
          title: project.data.title,
          subtitle: project.data.teaser || stripMarkdown(project.body || ''),
          badge: formatProjectBadge(project.data.scope, project.data.status),
          metaPill: project.data.category,
          tags: project.data.tags,
          image: project.data.image,
        },
      },
    });
  }

  for (const event of events) {
    const eventMeta = formatEventOgMeta({
      dates: event.data.dates,
      startTime: event.data.startTime,
      endTime: event.data.endTime,
      location: event.data.location,
    });
    paths.push({
      params: { slug: `events/${event.id}` },
      props: {
        card: {
          title: event.data.title,
          subtitle: event.data.teaser || stripMarkdown(event.body || ''),
          badge: event.data.category ? `Termin · ${event.data.category}` : 'Termin',
          metaPill: eventMeta || undefined,
          tags: event.data.tags,
          image: event.data.image,
        },
      },
    });
  }

  for (const dataset of datasets) {
    const formats = (dataset.data.formats || []).slice(0, 3).map((f) => f.toUpperCase());
    paths.push({
      params: { slug: `daten/${dataset.id}` },
      props: {
        card: {
          title: dataset.data.title,
          subtitle: dataset.data.teaser || dataset.data.description,
          badge: 'Datensatz',
          metaPill: formats.length > 0 ? formats.join(' · ') : undefined,
          tags: [...formats, ...(dataset.data.tags || [])].slice(0, 5),
          image: dataset.data.image,
        },
      },
    });
  }

  for (const portal of portale) {
    paths.push({
      params: { slug: `daten/portale/${portal.id}` },
      props: {
        card: {
          title: portal.data.title,
          subtitle: portal.data.description,
          badge: 'Datenportal',
          tags: portal.data.tags,
          image: portal.data.image,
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
          metaPill: dateLabel,
          tags: post.data.tags,
          image: post.data.image,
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
