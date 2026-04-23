// Zoho Books/Billing field mapping templates for seamless data migration

export interface ZohoFieldMapping {
  zohoField: string;
  workCentralField: string;
  transform?: (value: any) => any;
  required: boolean;
  description: string;
}

export interface ZohoImportTemplate {
  name: string;
  description: string;
  importType: string;
  mappings: ZohoFieldMapping[];
  dependencies?: string[];
  validations: {
    field: string;
    rule: string;
    message: string;
  }[];
}

// Zoho Books Customer mapping template
export const ZOHO_CUSTOMERS_TEMPLATE: ZohoImportTemplate = {
  name: 'Zoho Books Customers',
  description: 'Import customer data from Zoho Books export',
  importType: 'customers',
  mappings: [
    { zohoField: 'Account ID', workCentralField: 'zoho_account_id', required: true, description: 'Zoho Account ID for workspace mastering' },
    { zohoField: 'Account Name', workCentralField: 'zoho_account_name', required: false, description: 'Zoho Account/Company name' },
    { zohoField: 'Contact Name', workCentralField: 'name', required: true, description: 'Customer full name' },
    { zohoField: 'Company Name', workCentralField: 'company_name', required: false, description: 'Company or organization name' },
    { zohoField: 'Email', workCentralField: 'email', required: true, description: 'Primary email address' },
    { zohoField: 'Work Phone', workCentralField: 'phone', required: false, description: 'Business phone number' },
    { zohoField: 'Mobile', workCentralField: 'mobile', required: false, description: 'Mobile phone number' },
    { zohoField: 'Billing Address Street', workCentralField: 'address', required: false, description: 'Street address' },
    { zohoField: 'Billing Address City', workCentralField: 'city', required: false, description: 'City' },
    { zohoField: 'Billing Address State', workCentralField: 'state', required: false, description: 'State/Province' },
    { zohoField: 'Billing Address Zip', workCentralField: 'zip_code', required: false, description: 'ZIP/Postal code' },
    { zohoField: 'Billing Address Country', workCentralField: 'country', required: false, description: 'Country' },
    { zohoField: 'Tax Number', workCentralField: 'tax_number', required: false, description: 'Tax identification number' },
    { zohoField: 'Payment Terms', workCentralField: 'payment_terms', required: false, description: 'Default payment terms' },
    { zohoField: 'Currency Code', workCentralField: 'currency', required: false, description: 'Default currency', transform: (value) => value || 'NGN' },
    { zohoField: 'Status', workCentralField: 'status', required: false, description: 'Customer status', transform: (value) => value?.toLowerCase() || 'active' }
  ],
  validations: [
    { field: 'email', rule: 'email', message: 'Must be a valid email address' },
    { field: 'name', rule: 'required', message: 'Customer name is required' }
  ]
};

// Zoho Books Invoices mapping template
export const ZOHO_INVOICES_TEMPLATE: ZohoImportTemplate = {
  name: 'Zoho Books Invoices',
  description: 'Import invoice data from Zoho Books export',
  importType: 'invoices',
  dependencies: ['customers'],
  mappings: [
    { zohoField: 'Account ID', workCentralField: 'zoho_account_id', required: false, description: 'Zoho Account ID for workspace mastering' },
    { zohoField: 'Invoice#', workCentralField: 'invoice_number', required: true, description: 'Unique invoice number' },
    { zohoField: 'Customer Name', workCentralField: 'customer_name', required: true, description: 'Customer name for lookup' },
    { zohoField: 'Email', workCentralField: 'customer_email', required: false, description: 'Customer email for lookup' },
    { zohoField: 'Invoice Date', workCentralField: 'invoice_date', required: true, description: 'Invoice creation date', transform: (value) => new Date(value).toISOString().split('T')[0] },
    { zohoField: 'Due Date', workCentralField: 'due_date', required: false, description: 'Payment due date', transform: (value) => value ? new Date(value).toISOString().split('T')[0] : null },
    { zohoField: 'Sub Total', workCentralField: 'subtotal_amount', required: true, description: 'Invoice subtotal', transform: (value) => parseFloat(value?.toString().replace(/[^\d.-]/g, '') || '0') },
    { zohoField: 'Tax Total', workCentralField: 'tax_amount', required: false, description: 'Total tax amount', transform: (value) => parseFloat(value?.toString().replace(/[^\d.-]/g, '') || '0') },
    { zohoField: 'Total', workCentralField: 'total_amount', required: true, description: 'Invoice total amount', transform: (value) => parseFloat(value?.toString().replace(/[^\d.-]/g, '') || '0') },
    { zohoField: 'Balance', workCentralField: 'balance_amount', required: false, description: 'Outstanding balance', transform: (value) => parseFloat(value?.toString().replace(/[^\d.-]/g, '') || '0') },
    { zohoField: 'Status', workCentralField: 'status', required: false, description: 'Invoice status', transform: (value) => {
      const status = value?.toLowerCase();
      if (status?.includes('paid')) return 'paid';
      if (status?.includes('partial')) return 'partially_paid';
      if (status?.includes('overdue')) return 'overdue';
      if (status?.includes('sent')) return 'sent';
      return 'draft';
    }},
    { zohoField: 'Currency Code', workCentralField: 'currency', required: false, description: 'Invoice currency', transform: (value) => value || 'NGN' },
    { zohoField: 'Notes', workCentralField: 'notes', required: false, description: 'Invoice notes' },
    { zohoField: 'Terms & Conditions', workCentralField: 'terms', required: false, description: 'Invoice terms' }
  ],
  validations: [
    { field: 'invoice_number', rule: 'required', message: 'Invoice number is required' },
    { field: 'customer_name', rule: 'required', message: 'Customer name is required' },
    { field: 'total_amount', rule: 'number', message: 'Total amount must be a valid number' }
  ]
};

// Zoho Books Expenses mapping template
export const ZOHO_EXPENSES_TEMPLATE: ZohoImportTemplate = {
  name: 'Zoho Books Expenses',
  description: 'Import expense data from Zoho Books export',
  importType: 'expenses',
  mappings: [
    { zohoField: 'Account ID', workCentralField: 'zoho_account_id', required: false, description: 'Zoho Account ID for workspace mastering' },
    { zohoField: 'Expense#', workCentralField: 'reference_number', required: false, description: 'Expense reference number' },
    { zohoField: 'Date', workCentralField: 'expense_date', required: true, description: 'Expense date', transform: (value) => new Date(value).toISOString().split('T')[0] },
    { zohoField: 'Description', workCentralField: 'description', required: true, description: 'Expense description' },
    { zohoField: 'Amount', workCentralField: 'amount', required: true, description: 'Expense amount', transform: (value) => parseFloat(value?.toString().replace(/[^\d.-]/g, '') || '0') },
    { zohoField: 'Tax Amount', workCentralField: 'tax_amount', required: false, description: 'Tax amount', transform: (value) => parseFloat(value?.toString().replace(/[^\d.-]/g, '') || '0') },
    { zohoField: 'Category', workCentralField: 'category', required: false, description: 'Expense category' },
    { zohoField: 'Vendor Name', workCentralField: 'vendor_name', required: false, description: 'Vendor or supplier name' },
    { zohoField: 'Payment Mode', workCentralField: 'payment_method', required: false, description: 'Payment method', transform: (value) => {
      const mode = value?.toLowerCase();
      if (mode?.includes('cash')) return 'cash';
      if (mode?.includes('card') || mode?.includes('credit')) return 'credit_card';
      if (mode?.includes('bank') || mode?.includes('transfer')) return 'bank_transfer';
      if (mode?.includes('check')) return 'check';
      return 'other';
    }},
    { zohoField: 'Currency Code', workCentralField: 'currency', required: false, description: 'Expense currency', transform: (value) => value || 'NGN' },
    { zohoField: 'Status', workCentralField: 'approval_status', required: false, description: 'Approval status', transform: (value) => {
      const status = value?.toLowerCase();
      if (status?.includes('approved')) return 'approved';
      if (status?.includes('rejected')) return 'rejected';
      return 'pending';
    }},
    { zohoField: 'Notes', workCentralField: 'notes', required: false, description: 'Expense notes' }
  ],
  validations: [
    { field: 'description', rule: 'required', message: 'Expense description is required' },
    { field: 'amount', rule: 'number', message: 'Amount must be a valid number' },
    { field: 'expense_date', rule: 'date', message: 'Valid expense date is required' }
  ]
};

// Zoho Books Items mapping template
export const ZOHO_ITEMS_TEMPLATE: ZohoImportTemplate = {
  name: 'Zoho Books Items',
  description: 'Import product/service items from Zoho Books export',
  importType: 'items',
  mappings: [
    { zohoField: 'Item Name', workCentralField: 'name', required: true, description: 'Item name' },
    { zohoField: 'SKU', workCentralField: 'sku', required: false, description: 'Stock keeping unit' },
    { zohoField: 'Description', workCentralField: 'description', required: false, description: 'Item description' },
    { zohoField: 'Rate', workCentralField: 'unit_price', required: true, description: 'Unit price', transform: (value) => parseFloat(value?.toString().replace(/[^\d.-]/g, '') || '0') },
    { zohoField: 'Unit', workCentralField: 'unit', required: false, description: 'Unit of measurement' },
    { zohoField: 'Tax Rate', workCentralField: 'tax_rate', required: false, description: 'Tax rate percentage', transform: (value) => parseFloat(value?.toString().replace(/[^\d.-]/g, '') || '0') },
    { zohoField: 'Category', workCentralField: 'category', required: false, description: 'Item category' },
    { zohoField: 'Status', workCentralField: 'status', required: false, description: 'Item status', transform: (value) => value?.toLowerCase() === 'inactive' ? 'inactive' : 'active' }
  ],
  validations: [
    { field: 'name', rule: 'required', message: 'Item name is required' },
    { field: 'unit_price', rule: 'number', message: 'Unit price must be a valid number' }
  ]
};

// Zoho Books Payments mapping template
export const ZOHO_PAYMENTS_TEMPLATE: ZohoImportTemplate = {
  name: 'Zoho Books Payments',
  description: 'Import payment records from Zoho Books export',
  importType: 'payments',
  dependencies: ['invoices'],
  mappings: [
    { zohoField: 'Account ID', workCentralField: 'zoho_account_id', required: false, description: 'Zoho Account ID for workspace mastering' },
    { zohoField: 'Payment#', workCentralField: 'payment_number', required: false, description: 'Payment reference number' },
    { zohoField: 'Invoice#', workCentralField: 'invoice_number', required: true, description: 'Related invoice number' },
    { zohoField: 'Customer Name', workCentralField: 'customer_name', required: true, description: 'Customer name' },
    { zohoField: 'Date', workCentralField: 'payment_date', required: true, description: 'Payment date', transform: (value) => new Date(value).toISOString().split('T')[0] },
    { zohoField: 'Amount', workCentralField: 'amount', required: true, description: 'Payment amount', transform: (value) => parseFloat(value?.toString().replace(/[^\d.-]/g, '') || '0') },
    { zohoField: 'Payment Mode', workCentralField: 'payment_method', required: false, description: 'Payment method', transform: (value) => {
      const mode = value?.toLowerCase();
      if (mode?.includes('cash')) return 'cash';
      if (mode?.includes('card') || mode?.includes('credit')) return 'credit_card';
      if (mode?.includes('bank') || mode?.includes('transfer')) return 'bank_transfer';
      if (mode?.includes('check')) return 'check';
      return 'other';
    }},
    { zohoField: 'Reference#', workCentralField: 'reference_number', required: false, description: 'Payment reference' },
    { zohoField: 'Notes', workCentralField: 'notes', required: false, description: 'Payment notes' }
  ],
  validations: [
    { field: 'invoice_number', rule: 'required', message: 'Invoice number is required' },
    { field: 'amount', rule: 'number', message: 'Payment amount must be a valid number' }
  ]
};

// Export all templates
export const ZOHO_IMPORT_TEMPLATES = {
  customers: ZOHO_CUSTOMERS_TEMPLATE,
  invoices: ZOHO_INVOICES_TEMPLATE,
  expenses: ZOHO_EXPENSES_TEMPLATE,
  items: ZOHO_ITEMS_TEMPLATE,
  payments: ZOHO_PAYMENTS_TEMPLATE
};

// Helper function to detect Zoho CSV type
export function detectZohoImportType(headers: string[]): string | null {
  const headerSet = new Set(headers.map(h => h.toLowerCase()));
  
  if (headerSet.has('contact name') && (headerSet.has('company name') || headerSet.has('account id'))) {
    return 'customers';
  }
  
  if (headerSet.has('invoice#') && headerSet.has('customer name')) {
    return 'invoices';
  }
  
  if (headerSet.has('date') && headerSet.has('description') && headerSet.has('amount') && !headerSet.has('invoice#')) {
    return 'expenses';
  }
  
  if (headerSet.has('item name') && headerSet.has('rate')) {
    return 'items';
  }
  
  if (headerSet.has('payment#') && headerSet.has('invoice#')) {
    return 'payments';
  }
  
  return null;
}

// Auto-map Zoho fields to WorkCentral fields
export function autoMapZohoFields(headers: string[], importType: string): Record<string, string> {
  const template = ZOHO_IMPORT_TEMPLATES[importType as keyof typeof ZOHO_IMPORT_TEMPLATES];
  if (!template) return {};
  
  const mapping: Record<string, string> = {};
  
  headers.forEach(header => {
    const matchedMapping = template.mappings.find(m => 
      m.zohoField.toLowerCase() === header.toLowerCase() ||
      m.zohoField.toLowerCase().replace(/[^a-z]/g, '') === header.toLowerCase().replace(/[^a-z]/g, '')
    );
    
    if (matchedMapping) {
      mapping[header] = matchedMapping.workCentralField;
    }
  });
  
  return mapping;
}