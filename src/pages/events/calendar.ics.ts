import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildEventsIcsFeed } from '../../utils/events';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const events = await getCollection('events');
  const ics = buildEventsIcsFeed(events, site?.toString());

  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
    },
  });
};
