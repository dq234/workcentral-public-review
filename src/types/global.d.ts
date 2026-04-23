// Zoho SalesIQ global type definitions
declare global {
  interface Window {
    $zoho?: ZohoGlobal;
  }
}

interface ZohoGlobal {
  salesiq?: ZohoSalesIQ;
}

interface ZohoSalesIQ {
  floatwindow?: {
    visible: (action: 'show' | 'hide') => void;
  };
  visitor?: {
    email: (email: string) => void;
    name: (name: string) => void;
    contactnumber: (phone: string) => void;
    info: (key: string, value: string) => void;
  };
  ready?: () => void;
  chat?: ZohoChat;
  widgetcode?: string;
  values?: Record<string, unknown>;
}

interface ZohoChat {
  department: (dept: string) => void;
  start: () => void;
}

export {};
