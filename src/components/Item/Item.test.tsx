import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SettingsProvider } from '../../context/SettingsContext';
import type { Story } from '../../models/types';
import { Item } from './Item';

const baseStory: Story = {
  id: 12345,
  title: 'React 19 Released',
  points: 250,
  user: 'dang',
  time: 1700000000,
  time_ago: '2 hours ago',
  type: 'link',
  url: 'https://react.dev/blog',
  domain: 'react.dev',
  comments: [],
  comments_count: 14,
};

function renderItem(item: Story) {
  return render(
    <SettingsProvider>
      <MemoryRouter>
        <Item item={item} />
      </MemoryRouter>
    </SettingsProvider>
  );
}

describe('Item', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders external story link, domain, points, user, and comments', () => {
    renderItem(baseStory);
    const titleLink = screen.getByRole('link', { name: 'React 19 Released' });
    expect(titleLink).toHaveAttribute('href', 'https://react.dev/blog');
    expect(titleLink).not.toHaveAttribute('target');
    expect(screen.getByText('(react.dev)')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'dang' })[0]).toHaveAttribute('href', '/user/dang');
    expect(screen.getAllByText(/14 comments/).length).toBeGreaterThan(0);
  });

  it('opens external link in new tab when openLinkInNewTab is enabled', () => {
    localStorage.setItem('openLinkInNewTab', 'true');
    renderItem(baseStory);
    const titleLink = screen.getByRole('link', { name: 'React 19 Released' });
    expect(titleLink).toHaveAttribute('target', '_blank');
    expect(titleLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('links internal Ask HN items to /item/:id', () => {
    renderItem({ ...baseStory, url: 'item?id=12345', domain: undefined, comments_count: 0 });
    const titleLink = screen.getByRole('link', { name: 'React 19 Released' });
    expect(titleLink).toHaveAttribute('href', '/item/12345');
    expect(screen.getAllByText(/discuss/).length).toBeGreaterThan(0);
  });

  it('omits points, user, and comments for job items', () => {
    renderItem({ ...baseStory, type: 'job', user: null, points: null });
    expect(screen.queryByText(/points by/)).not.toBeInTheDocument();
    expect(screen.queryByText(/comments/)).not.toBeInTheDocument();
    expect(screen.getAllByText('2 hours ago').length).toBeGreaterThan(0);
  });
});
