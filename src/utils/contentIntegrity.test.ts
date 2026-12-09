import { describe, expect, it } from 'vitest';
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
      impressum,
      satzung,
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
      reader.singletons.impressum.read(),
      reader.singletons.satzung.read(),
    ]);

    expect(footer).not.toBeNull();
    expect(home).not.toBeNull();
    expect(about).not.toBeNull();
    expect(impressum).not.toBeNull();
    expect(satzung).not.toBeNull();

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

    for (const principle of about?.principles ?? []) {
      check('about', 'principles.icon', principle.icon, 'icons');
    }

    expect(broken).toEqual([]);
  });
});
