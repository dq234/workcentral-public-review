import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Handles deep links like /book/:locationSlug/:resourceSlug
 * Resolves the resource by slug and redirects to /book?room=<uuid>
 * Preserves any additional query params (e.g., ?attendees=50)
 */
const ResourceBookingRedirect: React.FC = () => {
  const { locationSlug, resourceSlug } = useParams<{ locationSlug: string; resourceSlug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const resolveAndRedirect = async () => {
      if (!locationSlug || !resourceSlug) {
        navigate('/book');
        return;
      }

      try {
        // Normalize the slugs for matching
        const normalizedLocationSlug = locationSlug.toLowerCase().trim();
        const normalizedResourceSlug = resourceSlug.toLowerCase().trim().replace(/-/g, ' ');

        console.log('🔍 Resolving deep link:', { locationSlug: normalizedLocationSlug, resourceSlug: normalizedResourceSlug });

        // Query resources - use type assertion since schema may differ
        const { data: resourcesList, error: queryError } = await supabase
          .from('workspace_resources')
          .select('id, location_id, name, public_slug') as { data: Array<{ id: string; location_id: string | null; name: string | null; public_slug?: string | null }> | null; error: any };

        if (queryError) {
          console.error('Error querying resources:', queryError);
        }
        
        const resourcesBySlug = resourcesList || [];

        let matchedResource: { id: string } | null = null;

        if (resourcesBySlug.length > 0) {
          // First try: Match by public_slug if available
          matchedResource = resourcesBySlug.find((r) => {
            if (r.public_slug) {
              return r.public_slug.toLowerCase() === resourceSlug.toLowerCase();
            }
            return false;
          }) || null;

          // Second try: Match by location_id (exact or contains) AND resource name pattern
          if (!matchedResource) {
            matchedResource = resourcesBySlug.find((r) => {
              const locMatch = r.location_id?.toLowerCase() === normalizedLocationSlug ||
                               r.location_id?.toLowerCase().includes(normalizedLocationSlug) ||
                               normalizedLocationSlug.includes(r.location_id?.toLowerCase() || '');
              
              // Convert resource name to slug format for comparison
              const resourceNameSlug = r.name?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || '';
              const nameMatch = resourceNameSlug === resourceSlug.toLowerCase() ||
                               resourceNameSlug.includes(resourceSlug.toLowerCase()) ||
                               resourceSlug.toLowerCase().includes(resourceNameSlug) ||
                               (r.name?.toLowerCase().includes(normalizedResourceSlug) ?? false);
              
              return locMatch && nameMatch;
            }) || null;
          }

          // Final fallback: just match resource name
          if (!matchedResource) {
            matchedResource = resourcesBySlug.find((r) => {
              const resourceNameSlug = r.name?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || '';
              return resourceNameSlug === resourceSlug.toLowerCase() ||
                     (r.name?.toLowerCase().includes(normalizedResourceSlug) ?? false);
            }) || null;
          }
        }

        if (matchedResource) {
          console.log('✅ Resource matched:', matchedResource);
          
          // Build redirect URL preserving any additional query params
          const existingParams = new URLSearchParams(searchParams);
          existingParams.set('room', matchedResource.id);
          
          // Redirect to booking flow with room ID and preserved params
          navigate(`/book?${existingParams.toString()}`, { replace: true });
        } else {
          console.warn('⚠️ No resource found for:', { locationSlug, resourceSlug });
          setError('Resource not found');
        }
      } catch (err) {
        console.error('Error resolving resource:', err);
        setError('An error occurred while loading the resource');
      }
    };

    resolveAndRedirect();
  }, [locationSlug, resourceSlug, navigate, searchParams]);

  // Show error state with CTA
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center max-w-md">
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <span className="text-3xl">🔍</span>
            </div>
            <h1 className="text-2xl font-bold mb-2">Resource Not Found</h1>
            <p className="text-muted-foreground mb-6">
              We couldn't find the resource "{resourceSlug}" at "{locationSlug}". 
              It may have been moved or the link might be incorrect.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild>
              <Link to="/book">
                Browse All Spaces
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Home
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary mb-4" />
        <p className="text-muted-foreground">Loading your booking...</p>
      </div>
    </div>
  );
};

export default ResourceBookingRedirect;
