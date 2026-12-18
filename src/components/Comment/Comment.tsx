import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Comment as CommentModel } from '../../models/types';
import { sanitizeHtml } from '../../utils/sanitizeHtml';
import './Comment.scss';

interface CommentProps {
  comment: CommentModel;
}

export function Comment({ comment }: CommentProps) {
  const [collapse, setCollapse] = useState(false);

  if (comment.deleted) {
    return (
      <div className="hn-comment">
        <div className="deleted-meta">
          <span className="collapse">[deleted]</span> | Comment Deleted
        </div>
      </div>
    );
  }

  return (
    <div className="hn-comment">
      <div className={collapse ? 'meta meta-collapse' : 'meta'}>
        <button
          type="button"
          className="collapse"
          aria-expanded={!collapse}
          onClick={() => setCollapse((prev) => !prev)}
        >
          [{collapse ? '+' : '-'}]
        </button>{' '}
        <Link to={`/user/${comment.user}`}>{comment.user}</Link>
        <span className="time">{comment.time_ago}</span>
      </div>
      <div className="comment-tree">
        <div hidden={collapse}>
          <div
            className="comment-text"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(comment.content) }}
          />
          {comment.comments && comment.comments.length > 0 && (
            <ul className="subtree">
              {comment.comments.map((subComment) => (
                <li key={subComment.id}>
                  <Comment comment={subComment} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
