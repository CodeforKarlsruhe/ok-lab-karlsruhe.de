import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';

const reader = createReader(process.cwd(), {
  ...keystaticConfig,
  storage: { kind: 'local' },
});

describe('content integrity', () => {
  it('validates all entries against Keystatic schema and resolves every ID reference', async () => {
    const [
      projects,
      protocols,
      datasets,
      persons,
      organizations,
      events,
      portale,
      eventSeries,
      dataFormats,
      tools,
      icons,
      blog,
      footer,
      home,
      about,
      presse,
      impressum,
      satzung,
      civicTechGuide,
    ] = await Promise.all([
      reader.collections.projects.all(),
      reader.collections.protocols.all(),
      reader.collections.datasets.all(),
      reader.collections.persons.all(),
      reader.collections.organizations.all(),
      reader.collections.events.all(),
      reader.collections.portale.all(),
      reader.collections.eventSeries.all(),
      reader.collections.dataFormats.all(),
      reader.collections.tools.all(),
      reader.collections.icons.all(),
      reader.collections.blog.all(),
      reader.singletons.footer.read(),
      reader.singletons.home.read(),
      reader.singletons.about.read(),
      reader.singletons.presse.read(),
      reader.singletons.impressum.read(),
      reader.singletons.satzung.read(),
      reader.singletons['civic-tech-guide'].read(),
    ]);

    expect(footer).not.toBeNull();
    expect(home).not.toBeNull();
    expect(about).not.toBeNull();
    expect(presse).not.toBeNull();
    expect(impressum).not.toBeNull();
    expect(satzung).not.toBeNull();
    expect(civicTechGuide).not.toBeNull();

    const slugs = {
      projects: new Set(projects.map((e) => e.slug)),
      protocols: new Set(protocols.map((e) => e.slug)),
      datasets: new Set(datasets.map((e) => e.slug)),
      persons: new Set(persons.map((e) => e.slug)),
      organizations: new Set(organizations.map((e) => e.slug)),
      events: new Set(events.map((e) => e.slug)),
      portale: new Set(portale.map((e) => e.slug)),
      eventSeries: new Set(eventSeries.map((e) => e.slug)),
      dataFormats: new Set(dataFormats.map((e) => e.slug)),
      icons: new Set(icons.map((e) => e.slug)),
    };

    const broken: string[] = [];
    const check = (
      from: string,
      field: string,
      ids: string | readonly (string | null)[] | null | undefined,
      target: keyof typeof slugs
    ) => {
      const list = Array.isArray(ids) ? ids : [ids];
      for (const id of list) {
        if (id && !slugs[target].has(id)) {
          broken.push(`${from}.${field} -> ${target}/${id}`);
        }
      }
    };

    for (const { slug, entry } of projects) {
      check(`projects/${slug}`, 'personIds', entry.personIds, 'persons');
      check(`projects/${slug}`, 'organizationIds', entry.organizationIds, 'organizations');
      check(`projects/${slug}`, 'datasetIds', entry.datasetIds, 'datasets');
      check(`projects/${slug}`, 'relatedProjectIds', entry.relatedProjectIds, 'projects');
    }

    for (const { slug, entry } of protocols) {
      check(`protocols/${slug}`, 'eventId', entry.eventId, 'events');
      check(`protocols/${slug}`, 'attendeeIds', entry.attendeeIds, 'persons');
      check(`protocols/${slug}`, 'facilitatorId', entry.facilitatorId, 'persons');
      check(`protocols/${slug}`, 'scribeId', entry.scribeId, 'persons');
      check(`protocols/${slug}`, 'linkedProjectIds', entry.linkedProjectIds, 'projects');
    }

    for (const { slug, entry } of datasets) {
      check(`datasets/${slug}`, 'publisherIds', entry.publisherIds, 'organizations');
      check(`datasets/${slug}`, 'portalId', entry.portalId, 'portale');
      check(`datasets/${slug}`, 'formats', entry.formats, 'dataFormats');
      check(`datasets/${slug}`, 'personIds', entry.personIds, 'persons');
    }

    for (const { slug, entry } of events) {
      check(`events/${slug}`, 'series', entry.series, 'eventSeries');
      check(`events/${slug}`, 'personIds', entry.personIds, 'persons');
      check(`events/${slug}`, 'organizationIds', entry.organizationIds, 'organizations');
      check(`events/${slug}`, 'projectIds', entry.projectIds, 'projects');
      check(`events/${slug}`, 'datasetIds', entry.datasetIds, 'datasets');
    }

    for (const { slug, entry } of blog) {
      check(`blog/${slug}`, 'authorId', entry.authorId, 'persons');
      check(`blog/${slug}`, 'projectIds', entry.projectIds, 'projects');
      check(`blog/${slug}`, 'eventIds', entry.eventIds, 'events');
      check(`blog/${slug}`, 'datasetIds', entry.datasetIds, 'datasets');
    }

    for (const { slug, entry } of portale) {
      check(`portale/${slug}`, 'organizationIds', entry.organizationIds, 'organizations');
      check(`portale/${slug}`, 'relatedProjectIds', entry.relatedProjectIds, 'projects');
    }

    for (const { slug, entry } of tools) {
      check(`tools/${slug}`, 'icon', entry.icon, 'icons');
    }

    for (const link of footer?.brand.links ?? []) {
      check('footer', 'brand.links.icon', link.icon, 'icons');
    }

    check('home', 'meetupBanner.highlightEvent', home?.meetupBanner.highlightEvent, 'events');
    check('home', 'featuredProjects', home?.featuredProjects, 'projects');
    for (const theme of home?.focusThemes ?? []) {
      check('home', 'focusThemes.icon', theme.icon, 'icons');
      check('home', 'focusThemes.projects', theme.projects, 'projects');
    }
    for (const topic of home?.trendingTopics ?? []) {
      check('home', 'trendingTopics.icon', topic.icon, 'icons');
      if (!/^(\/|https:\/\/)/.test(topic.href)) {
        broken.push(`home.trendingTopics.href "${topic.href}" must start with "/" or "https://"`);
      }
    }

    for (const principle of about?.principles ?? []) {
      check('about', 'principles.icon', principle.icon, 'icons');
    }

    expect(broken).toEqual([]);
  });

  it('stores all Keystatic images on disk and under each collection entry slug directory', async () => {
    const [projects, datasets, persons, events, blog, portale, home, about, presse] =
      await Promise.all([
        reader.collections.projects.all(),
        reader.collections.datasets.all(),
        reader.collections.persons.all(),
        reader.collections.events.all(),
        reader.collections.blog.all(),
        reader.collections.portale.all(),
        reader.singletons.home.read(),
        reader.singletons.about.read(),
        reader.singletons.presse.read(),
      ]);

    const invalid: string[] = [];
    const checkImage = (from: string, value: string | null | undefined, expectedPrefix: string) => {
      if (!value) return;
      if (!value.startsWith(expectedPrefix)) {
        invalid.push(`${from}: "${value}" must start with "${expectedPrefix}"`);
      }
      const diskPath = path.join(process.cwd(), 'public', value.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        invalid.push(`${from}: missing file at ${diskPath}`);
      }
    };

    for (const { slug, entry } of projects) {
      checkImage(`projects/${slug}.image`, entry.image, `/assets/images/projects/${slug}/`);
    }
    for (const { slug, entry } of datasets) {
      checkImage(`datasets/${slug}.image`, entry.image, `/assets/images/datasets/${slug}/`);
    }
    for (const { slug, entry } of persons) {
      checkImage(`persons/${slug}.image`, entry.image, `/assets/images/persons/${slug}/`);
    }
    for (const { slug, entry } of events) {
      checkImage(`events/${slug}.image`, entry.image, `/assets/images/events/${slug}/`);
      entry.galleryImages.forEach((item, index) => {
        checkImage(
          `events/${slug}.galleryImages[${index}].image`,
          item.image,
          `/assets/images/events/${slug}/`
        );
      });
    }
    for (const { slug, entry } of blog) {
      checkImage(`blog/${slug}.image`, entry.image, `/assets/images/blog/${slug}/`);
    }
    for (const { slug, entry } of portale) {
      checkImage(`portale/${slug}.image`, entry.image, `/assets/images/portale/${slug}/`);
    }
    checkImage('home.hero.image', home?.hero.image, '/assets/images/home/');
    checkImage('about.hero.image', about?.hero.image, '/assets/images/about/');
    for (const logo of presse?.logos.items ?? []) {
      checkImage(`presse.logos.${logo.downloadName}`, logo.src, '/assets/images/');
      for (const dl of logo.downloads) {
        checkImage(`presse.logos.${dl.filename}`, dl.url, '/assets/images/');
      }
    }
    for (const photo of presse?.photos.items ?? []) {
      checkImage(`presse.photos.${photo.downloadName}`, photo.src, '/assets/images/');
    }
    for (const font of presse?.typography.fonts ?? []) {
      for (const dl of font.downloads) {
        checkImage(`presse.typography.${dl.filename}`, dl.url, '/fonts/');
      }
    }

    expect(invalid).toEqual([]);
  });

  it('has valid local src paths for all Keystatic video tags in content markdown', () => {
    const contentRoot = path.join(process.cwd(), 'src/content');
    const invalid: string[] = [];

    for (const collection of ['blog', 'events', 'projects', 'protocols']) {
      const dir = path.join(contentRoot, collection);
      if (!fs.existsSync(dir)) continue;

      for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith('.md')) continue;
        const slug = file.slice(0, -3);
        const expectedPrefix = `/assets/videos/${collection}/${slug}/`;
        const text = fs.readFileSync(path.join(dir, file), 'utf8');

        for (const match of text.matchAll(/\{%\s*video([\s\S]*?)%\}/g)) {
          const srcMatch = match[1].match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/);
          const src = srcMatch?.[1] ?? srcMatch?.[2] ?? '';
          if (!src) {
            invalid.push(`${collection}/${slug}: video tag missing src`);
            continue;
          }
          if (!src.startsWith(expectedPrefix)) {
            invalid.push(`${collection}/${slug}: "${src}" must start with "${expectedPrefix}"`);
          }
          const diskPath = path.join(process.cwd(), 'public', src.replace(/^\/+/, ''));
          if (!fs.existsSync(diskPath)) {
            invalid.push(`${collection}/${slug}: missing video file at ${diskPath}`);
          }
        }
      }
    }

    expect(invalid).toEqual([]);
  });

  it('has no case-duplicate tags across projects, events, blog, datasets, and portale', async () => {
    const [projects, events, blog, datasets, portale] = await Promise.all([
      reader.collections.projects.all(),
      reader.collections.events.all(),
      reader.collections.blog.all(),
      reader.collections.datasets.all(),
      reader.collections.portale.all(),
    ]);

    const seen = new Map<string, Map<string, string[]>>();
    for (const [col, entries] of [
      ['projects', projects],
      ['events', events],
      ['blog', blog],
      ['datasets', datasets],
      ['portale', portale],
    ] as const) {
      for (const { slug, entry } of entries) {
        for (const tag of entry.tags ?? []) {
          const key = tag.trim().toLowerCase();
          if (!key) continue;
          if (!seen.has(key)) seen.set(key, new Map());
          const variants = seen.get(key)!;
          variants.set(tag, [...(variants.get(tag) ?? []), `${col}/${slug}`]);
        }
      }
    }

    const duplicates = [...seen.entries()]
      .filter(([, variants]) => variants.size > 1)
      .map(([key, variants]) => ({
        key,
        variants: Object.fromEntries(variants.entries()),
      }));

    expect(duplicates).toEqual([]);
  });

  it('keeps tags clean of stop-tags, deprecated synonyms, category duplicates, and per-entry duplicates', async () => {
    const [projects, events, blog, datasets, portale] = await Promise.all([
      reader.collections.projects.all(),
      reader.collections.events.all(),
      reader.collections.blog.all(),
      reader.collections.datasets.all(),
      reader.collections.portale.all(),
    ]);

    const stopTags = new Set([
      'karlsruhe',
      'daten',
      'projekte',
      'gastauftritt',
      'open data',
      'civic tech',
    ]);
    const deprecatedSynonyms = new Map([
      ['map', 'Karte'],
      ['workshops', 'Workshop'],
      ['nahverkehr', 'ÖPNV'],
      ['beteiligung', 'Bürgerbeteiligung'],
      ['data literacy', 'Datenkompetenz'],
    ]);

    const violations: string[] = [];
    for (const [col, entries] of [
      ['projects', projects],
      ['events', events],
      ['blog', blog],
      ['datasets', datasets],
      ['portale', portale],
    ] as const) {
      for (const { slug, entry } of entries) {
        const category =
          'category' in entry && typeof entry.category === 'string'
            ? entry.category.trim().toLowerCase()
            : '';
        const seenInEntry = new Set<string>();
        for (const rawTag of entry.tags || []) {
          const low = rawTag.trim().toLowerCase();
          if (stopTags.has(low)) {
            violations.push(`${col}/${slug}: stop-tag "${rawTag}"`);
          }
          const preferred = deprecatedSynonyms.get(low);
          if (preferred) {
            violations.push(`${col}/${slug}: synonym "${rawTag}" (use "${preferred}")`);
          }
          if (category && low === category) {
            violations.push(`${col}/${slug}: tag "${rawTag}" duplicates category`);
          }
          if (seenInEntry.has(low)) {
            violations.push(`${col}/${slug}: duplicate tag "${rawTag}"`);
          }
          seenInEntry.add(low);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('keeps event facts free of keys redundant with structured event fields', async () => {
    const events = await reader.collections.events.all();
    const forbiddenKeys = new Set([
      'veranstalter',
      'organisation',
      'ort',
      'datum',
      'uhrzeit',
      'dauer',
      'anmeldung',
      'tickets',
      'thema',
      'session',
      'slot',
    ]);

    const violations: string[] = [];
    for (const { slug, entry } of events) {
      for (const fact of entry.facts ?? []) {
        const key = fact.key.trim().toLowerCase();
        if (forbiddenKeys.has(key)) {
          violations.push(`events/${slug}: redundant fact key "${fact.key}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('defines non-empty imageAlt for every project, event, blog, dataset, and portal entry with an image', async () => {
    const [projects, events, blog, datasets, portale] = await Promise.all([
      reader.collections.projects.all(),
      reader.collections.events.all(),
      reader.collections.blog.all(),
      reader.collections.datasets.all(),
      reader.collections.portale.all(),
    ]);

    const missing: string[] = [];
    for (const [col, entries] of [
      ['projects', projects],
      ['events', events],
      ['blog', blog],
      ['datasets', datasets],
      ['portale', portale],
    ] as const) {
      for (const { slug, entry } of entries) {
        const img = typeof entry.image === 'string' ? entry.image.trim() : '';
        const alt = typeof entry.imageAlt === 'string' ? entry.imageAlt.trim() : '';
        if (img && !alt) {
          missing.push(`${col}/${slug}`);
        }
      }
    }

    expect(missing).toEqual([]);
  });

  it('has no empty inline markdown image alt texts in blog or pages', () => {
    const empty: string[] = [];
    for (const dir of ['src/content/blog', 'src/content/pages']) {
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith('.md')) continue;
        const raw = fs.readFileSync(path.join(dir, file), 'utf8');
        if (/!\[\s*\]\([^)]+\)/.test(raw)) empty.push(`${dir}/${file}`);
      }
    }
    expect(empty).toEqual([]);
  });
  it('evaluates keystatic.config.ts without global process (browser hydration)', async () => {
    vi.stubGlobal('process', undefined);
    try {
      const mod = await import(/* @vite-ignore */ `../../keystatic.config.ts?t=${Date.now()}`);
      expect(mod.default).toBeDefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
