
export type CompanyMember = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  department: string | null;
  position: string | null;
  company_role: string | null;
};

export type Invite = {
  id: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
  expires_at: string;
};

export type BusinessHours = {
  [key: string]: {
    start: string;
    end: string;
  };
};

export type Company = {
  id: string;
  name: string;
  logo_url: string | null;
  website: string | null;
  industry: string | null;
  size: string | null;
  address: string | null;
  phone: string | null;
  timezone: string;
  business_hours: BusinessHours;
  settings: Record<string, any>;
  created_at: string | null;
  updated_at: string | null;
};
