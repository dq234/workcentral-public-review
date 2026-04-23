
import { supabase } from '@/integrations/supabase/client';

// Simple interfaces to avoid circular dependencies
export interface ContactData {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  status: 'lead' | 'prospect' | 'customer';
  notes?: string;
  last_contacted?: string;
  user_id: string;
  workspace_id?: string;
  created_at: string;
  updated_at?: string;
}

// Export Contact type alias for backward compatibility
export type Contact = ContactData;

export interface SortOption {
  field: 'name' | 'email' | 'company' | 'status' | 'created_at' | 'last_contacted';
  order: 'asc' | 'desc';
}

export interface FilterOptions {
  status?: string;
  company?: string;
  searchQuery?: string;
}

export const fetchContacts = async (
  userId: string, 
  workspaceId?: string,
  sortOption?: SortOption, 
  filterOptions?: FilterOptions
): Promise<ContactData[]> => {
  let query = supabase
    .from('crm_contacts')
    .select('*');

  if (workspaceId) {
    query = query.eq('tenant_id', workspaceId);
  }

  if (filterOptions?.status) {
    query = query.eq('lifecycle_stage', filterOptions.status);
  }

  if (filterOptions?.company) {
    // Using department as proxy for company since no company field exists
    query = query.ilike('department', `%${filterOptions.company}%`);
  }

  if (filterOptions?.searchQuery) {
    query = query.or(`name.ilike.%${filterOptions.searchQuery}%,email.ilike.%${filterOptions.searchQuery}%,department.ilike.%${filterOptions.searchQuery}%`);
  }

  if (sortOption) {
    const orderField = sortOption.field === 'company' ? 'department' : sortOption.field;
    query = query.order(orderField, { ascending: sortOption.order === 'asc' });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query;
  if (error) throw error;
  
  return (data || []).map(row => ({
    id: row.id,
    name: row.name,
    email: row.email || undefined,
    phone: row.phone || undefined,
    company: row.department || undefined,
    status: (row.lifecycle_stage || 'lead') as 'lead' | 'prospect' | 'customer',
    notes: '', // No notes field in current structure
    last_contacted: undefined, // No last_contacted field in current structure
    user_id: userId,
    workspace_id: workspaceId || undefined,
    created_at: row.created_at,
    updated_at: row.updated_at || undefined,
  }));
};

export const addContact = async (
  userId: string, 
  workspaceId: string | undefined,
  contactData: Omit<ContactData, 'id' | 'created_at' | 'updated_at' | 'user_id' | 'workspace_id'>
): Promise<ContactData> => {
  if (!workspaceId) throw new Error('Workspace ID is required');
  
  const { data, error } = await supabase
    .from('crm_contacts')
    .insert({
      name: contactData.name,
      email: contactData.email,
      phone: contactData.phone,
      department: contactData.company,
      lifecycle_stage: contactData.status,
      tenant_id: workspaceId,
      is_primary: false,
    })
    .select()
    .single();

  if (error) throw error;
  
  return {
    id: data.id,
    name: data.name,
    email: data.email || undefined,
    phone: data.phone || undefined,
    company: data.department || undefined,
    status: (data.lifecycle_stage || 'lead') as 'lead' | 'prospect' | 'customer',
    notes: '',
    last_contacted: undefined,
    user_id: userId,
    workspace_id: workspaceId,
    created_at: data.created_at,
    updated_at: data.updated_at || undefined,
  };
};

export const updateContact = async (contact: ContactData): Promise<ContactData> => {
  const { data, error } = await supabase
    .from('crm_contacts')
    .update({
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      department: contact.company,
      lifecycle_stage: contact.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', contact.id)
    .select()
    .single();

  if (error) throw error;
  
  return {
    id: data.id,
    name: data.name,
    email: data.email || undefined,
    phone: data.phone || undefined,
    company: data.department || undefined,
    status: (data.lifecycle_stage || 'lead') as 'lead' | 'prospect' | 'customer',
    notes: '',
    last_contacted: undefined,
    user_id: contact.user_id,
    workspace_id: contact.workspace_id,
    created_at: data.created_at,
    updated_at: data.updated_at || undefined,
  };
};

export const deleteContact = async (contactId: string): Promise<void> => {
  const { error } = await supabase
    .from('crm_contacts')
    .delete()
    .eq('id', contactId);

  if (error) throw error;
};
