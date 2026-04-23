
import React from "react";
import { Route } from "react-router-dom";
import { ErrorBoundary } from "@/components/error/ErrorBoundary";
import ComprehensiveAnalyticsPage from "@/pages/app/analytics/ComprehensiveAnalyticsPage";

/**
 * Routes for the analytics section
 */
export const AnalyticsRoutes = [
  <Route 
    key="comprehensive-analytics" 
    path="analytics" 
    element={
      <ErrorBoundary>
        <ComprehensiveAnalyticsPage />
      </ErrorBoundary>
    } 
  />,
  <Route 
    key="analytics-dashboard" 
    path="analytics/dashboard" 
    element={
      <ErrorBoundary>
        <ComprehensiveAnalyticsPage />
      </ErrorBoundary>
    } 
  />
];
