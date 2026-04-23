import { Routes, Route } from 'react-router-dom';
import { lazy } from 'react';

const FinanceDashboard = lazy(() => import('@/pages/finance/FinanceDashboard'));
const InvoicesPage = lazy(() => import('@/pages/finance/InvoicesPage'));
const ExpensesPage = lazy(() => import('@/pages/finance/ExpensesPage'));
const QuoteManagementSystem = lazy(() => import('@/components/finance/advanced/QuoteManagementSystem'));
const ExpenseManagementSystem = lazy(() => import('@/components/finance/advanced/ExpenseManagementSystem').then(m => ({ default: m.ExpenseManagementSystem })));
const FinancialAnalyticsDashboard = lazy(() => import('@/components/finance/advanced/FinancialAnalyticsDashboard'));

export const FinanceRoutes = () => {
  return (
    <Routes>
      <Route index element={<FinanceDashboard />} />
      <Route path="invoices" element={<InvoicesPage />} />
      <Route path="expenses" element={<ExpensesPage />} />
      <Route path="quotes" element={<QuoteManagementSystem />} />
      <Route path="expense-management" element={<ExpenseManagementSystem />} />
      <Route path="analytics" element={<FinancialAnalyticsDashboard />} />
    </Routes>
  );
};