import { supabase } from '@/integrations/supabase/client';

// API Client for Workcentral Internal Systems
export class WorkcentralAPIClient {
  private baseUrl = '/functions/v1';
  
  constructor() {}

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const { data: { session } } = await supabase.auth.getSession();
    
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session?.access_token}`,
      ...options.headers,
    };

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: response.statusText }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Executive HQ API endpoints
  async getExecKPIs(tenantId: string) {
    return this.makeRequest(`/api-v1-exec/kpis?tenant_id=${tenantId}`);
  }

  async createExecKPI(tenantId: string, kpi: any) {
    return this.makeRequest(`/api-v1-exec/kpis?tenant_id=${tenantId}`, {
      method: 'POST',
      body: JSON.stringify(kpi),
    });
  }

  async getExecInitiatives(tenantId: string) {
    return this.makeRequest(`/api-v1-exec/initiatives?tenant_id=${tenantId}`);
  }

  async createExecInitiative(tenantId: string, initiative: any) {
    return this.makeRequest(`/api-v1-exec/initiatives?tenant_id=${tenantId}`, {
      method: 'POST',
      body: JSON.stringify(initiative),
    });
  }

  async getExecScorecard(tenantId: string, period?: string) {
    const params = new URLSearchParams({ tenant_id: tenantId });
    if (period) params.append('period', period);
    
    return this.makeRequest(`/api-v1-exec/scorecards?${params}`);
  }

  // CRM API endpoints
  async getCRMAccounts(tenantId: string) {
    return this.makeRequest(`/api-v1-crm/accounts?tenant_id=${tenantId}`);
  }

  async getCRMContacts(tenantId: string) {
    return this.makeRequest(`/api-v1-crm/contacts?tenant_id=${tenantId}`);
  }

  async getCRMMetrics(tenantId: string) {
    return this.makeRequest(`/api-v1-crm/metrics?tenant_id=${tenantId}`);
  }

  // Sales API endpoints
  async getSalesPipelines(tenantId: string) {
    return this.makeRequest(`/api-v1-sales/pipelines?tenant_id=${tenantId}`);
  }

  async getSalesDeals(tenantId: string) {
    return this.makeRequest(`/api-v1-sales/deals?tenant_id=${tenantId}`);
  }

  async getSalesMetrics(tenantId: string) {
    return this.makeRequest(`/api-v1-sales/metrics?tenant_id=${tenantId}`);
  }

  // Support API endpoints
  async getSupportTickets(tenantId: string) {
    return this.makeRequest(`/api-v1-support/tickets?tenant_id=${tenantId}`);
  }

  async getSupportSLAs(tenantId: string) {
    return this.makeRequest(`/api-v1-support/slas?tenant_id=${tenantId}`);
  }

  async getSupportMetrics(tenantId: string) {
    return this.makeRequest(`/api-v1-support/metrics?tenant_id=${tenantId}`);
  }

  // Finance API endpoints
  async getFinanceInvoices(tenantId: string) {
    return this.makeRequest(`/api-v1-finance/invoices?tenant_id=${tenantId}`);
  }

  async getFinanceMetrics(tenantId: string) {
    return this.makeRequest(`/api-v1-finance/metrics?tenant_id=${tenantId}`);
  }

  // HR API endpoints
  async getHREmployees(tenantId: string) {
    return this.makeRequest(`/api-v1-hr/employees?tenant_id=${tenantId}`);
  }

  async getHRCandidates(tenantId: string) {
    return this.makeRequest(`/api-v1-hr/candidates?tenant_id=${tenantId}`);
  }

  async getHRMetrics(tenantId: string) {
    return this.makeRequest(`/api-v1-hr/metrics?tenant_id=${tenantId}`);
  }

  // Legal API endpoints
  async getLegalContracts(tenantId: string) {
    return this.makeRequest(`/api-v1-legal/contracts?tenant_id=${tenantId}`);
  }

  async getLegalMatters(tenantId: string) {
    return this.makeRequest(`/api-v1-legal/matters?tenant_id=${tenantId}`);
  }

  async getLegalMetrics(tenantId: string) {
    return this.makeRequest(`/api-v1-legal/metrics?tenant_id=${tenantId}`);
  }

  // Projects API endpoints
  async getProjects(tenantId: string) {
    return this.makeRequest(`/api-v1-projects?tenant_id=${tenantId}`);
  }

  async getProjectTasks(tenantId: string) {
    return this.makeRequest(`/api-v1-projects/tasks?tenant_id=${tenantId}`);
  }

  async getProjectsMetrics(tenantId: string) {
    return this.makeRequest(`/api-v1-projects/metrics?tenant_id=${tenantId}`);
  }

  // Marketing API endpoints
  async getMarketingCampaigns(tenantId: string) {
    return this.makeRequest(`/api-v1-marketing/campaigns?tenant_id=${tenantId}`);
  }

  async getMarketingSegments(tenantId: string) {
    return this.makeRequest(`/api-v1-marketing/segments?tenant_id=${tenantId}`);
  }

  async getMarketingMetrics(tenantId: string) {
    return this.makeRequest(`/api-v1-marketing/metrics?tenant_id=${tenantId}`);
  }

  // Collaboration API endpoints
  // ⚠️ DEPRECATED: These methods use legacy api-v1-collab endpoint.
  // Use RLS-protected hooks instead: useCollabChat, useCollabDrive, useCollabDocs
  // These will be removed in a future release.

  /** @deprecated Use useCollabDrive hook instead */
  async getCollabFiles(tenantId: string) {
    console.warn('[WorkcentralAPIClient] getCollabFiles is deprecated. Use useCollabDrive hook instead.');
    return this.makeRequest(`/api-v1-collab/files?workspace_id=${tenantId}`);
  }

  /** @deprecated Use calendar hooks instead */
  async getCollabMeetings(tenantId: string) {
    console.warn('[WorkcentralAPIClient] getCollabMeetings is deprecated. Use calendar hooks instead.');
    return this.makeRequest(`/api-v1-collab/meetings?workspace_id=${tenantId}`);
  }

  /** @deprecated Use collaboration dashboard metrics instead */
  async getCollabMetrics(tenantId: string) {
    console.warn('[WorkcentralAPIClient] getCollabMetrics is deprecated.');
    return this.makeRequest(`/api-v1-collab/metrics?workspace_id=${tenantId}`);
  }

  // BI API endpoints
  async getBIDashboards(tenantId: string) {
    return this.makeRequest(`/api-v1-bi/dashboards?tenant_id=${tenantId}`);
  }

  async getBIDatasets(tenantId: string) {
    return this.makeRequest(`/api-v1-bi/datasets?tenant_id=${tenantId}`);
  }

  async getBIMetrics(tenantId: string) {
    return this.makeRequest(`/api-v1-bi/metrics?tenant_id=${tenantId}`);
  }

  async queryNLQ(tenantId: string, question: string) {
    return this.makeRequest(`/api-v1-bi/queries:nlq?tenant_id=${tenantId}`, {
      method: 'POST',
      body: JSON.stringify({ question }),
    });
  }

  // AI Core endpoints
  async scoreWithAI(data: any, modelId: string) {
    return this.makeRequest('/ai-core/score', {
      method: 'POST',
      body: JSON.stringify({ data, model_id: modelId }),
    });
  }

  async analyzeWithAI(text: string, analysisType: string) {
    return this.makeRequest('/ai-core/analyze', {
      method: 'POST',
      body: JSON.stringify({ text, analysis_type: analysisType }),
    });
  }

  async getAIInsights(module: string, data: any, timeframe: string) {
    return this.makeRequest('/ai-core/insights', {
      method: 'POST',
      body: JSON.stringify({ module, data, timeframe }),
    });
  }

  // Event publishing
  async publishEvent(event: {
    type: string;
    tenantId: string;
    entityType: string;
    entityId: string;
    data: any;
  }) {
    return this.makeRequest('/event-dispatcher', {
      method: 'POST',
      body: JSON.stringify(event),
    });
  }
}

export const api = new WorkcentralAPIClient();