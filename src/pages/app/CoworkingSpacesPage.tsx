import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * CoworkingSpacesPage — redirects to canonical booking flow.
 * Coworking booking is handled by /book?service=coworking-space.
 */
const CoworkingSpacesPage = () => {
  return <Navigate to="/services/coworking" replace />;
};

export default CoworkingSpacesPage;
