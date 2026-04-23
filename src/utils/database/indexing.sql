
-- Critical Database Indexes for Performance Optimization
-- Run these commands in your Supabase SQL editor

-- User and Profile indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_profiles_user_id ON profiles(id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_profiles_workspace_id ON profiles(workspace_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_profiles_email ON profiles(email);

-- Workspace indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_workspaces_created_by ON workspaces(created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_workspace_members_user_workspace ON workspace_members(user_id, workspace_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_workspace_members_role ON workspace_members(role);

-- Analytics and tracking indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_visitor_sessions_visitor_id ON visitor_sessions(visitor_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_visitor_sessions_created_at ON visitor_sessions(created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_visitor_events_visitor_session ON visitor_events(visitor_id, session_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_visitor_events_created_at ON visitor_events(created_at);

-- Performance metrics indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_performance_metrics_workspace_recorded ON performance_metrics(workspace_id, recorded_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_performance_metrics_type_name ON performance_metrics(metric_type, metric_name);

-- Chat and messaging indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_chat_conversations_visitor_id ON chat_conversations(visitor_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_chat_messages_session_created ON chat_messages(session_id, created_at);

-- Activity logs indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_real_time_activities_user_created ON real_time_activities(user_id, created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_workspace_activity_logs_workspace_created ON workspace_activity_logs(workspace_id, created_at);

-- Notifications indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_user_created ON notifications(user_id, created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_read_status ON notifications(is_read, created_at);

-- System events indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_system_events_type_created ON system_events(event_type, created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_system_events_severity ON system_events(severity);

-- Critical performance indexes for high-traffic tables
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_visitor_sessions_workspace_active ON visitor_sessions(workspace_id, is_active) WHERE is_active = true;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_analytics_events_workspace_created ON analytics_events(workspace_id, created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_unified_person_profiles_workspace_email ON unified_person_profiles(workspace_id, email);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_finance_invoices_workspace_status ON finance_invoices(workspace_id, status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_project_tasks_workspace_status ON project_tasks(workspace_id, status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_contacts_workspace_email ON contacts(workspace_id, email);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_leads_workspace_status ON sales_leads(workspace_id, status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_deals_workspace_stage ON sales_deals(workspace_id, stage_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_support_tickets_workspace_status ON support_tickets(workspace_id, status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_workspace_members_user_workspace ON workspace_members(user_id, workspace_id);
