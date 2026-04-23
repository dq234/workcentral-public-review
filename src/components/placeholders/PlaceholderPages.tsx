import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * PlaceholderPages — canonical redirects for pages that have real equivalents.
 * No placeholder content is allowed on live routes.
 */
export const PricingPage = () => <Navigate to="/pricing" replace />;
