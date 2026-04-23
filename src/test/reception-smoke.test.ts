import { describe, it, expect, vi } from 'vitest';

// Mock Supabase client
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
    })),
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'test-user-id' } } }),
    },
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnValue('SUBSCRIBED'),
    })),
    removeChannel: vi.fn(),
    functions: {
      invoke: vi.fn().mockResolvedValue({ data: null, error: null }),
    },
  },
}));

describe('Reception Data Module — Smoke Tests', () => {
  describe('Data Model Integrity', () => {
    it('useReceptionData exports expected interface', async () => {
      const mod = await import('@/hooks/useReceptionData');
      expect(mod.useReceptionData).toBeDefined();
      expect(typeof mod.useReceptionData).toBe('function');
    });

    it('ReceptionVisitor type includes all required fields', async () => {
      // Type-level check: if this compiles, the interface is correct
      const visitor: import('@/hooks/useReceptionData').ReceptionVisitor = {
        id: 'test',
        workspace_id: 'ws-1',
        first_name: 'John',
        last_name: 'Doe',
        visitor_type: 'business',
        purpose_of_visit: 'Meeting',
        status: 'checked_in',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      expect(visitor.workspace_id).toBe('ws-1');
      expect(visitor.status).toBe('checked_in');
    });
  });

  describe('Workspace Isolation', () => {
    it('useReceptionData no longer contains hardcoded workspace ID', async () => {
      const fs = await import('fs');
      const content = fs.readFileSync('src/hooks/useReceptionData.ts', 'utf-8');
      
      // Must NOT contain hardcoded Workcentral workspace ID
      expect(content).not.toContain("const WORKCENTRAL_WORKSPACE_ID = 'ed99608e");
      
      // Must use dynamic workspace
      expect(content).toContain('useReceptionWorkspaceId');
      expect(content).toContain('useWorkspace');
    });
  });

  describe('No Mock Data in Production Pages', () => {
    it('ReceptionPreregistrations has no DEV mock data', async () => {
      const fs = await import('fs');
      const content = fs.readFileSync('src/pages/internal/reception/ReceptionPreregistrations.tsx', 'utf-8');
      
      expect(content).not.toContain('devMockData');
      expect(content).not.toContain('import.meta.env.DEV');
      expect(content).not.toContain('Sarah Johnson');
      expect(content).not.toContain('TechCorp Solutions');
    });

    it('ReceptionWorkflowAutomation has no DEV mock data', async () => {
      const fs = await import('fs');
      const content = fs.readFileSync('src/pages/internal/reception/ReceptionWorkflowAutomation.tsx', 'utf-8');
      
      expect(content).not.toContain('devMockWorkflows');
      expect(content).not.toContain('devMockExecutions');
      expect(content).not.toContain('import.meta.env.DEV');
      expect(content).not.toContain('Standard Visitor Check-in');
      expect(content).not.toContain('VIP Guest Process');
    });
  });

  describe('DB-Backed Components', () => {
    it('ReceptionPreregistrations uses useReceptionData hook', async () => {
      const fs = await import('fs');
      const content = fs.readFileSync('src/pages/internal/reception/ReceptionPreregistrations.tsx', 'utf-8');
      
      expect(content).toContain('useReceptionData');
      expect(content).toContain('createPreregistration');
      expect(content).toContain('updatePreregistration');
    });

    it('ReceptionWorkflowAutomation queries reception_workflows table', async () => {
      const fs = await import('fs');
      const content = fs.readFileSync('src/pages/internal/reception/ReceptionWorkflowAutomation.tsx', 'utf-8');
      
      expect(content).toContain("from('reception_workflows')");
      expect(content).toContain("from('reception_workflow_executions')");
      expect(content).not.toContain('useState<WorkflowRule[]>(devMock');
    });
  });

  describe('Error & Empty States', () => {
    it('ReceptionPreregistrations has proper error handling', async () => {
      const fs = await import('fs');
      const content = fs.readFileSync('src/pages/internal/reception/ReceptionPreregistrations.tsx', 'utf-8');
      
      expect(content).toContain('error');
      expect(content).toContain('Unable to load');
      expect(content).toContain('No appointments');
    });

    it('ReceptionWorkflowAutomation has proper empty and error states', async () => {
      const fs = await import('fs');
      const content = fs.readFileSync('src/pages/internal/reception/ReceptionWorkflowAutomation.tsx', 'utf-8');
      
      expect(content).toContain('Unable to load workflows');
      expect(content).toContain('No workflows configured');
      expect(content).toContain('No workspace selected');
      expect(content).toContain('No recent executions');
    });
  });
});
