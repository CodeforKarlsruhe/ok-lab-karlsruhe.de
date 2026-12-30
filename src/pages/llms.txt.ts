import type { APIRoute } from 'astro';
import { getCollection, getEntry } from 'astro:content';
import { buildLlmsTxt } from '../utils/llmsTxt';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const [home, projects, events, datasets, portals, blog] = await Promise.all([
    getEntry('pages', 'home'),
    getCollection('projects'),
    getCollection('events'),
    getCollection('datasets'),
    getCollection('portale'),
    getCollection('blog'),
  ]);

  const text = buildLlmsTxt({ home, projects, events, datasets, portals, blog }, site?.toString());

  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
