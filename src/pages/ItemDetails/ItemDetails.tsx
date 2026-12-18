import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchItemContent } from '../../api/hackernews';
import { Comment } from '../../components/Comment/Comment';
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage';
import { Loader } from '../../components/Loader/Loader';
import { useSettings } from '../../context/SettingsContext';
import type { Story } from '../../models/types';
import { formatCommentCount } from '../../utils/formatCommentCount';
import { sanitizeHtml } from '../../utils/sanitizeHtml';
import './ItemDetails.scss';

export function ItemDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { settings } = useSettings();

  const [item, setItem] = useState<Story | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const itemId = Number(id);
    const controller = new AbortController();
    setItem(null);
    setErrorMessage('');
    window.scrollTo(0, 0);

    fetchItemContent(itemId, controller.signal)
      .then((data) => {
        setItem(data);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setErrorMessage('Could not load item comments.');
      });

    return () => controller.abort();
  }, [id]);

  const hasUrl = Boolean(item?.url && item.url.startsWith('http'));

  const laptopClasses = [
    'laptop',
    item && (item.comments_count > 0 || item.type === 'job') ? 'item-header' : '',
    item?.text ? 'head-margin' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="main-content hn-item-details">
      {!item && !errorMessage && <Loader />}
      {!item && errorMessage !== '' && <ErrorMessage message={errorMessage} />}

      {item && (
        <div className="item">
          <div className="mobile item-header">
            <p className="title-block">
              <button
                type="button"
                className="back-button"
                aria-label="Go back"
                onClick={() => navigate(-1)}
              />
              {hasUrl ? (
                <a
                  className="title"
                  href={item.url}
                  target={settings.openLinkInNewTab ? '_blank' : undefined}
                  rel={settings.openLinkInNewTab ? 'noopener noreferrer' : undefined}
                >
                  {item.title}
                </a>
              ) : (
                <Link className="title" to={`/item/${item.id}`}>
                  {item.title}
                </Link>
              )}
            </p>
          </div>

          <div className={laptopClasses}>
            {hasUrl ? (
              <p>
                <a
                  className="title"
                  href={item.url}
                  target={settings.openLinkInNewTab ? '_blank' : undefined}
                  rel={settings.openLinkInNewTab ? 'noopener noreferrer' : undefined}
                >
                  {item.title}
                </a>
                {item.domain && <span className="domain"> ({item.domain})</span>}
              </p>
            ) : (
              <p>
                <Link className="title" to={`/item/${item.id}`}>
                  {item.title}
                </Link>
              </p>
            )}

            <div className="subtext">
              {item.type !== 'job' && (
                <span>
                  {item.points} points by <Link to={`/user/${item.user}`}>{item.user}</Link>
                </span>
              )}
              <span className={item.type !== 'job' ? 'item-details' : undefined}>
                {item.time_ago}
                {item.type !== 'job' && (
                  <span>
                    {' | '}
                    <Link to={`/item/${item.id}`}>{formatCommentCount(item.comments_count)}</Link>
                  </span>
                )}
              </span>
            </div>
          </div>

          {item.type === 'poll' && item.poll && (
            <div className="pollResults">
              {item.poll.map((pollResult, index) => {
                const total = item.poll_votes_count || 0;
                const widthPercent = total > 0 ? (pollResult.points / total) * 100 : 0;
                return (
                  <div key={index} className="pollContent">
                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(pollResult.content) }} />
                    <div className="subtext">{pollResult.points} points</div>
                    <div className="pollBar" style={{ width: `${widthPercent}%` }} />
                  </div>
                );
              })}
            </div>
          )}

          {item.content && (
            <div
              className="subject"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.content) }}
            />
          )}

          <ul className="comment-list">
            {(item.comments ?? []).map((comment) => (
              <li key={comment.id}>
                <Comment comment={comment} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default ItemDetails;
