import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SettingsProvider } from '../../context/SettingsContext';
import { ItemDetails } from './ItemDetails';

describe('ItemDetails', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders story details, comments, and poll bars', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 500,
            title: 'Favorite editor?',
            points: 99,
            user: 'pg',
            time: 1700000000,
            time_ago: '3 hours ago',
            type: 'poll',
            url: 'item?id=500',
            content: '<p>Vote below</p>',
            poll: [{}],
            comments_count: 1,
            comments: [
              {
                id: 502,
                level: 0,
                user: 'alice',
                time: 1700000100,
                time_ago: '1 hour ago',
                content: '<p>Neovim all the way</p>',
                comments: [],
              },
            ],
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ content: 'Neovim', points: 40 }), { status: 200 }));

    render(
      <SettingsProvider>
        <MemoryRouter initialEntries={['/item/500']}>
          <Routes>
            <Route path="/item/:id" element={<ItemDetails />} />
          </Routes>
        </MemoryRouter>
      </SettingsProvider>
    );

    await waitFor(() => {
      expect(screen.getAllByText('Favorite editor?').length).toBeGreaterThan(0);
    });
    expect(screen.getByText('Vote below')).toBeInTheDocument();
    expect(screen.getByText('Neovim')).toBeInTheDocument();
    expect(screen.getByText('Neovim all the way')).toBeInTheDocument();
  });
});
