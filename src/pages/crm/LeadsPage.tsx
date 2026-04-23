import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * LeadsPage — Redirects to Unified Sales HQ where leads are managed.
 * Eliminates the placeholder stub surface.
 */
const LeadsPage: React.FC = () => {
  return <Navigate to="/internal/sales" replace />;
};

export default LeadsPage;
