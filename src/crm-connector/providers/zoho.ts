/**
 * Zoho CRM Provider Adapter
 * Implements CRM operations for Zoho CRM
 */

import type { 
  CRMProviderAdapter, 
  CRMLeadData, 
  CRMContactData, 
  CRMDealData, 
  CRMNoteData, 
  CRMSyncResult 
} from '../types';

export class ZohoCRMAdapter implements CRMProviderAdapter {
  readonly provider = 'zoho';
  
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private apiDomain: string = 'https://www.zohoapis.com';
  
  constructor(config?: { accessToken?: string; refreshToken?: string; apiDomain?: string }) {
    if (config) {
      this.accessToken = config.accessToken || null;
      this.refreshToken = config.refreshToken || null;
      this.apiDomain = config.apiDomain || this.apiDomain;
    }
  }
  
  /**
   * Set tokens (called after OAuth flow)
   */
  setTokens(accessToken: string, refreshToken?: string): void {
    this.accessToken = accessToken;
    if (refreshToken) {
      this.refreshToken = refreshToken;
    }
  }
  
  async isConfigured(): Promise<boolean> {
    return !!this.accessToken;
  }
  
  /**
   * Make authenticated API request to Zoho
   */
  private async apiRequest(
    method: string, 
    endpoint: string, 
    data?: unknown
  ): Promise<{ success: boolean; data?: unknown; error?: unknown }> {
    if (!this.accessToken) {
      return { 
        success: false, 
        error: { code: 'NO_TOKEN', message: 'Access token not configured' } 
      };
    }
    
    try {
      const response = await fetch(`${this.apiDomain}/crm/v5${endpoint}`, {
        method,
        headers: {
          'Authorization': `Zoho-oauthtoken ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: data ? JSON.stringify(data) : undefined,
      });
      
      const responseData = await response.json();
      
      if (!response.ok) {
        return { 
          success: false, 
          error: responseData 
        };
      }
      
      return { success: true, data: responseData };
    } catch (error) {
      return { 
        success: false, 
        error: { code: 'NETWORK_ERROR', message: String(error) } 
      };
    }
  }
  
  /**
   * Map internal lead data to Zoho Lead format
   */
  private mapToZohoLead(data: CRMLeadData): Record<string, unknown> {
    // Parse name into first/last
    const nameParts = (data.full_name || '').trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || firstName; // Zoho requires last name
    
    return {
      First_Name: firstName,
      Last_Name: lastName || 'Unknown', // Zoho requires this field
      Email: data.email || undefined,
      Phone: data.phone || undefined,
      Company: data.company || 'Unknown', // Zoho requires this field
      Lead_Source: this.mapLeadSource(data.source),
      Description: data.service_interest 
        ? `Interest: ${data.service_interest}` 
        : undefined,
      // Custom fields for UTM tracking
      UTM_Source: data.utm_source || undefined,
      UTM_Medium: data.utm_medium || undefined,
      UTM_Campaign: data.utm_campaign || undefined,
      Website: data.landing_url || undefined,
    };
  }
  
  /**
   * Map internal source to Zoho Lead Source
   */
  private mapLeadSource(source?: string | null): string {
    const sourceMap: Record<string, string> = {
      'whatsapp': 'Chat',
      'salesiq': 'Chat',
      'form': 'Web Form',
      'cta': 'Website',
      'widget': 'Chat',
    };
    return sourceMap[source || ''] || 'Website';
  }
  
  async upsertLead(data: CRMLeadData): Promise<CRMSyncResult> {
    const zohoData = this.mapToZohoLead(data);
    
    // Remove undefined values
    const cleanData = Object.fromEntries(
      Object.entries(zohoData).filter(([, v]) => v !== undefined)
    );
    
    const result = await this.apiRequest('POST', '/Leads', {
      data: [cleanData],
      trigger: ['workflow', 'blueprint'],
    });
    
    if (!result.success) {
      return {
        success: false,
        error: {
          code: 'ZOHO_API_ERROR',
          message: 'Failed to upsert lead in Zoho CRM',
          details: result.error,
        },
        raw_response: result.error,
      };
    }
    
    // Extract lead ID from response
    const responseData = result.data as { data?: Array<{ details?: { id?: string } }> };
    const externalId = responseData?.data?.[0]?.details?.id;
    
    return {
      success: true,
      external_id: externalId,
      raw_response: result.data,
    };
  }
  
  async upsertContact(data: CRMContactData): Promise<CRMSyncResult> {
    const nameParts = (data.full_name || '').trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || firstName;
    
    const contactData = {
      First_Name: firstName,
      Last_Name: lastName || 'Unknown',
      Email: data.email || undefined,
      Phone: data.phone || undefined,
    };
    
    const cleanData = Object.fromEntries(
      Object.entries(contactData).filter(([, v]) => v !== undefined)
    );
    
    const result = await this.apiRequest('POST', '/Contacts', {
      data: [cleanData],
      trigger: ['workflow'],
    });
    
    if (!result.success) {
      return {
        success: false,
        error: {
          code: 'ZOHO_API_ERROR',
          message: 'Failed to upsert contact in Zoho CRM',
          details: result.error,
        },
        raw_response: result.error,
      };
    }
    
    const responseData = result.data as { data?: Array<{ details?: { id?: string } }> };
    const externalId = responseData?.data?.[0]?.details?.id;
    
    return {
      success: true,
      external_id: externalId,
      raw_response: result.data,
    };
  }
  
  async createDeal(data: CRMDealData): Promise<CRMSyncResult> {
    const dealData = {
      Deal_Name: data.title,
      Amount: data.amount,
      Stage: data.stage || 'Qualification',
      Closing_Date: data.expected_close_date,
      Contact_Name: data.contact_id ? { id: data.contact_id } : undefined,
    };
    
    const cleanData = Object.fromEntries(
      Object.entries(dealData).filter(([, v]) => v !== undefined)
    );
    
    const result = await this.apiRequest('POST', '/Deals', {
      data: [cleanData],
      trigger: ['workflow'],
    });
    
    if (!result.success) {
      return {
        success: false,
        error: {
          code: 'ZOHO_API_ERROR',
          message: 'Failed to create deal in Zoho CRM',
          details: result.error,
        },
        raw_response: result.error,
      };
    }
    
    const responseData = result.data as { data?: Array<{ details?: { id?: string } }> };
    const externalId = responseData?.data?.[0]?.details?.id;
    
    return {
      success: true,
      external_id: externalId,
      raw_response: result.data,
    };
  }
  
  async addNote(data: CRMNoteData): Promise<CRMSyncResult> {
    const moduleMap: Record<string, string> = {
      lead: 'Leads',
      contact: 'Contacts',
      deal: 'Deals',
    };
    
    const module = moduleMap[data.entity_type];
    
    const noteData = {
      Note_Title: data.title || 'Note',
      Note_Content: data.content,
      Parent_Id: { id: data.entity_id },
      se_module: module,
    };
    
    const result = await this.apiRequest('POST', '/Notes', {
      data: [noteData],
    });
    
    if (!result.success) {
      return {
        success: false,
        error: {
          code: 'ZOHO_API_ERROR',
          message: 'Failed to add note in Zoho CRM',
          details: result.error,
        },
        raw_response: result.error,
      };
    }
    
    const responseData = result.data as { data?: Array<{ details?: { id?: string } }> };
    const externalId = responseData?.data?.[0]?.details?.id;
    
    return {
      success: true,
      external_id: externalId,
      raw_response: result.data,
    };
  }
  
  async getLead(externalId: string): Promise<CRMLeadData | null> {
    const result = await this.apiRequest('GET', `/Leads/${externalId}`);
    
    if (!result.success) {
      return null;
    }
    
    const responseData = result.data as { data?: Array<Record<string, unknown>> };
    const lead = responseData?.data?.[0];
    
    if (!lead) return null;
    
    return {
      id: String(lead.id),
      full_name: `${lead.First_Name || ''} ${lead.Last_Name || ''}`.trim(),
      email: lead.Email as string | null,
      phone: lead.Phone as string | null,
      company: lead.Company as string | null,
    };
  }
  
  async getContact(externalId: string): Promise<CRMContactData | null> {
    const result = await this.apiRequest('GET', `/Contacts/${externalId}`);
    
    if (!result.success) {
      return null;
    }
    
    const responseData = result.data as { data?: Array<Record<string, unknown>> };
    const contact = responseData?.data?.[0];
    
    if (!contact) return null;
    
    return {
      id: String(contact.id),
      full_name: `${contact.First_Name || ''} ${contact.Last_Name || ''}`.trim(),
      email: contact.Email as string | null,
      phone: contact.Phone as string | null,
    };
  }
}

export default ZohoCRMAdapter;
