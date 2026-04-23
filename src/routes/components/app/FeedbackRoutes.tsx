import React from "react";
import { Route } from "react-router-dom";
import { ErrorBoundary } from "@/components/error/ErrorBoundary";
import FeedbackDashboardPage from "@/pages/app/feedback/FeedbackDashboardPage";

/**
 * Routes for the feedback section
 */
export const FeedbackRoutes = [
  <Route 
    key="feedback-dashboard" 
    path="feedback" 
    element={
      <ErrorBoundary>
        <FeedbackDashboardPage />
      </ErrorBoundary>
    } 
  />,
  <Route 
    key="feedback-dashboard-alt" 
    path="feedback/dashboard" 
    element={
      <ErrorBoundary>
        <FeedbackDashboardPage />
      </ErrorBoundary>
    } 
  />
];
