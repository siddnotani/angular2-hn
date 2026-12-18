import type { FeedCategory, PollResult, Story, User } from '../models/types';

export const HN_API_BASE_URL = 'https://node-hnapi.herokuapp.com';
export const HN_FIREBASE_BASE_URL = 'https://hacker-news.firebaseio.com/v0';

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}): ${url}`);
  }
  return (await response.json()) as T;
}

export async function fetchFeed(
  feedType: FeedCategory | string,
  page: number,
  signal?: AbortSignal
): Promise<Story[]> {
  return fetchJson<Story[]>(`${HN_API_BASE_URL}/${feedType}?page=${page}`, signal);
}

export async function fetchPollContent(id: number, signal?: AbortSignal): Promise<PollResult> {
  return fetchJson<PollResult>(`${HN_API_BASE_URL}/item/${id}`, signal);
}

export async function fetchItemContent(id: number, signal?: AbortSignal): Promise<Story> {
  const story = await fetchJson<Story>(`${HN_API_BASE_URL}/item/${id}`, signal);
  if (story.type === 'poll' && Array.isArray(story.poll) && story.poll.length > 0) {
    const pollResults = await Promise.all(
      story.poll.map((_, idx) => fetchPollContent(story.id + idx + 1, signal))
    );
    const totalVotes = pollResults.reduce((sum, result) => sum + (result.points ?? 0), 0);
    return {
      ...story,
      poll: pollResults,
      poll_votes_count: totalVotes,
    };
  }
  return story;
}

interface FirebaseUserResponse {
  id: string;
  created: number;
  karma: number;
  about?: string;
}

function formatCreatedDate(unixSeconds: number): string {
  const date = new Date(unixSeconds * 1000);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export async function fetchUser(id: string, signal?: AbortSignal): Promise<User> {
  try {
    return await fetchJson<User>(`${HN_API_BASE_URL}/user/${encodeURIComponent(id)}`, signal);
  } catch (err) {
    if (signal?.aborted) {
      throw err;
    }
    const fbUser = await fetchJson<FirebaseUserResponse | null>(
      `${HN_FIREBASE_BASE_URL}/user/${encodeURIComponent(id)}.json`,
      signal
    );
    if (!fbUser) {
      throw new Error(`User not found: ${id}`);
    }
    return {
      id: fbUser.id,
      created_time: fbUser.created,
      created: formatCreatedDate(fbUser.created),
      karma: fbUser.karma,
      about: fbUser.about,
    };
  }
}
