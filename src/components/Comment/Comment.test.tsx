import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { Comment as CommentModel } from '../../models/types';
import { Comment } from './Comment';

const sampleComment: CommentModel = {
  id: 1,
  level: 0,
  user: 'alice',
  time: 1700000000,
  time_ago: '1 hour ago',
  content: '<p>Top level comment</p><script>window.__xss = true;</script>',
  comments: [
    {
      id: 2,
      level: 1,
      user: 'bob',
      time: 1700000100,
      time_ago: '30 minutes ago',
      content: '<p>Nested reply</p>',
      comments: [],
    },
  ],
};

describe('Comment', () => {
  it('renders nested comments, sanitizes HTML, and toggles collapse', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter>
        <Comment comment={sampleComment} />
      </MemoryRouter>
    );

    expect(screen.getByText('Top level comment')).toBeVisible();
    expect(screen.getByText('Nested reply')).toBeVisible();
    expect(container.querySelector('script')).toBeNull();

    const toggleBtn = screen.getAllByRole('button', { name: '[-]' })[0];
    await user.click(toggleBtn);
    expect(toggleBtn).toHaveTextContent('[+]');
    expect(screen.getByText('Top level comment')).not.toBeVisible();
  });

  it('renders deleted placeholder when comment is deleted', () => {
    render(
      <MemoryRouter>
        <Comment comment={{ ...sampleComment, deleted: true }} />
      </MemoryRouter>
    );
    expect(screen.getByText(/Comment Deleted/i)).toBeInTheDocument();
  });
});
