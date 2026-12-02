import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../../../../app/hooks';
import { getRedirectTarget } from '../../utils/getRedirectTarget';

function GuestRoute(): React.JSX.Element {
  const location = useLocation();
  const authToken = useAppSelector((state) => state.auth?.tokens?.token);

  if (authToken) {
    return <Navigate to={getRedirectTarget(location.state)} replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
