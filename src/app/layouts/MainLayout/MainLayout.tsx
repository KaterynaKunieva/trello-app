import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { logoutThunk } from '../../../features/auth/data/auth.slice';
import Button from '../../../common/components/UI/Button/Button';
import Avatar from '../../../common/components/UI/Avatar/Avatar';
import arrowIcon from '../../../assets/arrow_left.svg';
import classes from './mainLayout.module.scss';

function MainLayout(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { pathname } = useLocation();
  const showHomeLink = pathname !== '/';

  const handleLogout = (): void => {
    dispatch(logoutThunk());
  };

  return (
    <div className={classes.layout}>
      <header className={classes.header}>
        {showHomeLink && (
          <Link to="/" className={classes.homeLink}>
            <img src={arrowIcon} alt="" className={classes.homeIcon} />
            Home
          </Link>
        )}
        <div className={classes.userActions}>
          {user && (
            <div className={classes.userInfo}>
              <Avatar user={user} />
              <span className={classes.username} title={user.username}>
                {user.username}
              </span>
            </div>
          )}
          <Button type="button" variant="secondary" className={classes.logoutButton} onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </header>
      <main className={classes.content}>
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
