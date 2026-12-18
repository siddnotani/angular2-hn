import { expect, test, type Page } from '@playwright/test';

function buildStories(feedType: string, pageNum: number, count = 30) {
  return Array.from({ length: count }, (_, i) => {
    const num = (pageNum - 1) * 30 + i + 1;
    const isJob = feedType === 'jobs';
    return {
      id: 10000 + num,
      title: `${feedType.toUpperCase()} Story #${num}`,
      points: isJob ? null : 50 + i,
      user: isJob ? null : `author${num}`,
      time: 1700000000,
      time_ago: `${i + 1} hours ago`,
      type: isJob ? 'job' : 'link',
      url: feedType === 'ask' ? `item?id=${10000 + num}` : `https://example.com/${feedType}/${num}`,
      domain: feedType === 'ask' ? undefined : 'example.com',
      comments: [],
      comments_count: isJob ? 0 : i + 2,
    };
  });
}

async function mockHnApi(page: Page) {
  await page.route('https://node-hnapi.herokuapp.com/**', async (route) => {
    const url = new URL(route.request().url());
    const pathname = url.pathname;

    const feedMatch = pathname.match(/^\/(news|newest|show|ask|jobs)$/);
    if (feedMatch) {
      const feedType = feedMatch[1];
      const pageNum = Number(url.searchParams.get('page') || '1');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(buildStories(feedType, pageNum, 30)),
      });
      return;
    }

    const itemMatch = pathname.match(/^\/item\/(\d+)$/);
    if (itemMatch) {
      const id = Number(itemMatch[1]);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id,
          title: `Detailed Story #${id}`,
          points: 120,
          user: 'dang',
          time: 1700000000,
          time_ago: '3 hours ago',
          type: 'link',
          url: `https://example.com/story/${id}`,
          domain: 'example.com',
          content: '<p>Story summary text</p>',
          comments_count: 2,
          comments: [
            {
              id: 9001,
              level: 0,
              user: 'alice',
              time: 1700000100,
              time_ago: '2 hours ago',
              content: '<p>First insightful comment</p>',
              comments: [
                {
                  id: 9002,
                  level: 1,
                  user: 'bob',
                  time: 1700000200,
                  time_ago: '1 hour ago',
                  content: '<p>Nested reply from bob</p>',
                  comments: [],
                },
              ],
            },
          ],
        }),
      });
      return;
    }

    const userMatch = pathname.match(/^\/user\/([^/]+)$/);
    if (userMatch) {
      await route.fulfill({ status: 404, body: 'Not Found' });
      return;
    }

    await route.continue();
  });

  await page.route('https://hacker-news.firebaseio.com/v0/user/*.json', async (route) => {
    const match = route.request().url().match(/\/user\/([^/.]+)\.json$/);
    const id = match ? decodeURIComponent(match[1]) : 'dang';
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id,
        created: 1160418092,
        karma: 42000,
        about: '<p>Hacker News contributor</p>',
      }),
    });
  });
}

test.describe('React HN PWA', () => {
  test.use({ serviceWorkers: 'block' });

  test.beforeEach(async ({ page }) => {
    await mockHnApi(page);
  });

  test('redirects / to /news/1 and renders stories', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/news\/1$/);
    await expect(page.locator('ol li.post')).toHaveCount(30);
    await expect(page.getByText('NEWS Story #1', { exact: true })).toBeVisible();
  });

  test('loads all five feed types', async ({ page }) => {
    const feeds = [
      { route: '/news/1', expected: 'NEWS Story #1' },
      { route: '/newest/1', expected: 'NEWEST Story #1' },
      { route: '/show/1', expected: 'SHOW Story #1' },
      { route: '/ask/1', expected: 'ASK Story #1' },
      { route: '/jobs/1', expected: 'JOBS Story #1' },
    ];

    for (const feed of feeds) {
      await page.goto(feed.route);
      await expect(page.getByText(feed.expected, { exact: true })).toBeVisible();
      await expect(page.locator('ol li.post')).toHaveCount(30);
    }

    await expect(page.locator('.job-header')).toContainText('Y Combinator');
  });

  test('paginates forward and backward via :page param', async ({ page }) => {
    await page.goto('/news/1');
    await expect(page.getByText('NEWS Story #1', { exact: true })).toBeVisible();

    await page.getByRole('link', { name: /More/ }).click();
    await expect(page).toHaveURL(/\/news\/2$/);
    await expect(page.locator('ol')).toHaveAttribute('start', '31');
    await expect(page.getByText('NEWS Story #31', { exact: true })).toBeVisible();

    await page.getByRole('link', { name: /Prev/ }).click();
    await expect(page).toHaveURL(/\/news\/1$/);
    await expect(page.getByText('NEWS Story #1', { exact: true })).toBeVisible();
  });

  test('navigates to item details and displays nested comments', async ({ page }) => {
    await page.goto('/news/1');
    await page.locator('.subtext-laptop a[href^="/item/"]').first().click();

    await expect(page).toHaveURL(/\/item\/10001$/);
    await expect(page.locator('.laptop .title')).toHaveText('Detailed Story #10001');
    await expect(page.getByText('First insightful comment')).toBeVisible();
    await expect(page.getByText('Nested reply from bob')).toBeVisible();

    await page.locator('.hn-comment .collapse').first().click();
    await expect(page.getByText('First insightful comment')).toBeHidden();
  });

  test('navigates to user profile via Firebase fallback', async ({ page }) => {
    await page.goto('/news/1');
    await page.locator('.subtext-laptop a[href^="/user/"]').first().click();

    await expect(page).toHaveURL(/\/user\/author1$/);
    await expect(page.locator('.main-details .name')).toHaveText('author1');
    await expect(page.locator('.main-details .right')).toContainText('42000');
    await expect(page.getByText('Hacker News contributor')).toBeVisible();
  });

  test('persists theme changes in settings modal', async ({ page }) => {
    await page.goto('/news/1');
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('radio', { name: 'Night' }).click();
    await page.getByRole('button', { name: 'Close settings' }).click();

    await expect(page.locator('#root > div')).toHaveClass('night');

    await page.reload();
    await expect(page.locator('#root > div')).toHaveClass('night');
  });

  test('serves PWA manifest and service worker assets', async ({ request }) => {
    const manifestRes = await request.get('/manifest.json');
    expect(manifestRes.ok()).toBeTruthy();
    const manifest = await manifestRes.json();
    expect(manifest.name).toBeTruthy();
    expect(Array.isArray(manifest.icons)).toBeTruthy();
    expect(manifest.icons.length).toBeGreaterThan(0);

    const swRes = await request.get('/sw.js');
    expect(swRes.ok()).toBeTruthy();
  });
});
