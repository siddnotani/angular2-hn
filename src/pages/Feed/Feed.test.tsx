import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SettingsProvider } from '../../context/SettingsContext';
import type { Story } from '../../models/types';
import { Feed } from './Feed';

function makeStories(count: number): Story[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: idx + 1,
    title: `Story ${idx + 1}`,
    points: 10 + idx,
    user: `user${idx + 1}`,
    time: 1700000000,
    time_ago: '1 hour ago',
    type: 'link',
    url: `https://example.com/${idx + 1}`,
    domain: 'example.com',
    comments: [],
    comments_count: idx,
  }));
}

describe('Feed', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders stories and pagination controls', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(makeStories(30)), { status: 200 })
    );

    render(
      <SettingsProvider>
        <MemoryRouter initialEntries={['/news/2']}>
          <Routes>
            <Route path="/news/:page" element={<Feed feedType="news" />} />
          </Routes>
        </MemoryRouter>
      </SettingsProvider>
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Story 1')).toBeInTheDocument();
    });

    expect(screen.getByRole('link', { name: /Prev/ })).toHaveAttribute('href', '/news/1');
    expect(screen.getByRole('link', { name: /More/ })).toHaveAttribute('href', '/news/3');
  });

  it('renders error message when fetch fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));

    render(
      <SettingsProvider>
        <MemoryRouter initialEntries={['/ask/1']}>
          <Routes>
            <Route path="/ask/:page" element={<Feed feedType="ask" />} />
          </Routes>
        </MemoryRouter>
      </SettingsProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Could not load ask stories.')).toBeInTheDocument();
    });
  });
});
