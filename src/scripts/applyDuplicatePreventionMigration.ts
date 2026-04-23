// @ts-nocheck
/**
 * Apply duplicate prevention database migration
 * Run this script to apply the database constraints for preventing duplicate check-ins
 */
import { supabase } from '@/integrations/supabase/client';

const MIGRATION_SQL = `
-- Fix Item 2: Prevent Multiple Active Check-ins
-- Create unique constraints to prevent duplicate active visits for the same person

-- For the enhanced visitor system (visitor_visits table)
-- Prevents multiple active visits per visitor profile
CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_visit_per_person
  ON public.visitor_visits (visitor_profile_id)
  WHERE status IN ('checked_in', 'active');

-- For the legacy reception system (reception_visitors table)  
-- Create person_profile_id column if it doesn't exist for linking
ALTER TABLE public.reception_visitors 
ADD COLUMN IF NOT EXISTS person_profile_id UUID;

-- Add foreign key constraint for data integrity
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_reception_visitors_person_profile'
  ) THEN
    ALTER TABLE public.reception_visitors 
    ADD CONSTRAINT fk_reception_visitors_person_profile
    FOREIGN KEY (person_profile_id) REFERENCES public.person_profiles(id)
    ON DELETE SET NULL;
  END IF;
END $$;

-- Create unique constraint for legacy system
-- Note: Using email as fallback identifier since person_profile_id may be null for existing records
CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_reception_visitor_per_email
  ON public.reception_visitors (email)
  WHERE status = 'checked_in' AND email IS NOT NULL;

-- Create unique constraint using person_profile_id when available
CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_reception_visitor_per_person
  ON public.reception_visitors (person_profile_id)
  WHERE status = 'checked_in' AND person_profile_id IS NOT NULL;

-- For phone-based identification (alternative constraint)
CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_reception_visitor_per_phone
  ON public.reception_visitors (phone)
  WHERE status = 'checked_in' AND phone IS NOT NULL;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_reception_visitors_status 
  ON public.reception_visitors (status);
  
CREATE INDEX IF NOT EXISTS idx_visitor_visits_status 
  ON public.visitor_visits (status);

CREATE INDEX IF NOT EXISTS idx_visitor_visits_profile_status 
  ON public.visitor_visits (visitor_profile_id, status);

-- Add comment explaining the constraints
COMMENT ON INDEX uniq_active_visit_per_person IS 
'Prevents multiple active visits for the same visitor profile in enhanced system';

COMMENT ON INDEX uniq_active_reception_visitor_per_email IS 
'Prevents multiple active visits for the same email in legacy system';

COMMENT ON INDEX uniq_active_reception_visitor_per_person IS 
'Prevents multiple active visits for the same person in legacy system';
`;

export async function applyDuplicatePreventionMigration(): Promise<boolean> {
  try {
    console.log('Applying duplicate prevention migration...');
    
    const { data, error } = await supabase.rpc('execute_sql', {
      sql_statement: MIGRATION_SQL
    });

    if (error) {
      console.error('Migration failed:', error);
      return false;
    }

    console.log('Migration applied successfully:', data);
    return true;

  } catch (error) {
    console.error('Error applying migration:', error);
    return false;
  }
}

// Auto-run if this script is executed directly
if (typeof window !== 'undefined') {
  console.log('Migration script loaded. Call applyDuplicatePreventionMigration() to run.');
}