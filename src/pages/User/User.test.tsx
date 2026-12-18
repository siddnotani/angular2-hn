import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { User } from './User';

describe('User', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders user profile details', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: 'dang',
          created: 'October 9, 2006',
          karma: 50000,
          about: '<p>HN Moderator</p>',
        }),
        { status: 200 }
      )
    );

    render(
      <MemoryRouter initialEntries={['/user/dang']}>
        <Routes>
          <Route path="/user/:id" element={<User />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('dang')).toBeInTheDocument();
    });
    expect(screen.getByText(/50000/)).toBeInTheDocument();
    expect(screen.getByText('Created October 9, 2006')).toBeInTheDocument();
    expect(screen.getByText('HN Moderator')).toBeInTheDocument();
  });
});
