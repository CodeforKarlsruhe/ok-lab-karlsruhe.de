import { getCollection, getEntry } from 'astro:content';
import {
  buildStoriesData,
  type StoriesIndexPayload,
  type StoryCircleSummary,
  type StoryHighlightsConfig,
} from './stories';

export async function getHomeStoriesData(): Promise<{
  summaries: StoryCircleSummary[];
  payload: StoriesIndexPayload;
}> {
  const [projects, events, blog, portale, datasets, homeEntry] = await Promise.all([
    getCollection('projects'),
    getCollection('events'),
    getCollection('blog'),
    getCollection('portale'),
    getCollection('datasets'),
    getEntry('pages', 'home'),
  ]);

  const rawConfig = homeEntry?.data?.storyHighlights as StoryHighlightsConfig | undefined;

  return buildStoriesData(
    {
      projects,
      events,
      blog,
      portale,
      datasets,
    },
    rawConfig
  );
}
