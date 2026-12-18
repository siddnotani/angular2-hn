import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchUser } from '../../api/hackernews';
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage';
import { Loader } from '../../components/Loader/Loader';
import type { User as UserModel } from '../../models/types';
import { sanitizeHtml } from '../../utils/sanitizeHtml';
import './User.scss';

export function User() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [user, setUser] = useState<UserModel | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setUser(null);
    setErrorMessage('');

    fetchUser(id, controller.signal)
      .then((data) => {
        setUser(data);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setErrorMessage(`Could not load user ${id}.`);
      });

    return () => controller.abort();
  }, [id]);

  return (
    <div className="hn-user">
      {!user && !errorMessage && <Loader />}
      {!user && errorMessage !== '' && <ErrorMessage message={errorMessage} />}

      {user && (
        <div className="profile">
          <div className="mobile item-header">
            <p className="title-block">
              <button
                type="button"
                className="back-button"
                aria-label="Go back"
                onClick={() => navigate(-1)}
              />
              Profile: {user.id}
            </p>
          </div>
          <div className="main-details">
            <span className="name">{user.id}</span>
            <span className="right">{user.karma} ★</span>
            <p className="age">Created {user.created}</p>
          </div>
          {user.about && (
            <div className="other-details">
              <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(user.about) }} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default User;
