import { Routes, Route } from 'react-router-dom';
import { lazy } from 'react';

const SupportDashboard = lazy(() => import('@/pages/support/SupportDashboard'));
const TicketsPage = lazy(() => import('@/pages/support/TicketsPage'));
const KnowledgeBasePage = lazy(() => import('@/pages/support/KnowledgeBasePage'));
const TicketManagementBoard = lazy(() => import('@/components/support/advanced/TicketManagementBoard'));
const KnowledgeBaseIntelligence = lazy(() => import('@/components/support/advanced/KnowledgeBaseIntelligence'));
const CustomerSatisfactionDashboard = lazy(() => import('@/components/support/advanced/CustomerSatisfactionDashboard'));

export const SupportRoutes = () => {
  return (
    <Routes>
      <Route index element={<SupportDashboard />} />
      <Route path="tickets" element={<TicketsPage />} />
      <Route path="knowledge-base" element={<KnowledgeBasePage />} />
      <Route path="advanced-tickets" element={<TicketManagementBoard />} />
      <Route path="knowledge-intelligence" element={<KnowledgeBaseIntelligence />} />
      <Route path="satisfaction" element={<CustomerSatisfactionDashboard />} />
    </Routes>
  );
};