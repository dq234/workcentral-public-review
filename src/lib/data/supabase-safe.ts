/**
 * Safe Supabase query wrappers that never throw.
 * Returns structured results with optional error messages.
 */

interface SafeSelectResult<T> {
  data: T[];
  error?: string;
}

interface SafeSingleResult<T> {
  data: T | null;
  error?: string;
}

/**
 * Safely execute a Supabase select query that returns multiple rows.
 * Never throws - returns empty array on error with error message.
 */
export async function safeSelect<T>(
  promise: Promise<{ data: T[] | null; error: { message: string } | null }>
): Promise<SafeSelectResult<T>> {
  try {
    const { data, error } = await promise;
    
    if (error) {
      return { data: [], error: error.message };
    }
    
    return { data: data || [] };
  } catch (err) {
    const errorMessage = err instanceof Error 
      ? err.message 
      : 'Failed to fetch data';
    return { data: [], error: errorMessage };
  }
}

/**
 * Safely execute a Supabase query that returns a single row.
 * Never throws - returns null on error with error message.
 * Uses maybeSingle() semantics - no error if no row found.
 */
export async function safeSingle<T>(
  promise: Promise<{ data: T | null; error: { message: string } | null }>
): Promise<SafeSingleResult<T>> {
  try {
    const { data, error } = await promise;
    
    if (error) {
      return { data: null, error: error.message };
    }
    
    return { data };
  } catch (err) {
    const errorMessage = err instanceof Error 
      ? err.message 
      : 'Failed to fetch data';
    return { data: null, error: errorMessage };
  }
}

/**
 * Safely execute a Supabase insert/update/delete mutation.
 * Never throws - returns success flag with optional error.
 */
export async function safeMutate<T>(
  promise: Promise<{ data: T | null; error: { message: string } | null }>
): Promise<{ success: boolean; data: T | null; error?: string }> {
  try {
    const { data, error } = await promise;
    
    if (error) {
      return { success: false, data: null, error: error.message };
    }
    
    return { success: true, data };
  } catch (err) {
    const errorMessage = err instanceof Error 
      ? err.message 
      : 'Operation failed';
    return { success: false, data: null, error: errorMessage };
  }
}

/**
 * Helper to extract workspace_id requirement check.
 * Returns an error message if workspace is missing, otherwise null.
 */
export function requireWorkspace(workspaceId: string | null | undefined): string | null {
  if (!workspaceId) {
    return 'No workspace selected. Please select a workspace to continue.';
  }
  return null;
}
