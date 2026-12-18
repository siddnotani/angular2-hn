import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchFeed, fetchItemContent, fetchUser, HN_API_BASE_URL, HN_FIREBASE_BASE_URL } from './hackernews';

describe('hackernews API', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetchFeed requests the expected endpoint', async () => {
    const mockStories = [{ id: 1, title: 'Test Story' }];
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockStories), { status: 200 })
    );

    const result = await fetchFeed('news', 2);
    expect(fetchSpy).toHaveBeenCalledWith(`${HN_API_BASE_URL}/news?page=2`, { signal: undefined });
    expect(result).toEqual(mockStories);
  });

  it('fetchItemContent resolves poll options and totals votes', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 100,
            title: 'Best framework?',
            type: 'poll',
            poll: [{}, {}],
            comments: [],
            comments_count: 0,
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ content: 'React', points: 70 }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ content: 'Vue', points: 30 }), { status: 200 }));

    const result = await fetchItemContent(100);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(result.poll_votes_count).toBe(100);
    expect(result.poll).toEqual([
      { content: 'React', points: 70 },
      { content: 'Vue', points: 30 },
    ]);
  });

  it('fetchUser falls back to Firebase HN API when node-hnapi returns 404', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('Not found', { status: 404 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 'pg',
            created: 1160418092,
            karma: 157000,
            about: 'Essays',
          }),
          { status: 200 }
        )
      );

    const user = await fetchUser('pg');
    expect(fetchSpy).toHaveBeenNthCalledWith(1, `${HN_API_BASE_URL}/user/pg`, { signal: undefined });
    expect(fetchSpy).toHaveBeenNthCalledWith(2, `${HN_FIREBASE_BASE_URL}/user/pg.json`, { signal: undefined });
    expect(user.id).toBe('pg');
    expect(user.karma).toBe(157000);
    expect(user.about).toBe('Essays');
    expect(user.created).toContain('2006');
  });
});
