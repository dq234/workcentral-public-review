import React from "react";
import { Route } from "react-router-dom";
import { ErrorBoundary } from "@/components/error/ErrorBoundary";
import TemplateBuilderPage from "@/pages/app/templates/TemplateBuilderPage";
import TemplateLibraryPage from "@/pages/app/templates/TemplateLibraryPage";

/**
 * Routes for the template management section
 */
export const TemplateRoutes = [
  <Route 
    key="template-builder" 
    path="templates/builder" 
    element={
      <ErrorBoundary>
        <TemplateBuilderPage />
      </ErrorBoundary>
    } 
  />,
  <Route 
    key="template-library" 
    path="templates/library" 
    element={
      <ErrorBoundary>
        <TemplateLibraryPage />
      </ErrorBoundary>
    } 
  />,
  <Route 
    key="templates" 
    path="templates" 
    element={
      <ErrorBoundary>
        <TemplateLibraryPage />
      </ErrorBoundary>
    } 
  />
];