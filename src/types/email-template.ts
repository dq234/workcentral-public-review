
export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  status: "active" | "inactive" | "draft";
  variables?: Record<string, string>;
  created_at?: string;
  updated_at?: string;
}
