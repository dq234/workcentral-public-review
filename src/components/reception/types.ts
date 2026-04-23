
export interface LocationStats {
  total_visitors: number;
  checked_in: number;
  checked_out: number;
  by_visitor_type: Record<string, number>;
}

export interface CompanyHost {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  workspace_id: string;
  role?: string;
  department?: string;
}
