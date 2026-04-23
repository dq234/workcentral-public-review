
-- Insert default billing plans with proper UUIDs
INSERT INTO public.billing_plans (id, name, description, price, billing_period, features, is_active)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440001', 'Free Trial', 'Limited access to basic features - 1 month duration', 0, 'monthly', '["Basic CRM (5 contacts)", "1 Workspace", "Email Support"]'::jsonb, true),
  ('550e8400-e29b-41d4-a716-446655440002', 'Starter', 'Perfect for small businesses', 29.99, 'monthly', '["Full CRM (100 contacts)", "3 Workspaces", "Basic Analytics", "Email Support", "Digital Tools Access"]'::jsonb, true),
  ('550e8400-e29b-41d4-a716-446655440003', 'Professional', 'Advanced features for growing teams', 79.99, 'monthly', '["Unlimited CRM", "10 Workspaces", "Advanced Analytics", "Priority Support", "All Digital Tools", "API Access"]'::jsonb, true),
  ('550e8400-e29b-41d4-a716-446655440004', 'Enterprise', 'Complete solution for large organizations', 199.99, 'monthly', '["Unlimited Everything", "Custom Workspaces", "Advanced Analytics", "24/7 Support", "All Digital Tools", "API Access", "Custom Integrations"]'::jsonb, true)
ON CONFLICT (id) DO NOTHING;

-- Update the free trial assignment function to use proper UUID
CREATE OR REPLACE FUNCTION assign_free_trial_subscription()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if user already has a subscription
  IF NOT EXISTS (SELECT 1 FROM public.user_subscriptions WHERE user_id = NEW.id) THEN
    INSERT INTO public.user_subscriptions (
      user_id,
      billing_plan_id,
      status,
      current_period_start,
      current_period_end
    ) VALUES (
      NEW.id,
      '550e8400-e29b-41d4-a716-446655440001', -- Free Trial UUID
      'active',
      now(),
      now() + interval '30 days'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
