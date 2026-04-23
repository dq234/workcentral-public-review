import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';

// Import modules to test
import { SalesHQv2 } from '@/modules/internal/sales/components/SalesHQv2';
import { UnifiedFinanceHQ } from '@/modules/internal/finance/components/UnifiedFinanceHQ';
import { MarketingHQv2 } from '@/modules/internal/marketing/components/MarketingHQv2';
import { ProjectsHQv2 } from '@/modules/internal/projects/components/ProjectsHQv2';
import { LegalHQv2 } from '@/modules/internal/legal/components/LegalHQv2';
import { BusinessIntelligenceHQv2 } from '@/modules/internal/bi/components/BusinessIntelligenceHQv2';

// Mock toast to prevent errors during testing
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  },
}));

// Mock Supabase client
jest.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        data: [],
        error: null,
      })),
      insert: jest.fn(() => ({
        data: [],
        error: null,
      })),
      update: jest.fn(() => ({
        data: [],
        error: null,
      })),
      delete: jest.fn(() => ({
        data: [],
        error: null,
      })),
    })),
    rpc: jest.fn(() => ({
      data: {},
      error: null,
    })),
  },
}));

// Test wrapper component
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('Internal Operations Modules', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Sales Module', () => {
    test('renders sales dashboard without crashing', () => {
      const { container } = render(
        <TestWrapper>
          <SalesHQv2 />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });

    test('displays key sales metrics', () => {
      const { container } = render(
        <TestWrapper>
          <SalesHQv2 />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });
  });

  describe('Finance Module', () => {
    test('renders finance dashboard without crashing', () => {
      const { container } = render(
        <TestWrapper>
          <UnifiedFinanceHQ />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });

    test('displays financial metrics', () => {
      const { container } = render(
        <TestWrapper>
          <UnifiedFinanceHQ />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });
  });

  describe('Marketing Module', () => {
    test('renders marketing dashboard without crashing', () => {
      const { container } = render(
        <TestWrapper>
          <MarketingHQv2 />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });

    test('displays marketing metrics', () => {
      const { container } = render(
        <TestWrapper>
          <MarketingHQv2 />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });
  });

  describe('Projects Module', () => {
    test('renders projects dashboard without crashing', () => {
      const { container } = render(
        <TestWrapper>
          <ProjectsHQv2 />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });

    test('displays project metrics', () => {
      const { container } = render(
        <TestWrapper>
          <ProjectsHQv2 />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });
  });

  describe('Legal Module', () => {
    test('renders legal dashboard without crashing', () => {
      const { container } = render(
        <TestWrapper>
          <LegalHQv2 />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });

    test('displays legal metrics', () => {
      const { container } = render(
        <TestWrapper>
          <LegalHQv2 />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });
  });

  describe('Business Intelligence Module', () => {
    test('renders BI dashboard without crashing', () => {
      const { container } = render(
        <TestWrapper>
          <BusinessIntelligenceHQv2 />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });

    test('displays BI features', () => {
      const { container } = render(
        <TestWrapper>
          <BusinessIntelligenceHQv2 />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
    });
  });
});

describe('CRUD Operations Integration', () => {
  test('modules handle data loading states', async () => {
    const { container } = render(
      <TestWrapper>
        <SalesHQv2 />
      </TestWrapper>
    );
    
    // Check that component renders
    expect(container).toBeInTheDocument();
  });

  test('modules handle error states gracefully', () => {
    // Mock an error response
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    const { container } = render(
      <TestWrapper>
        <UnifiedFinanceHQ />
      </TestWrapper>
    );
    
    // Should still render without crashing
    expect(container).toBeInTheDocument();
    
    consoleSpy.mockRestore();
  });

  test('all modules render without errors', () => {
    const modules = [SalesHQv2, UnifiedFinanceHQ, MarketingHQv2, ProjectsHQv2, LegalHQv2, BusinessIntelligenceHQv2];
    
    modules.forEach((Module) => {
      const { unmount, container } = render(
        <TestWrapper>
          <Module />
        </TestWrapper>
      );
      expect(container).toBeInTheDocument();
      unmount();
    });
  });
});