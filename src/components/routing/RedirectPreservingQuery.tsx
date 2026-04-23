import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * Redirect that preserves the current query string (UTM params, etc.)
 */
const RedirectPreservingQuery: React.FC<{ to: string }> = ({ to }) => {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
};

export default RedirectPreservingQuery;
