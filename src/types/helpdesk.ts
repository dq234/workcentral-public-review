
export interface HelpdeskCategory {
  id: string;
  name: string;
  description?: string;
}

export interface HelpdeskTicket {
  id: string;
  subject: string;
  description?: string;
  status: "open" | "closed" | "pending";
  priority: "high" | "medium" | "low";
  user_id: string;
  created_at?: string;
  updated_at?: string;
  category?: HelpdeskCategory;
}
