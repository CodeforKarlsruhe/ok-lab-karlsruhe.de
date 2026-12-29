import type { CollectionEntry } from 'astro:content';

export function getProjectStatusLabel(status?: string, scope?: string): string {
  switch (status) {
    case 'completed':
      return 'Abgeschlossen';
    case 'idea':
      return 'Ideenschmiede';
    case 'archived':
      return 'Archiviert';
    case 'active':
    default:
      return scope === 'external' ? 'Empfehlung' : 'Aktiv';
  }
}

export type RelatedProjectsType = 'explicit' | 'tags' | 'category' | 'fallback';

export interface RelatedProjectsResult {
  projects: CollectionEntry<'projects'>[];
  title: string;
  type: RelatedProjectsType;
}

function normalizeTags(tags?: readonly string[]): Set<string> {
  const normalized = new Set<string>();
  for (const tag of tags || []) {
    const clean = tag.trim().toLowerCase();
    if (clean) normalized.add(clean);
  }
  return normalized;
}

function extractRefId(pRef: unknown): string | undefined {
  if (typeof pRef === 'string') return pRef;
  if (pRef && typeof pRef === 'object') {
    const refObj = pRef as { id?: string; slug?: string };
    return refObj.id || refObj.slug;
  }
  return undefined;
}

function matchesScope(
  candidate: CollectionEntry<'projects'>,
  currentId: string,
  isIdea: boolean
): boolean {
  return (
    candidate.id !== currentId &&
    (isIdea ? candidate.data.scope === 'idea' : candidate.data.scope !== 'idea')
  );
}

/**
 * Resolves related projects (or ideas) for a given project entry.
 *
 * Priority order:
 * 1. Explicitly linked projects via `relatedProjectIds` (bidirectional: outgoing links first,
 *    then incoming backlinks from other projects referencing `currentProject.id`; not capped by `limit`).
 * 2. Projects with overlapping tags (case-insensitive, matching scope: idea vs non-idea,
 *    ranked by overlap count descending then `id` ascending, capped by `limit`).
 * 3. Projects within the same category (matching scope: idea vs non-idea, capped by `limit`).
 * 4. Global fallback to other projects (matching scope: idea vs non-idea, capped by `limit`).
 */
export function getRelatedProjects(
  currentProject: CollectionEntry<'projects'>,
  allProjects: CollectionEntry<'projects'>[],
  limit = 3
): RelatedProjectsResult {
  const isIdea = currentProject.data.scope === 'idea';
  const explicitRelatedIds = currentProject.data.relatedProjectIds || [];

  // 1. Explicit related projects (outgoing + incoming backlinks, deduplicated)
  const seen = new Set<string>([currentProject.id]);
  const explicitProjects: CollectionEntry<'projects'>[] = [];

  for (const pRef of explicitRelatedIds) {
    const id = extractRefId(pRef);
    if (!id || seen.has(id)) continue;
    const match = allProjects.find((p) => p.id === id);
    if (match) {
      seen.add(match.id);
      explicitProjects.push(match);
    }
  }

  for (const candidate of allProjects) {
    if (seen.has(candidate.id)) continue;
    const linksToCurrent = (candidate.data.relatedProjectIds || []).some(
      (pRef) => extractRefId(pRef) === currentProject.id
    );
    if (linksToCurrent) {
      seen.add(candidate.id);
      explicitProjects.push(candidate);
    }
  }

  if (explicitProjects.length > 0) {
    return {
      projects: explicitProjects,
      title: 'Verknüpfte Projekte',
      type: 'explicit',
    };
  }

  // 2. Tag-overlap resolution (case-insensitive, deterministic tie-break by id)
  const currentTags = normalizeTags(currentProject.data.tags);
  if (currentTags.size > 0) {
    const tagMatches = allProjects
      .filter((p) => matchesScope(p, currentProject.id, isIdea))
      .map((p) => {
        const candidateTags = normalizeTags(p.data.tags);
        let overlap = 0;
        for (const tag of candidateTags) {
          if (currentTags.has(tag)) overlap++;
        }
        return { project: p, overlap };
      })
      .filter((item) => item.overlap > 0)
      .sort((a, b) => b.overlap - a.overlap || a.project.id.localeCompare(b.project.id))
      .slice(0, limit)
      .map((item) => item.project);

    if (tagMatches.length > 0) {
      return {
        projects: tagMatches,
        title: isIdea ? 'Ähnliche Ideen' : 'Ähnliche Projekte',
        type: 'tags',
      };
    }
  }

  // 3. Same category resolution
  const categoryProjects = allProjects
    .filter(
      (p) =>
        matchesScope(p, currentProject.id, isIdea) &&
        p.data.category === currentProject.data.category
    )
    .slice(0, limit);

  if (categoryProjects.length > 0) {
    const categoryName = currentProject.data.category;
    const title = isIdea ? `Weitere ${categoryName} Ideen` : `Weitere ${categoryName} Projekte`;

    return {
      projects: categoryProjects,
      title,
      type: 'category',
    };
  }

  // 4. Global fallback
  const fallbackProjects = allProjects
    .filter((p) => matchesScope(p, currentProject.id, isIdea))
    .slice(0, limit);

  const title = isIdea ? 'Weitere Ideen' : 'Weitere Projekte';

  return {
    projects: fallbackProjects,
    title,
    type: 'fallback',
  };
}

const DEFAULT_LIGHTHOUSE_IDS = ['ris-ki', 'platachat', 'klimadashboard'];

/** Selects up to 3 curated lighthouse projects, filling remaining slots with recent featured projects. */
export function getLighthouseProjects(
  allProjects: CollectionEntry<'projects'>[],
  configuredIds?: string[]
): CollectionEntry<'projects'>[] {
  const targetIds =
    configuredIds && configuredIds.length > 0 ? configuredIds : DEFAULT_LIGHTHOUSE_IDS;
  const selected = targetIds
    .map((id) => allProjects.find((p) => p.id === id))
    .filter((p): p is CollectionEntry<'projects'> => Boolean(p));

  if (selected.length < 3) {
    const used = new Set(selected.map((p) => p.id));
    const sortedFallbacks = allProjects
      .filter((p) => !used.has(p.id) && p.data.featured)
      .sort((a, b) => {
        const da = a.data.date ? new Date(a.data.date).getTime() : 0;
        const db = b.data.date ? new Date(b.data.date).getTime() : 0;
        return db - da;
      });
    for (const fp of sortedFallbacks) {
      if (selected.length >= 3) break;
      selected.push(fp);
    }
  }
  return selected;
}
