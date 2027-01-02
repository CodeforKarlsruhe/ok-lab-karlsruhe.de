import { getHomeStoriesData } from '../utils/storyData';

export const prerender = true;

export async function GET() {
  const { payload } = await getHomeStoriesData();

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json',
    },
  });
}
