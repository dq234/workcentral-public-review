import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { OfficeSuiteImageManager } from '@/components/workspace/OfficeSuiteImageManager';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface WorkspaceLocation {
  id: string;
  name: string;
  address: string;
  slug?: string;
}

interface OfficeSuite {
  id: string;
  suite_number: string;
  workspace_location_id: string;
  location_name: string;
}

// Map workspace_resources slug-based location_id → workspace_locations UUID
const LOCATION_SLUG_MAP: Record<string, string> = {
  'alaka-estate': '550e8400-e29b-41d4-a716-446655440001',
  'ogunlana': '550e8400-e29b-41d4-a716-446655440002',
  'ilupeju': '550e8400-e29b-41d4-a716-446655440003',
};

// Sentinel values used ONLY in the UI Select component — never leave this layer
const UI_SENTINEL = {
  CLEAR_SUITE: '__CLEAR_SUITE__',
} as const;

/** Validate that a string is a plausible UUID v4 */
const isValidUUID = (val: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

export const SuperAdminImageGalleryManager: React.FC = () => {
  const [workspaceLocations, setWorkspaceLocations] = useState<WorkspaceLocation[]>([]);
  const [officeSuites, setOfficeSuites] = useState<OfficeSuite[]>([]);
  // Typed as string | null — never a sentinel string
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [selectedOfficeSuiteId, setSelectedOfficeSuiteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedLocationId) {
      loadOfficeSuites(selectedLocationId);
    } else {
      setOfficeSuites([]);
    }
    setSelectedOfficeSuiteId(null);
  }, [selectedLocationId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const { data: locations, error: locationsError } = await supabase
        .from('workspace_locations')
        .select('id, name, address')
        .order('name');

      if (locationsError) {
        console.error('Error loading locations:', locationsError);
        return;
      }
      setWorkspaceLocations(locations || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOfficeSuites = async (locationId: string) => {
    try {
      // Find the slug key that maps to this UUID
      const matchingSlug = Object.entries(LOCATION_SLUG_MAP).find(
        ([, uuid]) => uuid === locationId
      )?.[0];

      // Also try office_suites (legacy) as fallback
      const [resourcesResult, legacyResult] = await Promise.all([
        matchingSlug
          ? supabase
              .from('workspace_resources')
              .select('id, name, location_id, service_category')
              .eq('location_id', matchingSlug)
              .eq('service_category', 'private-office')
              .order('name')
          : Promise.resolve({ data: [], error: null }),
        supabase
          .from('office_suites')
          .select('id, suite_number, location_id, location_name')
          .eq('location_id', locationId)
          .order('suite_number'),
      ]);

      // Merge: prefer workspace_resources (canonical), fall back to office_suites
      const fromResources = (resourcesResult.data || []).map((r: any) => ({
        id: r.id,
        suite_number: r.name, // e.g. "Suite 105"
        workspace_location_id: locationId,
        location_name: '',
      }));

      const fromLegacy = (legacyResult.data || []).map((s: any) => ({
        id: s.id,
        suite_number: s.suite_number,
        workspace_location_id: s.location_id,
        location_name: s.location_name || 'Unknown',
      }));

      // Deduplicate by suite_number, preferring workspace_resources
      const seen = new Set<string>();
      const merged: OfficeSuite[] = [];
      for (const suite of [...fromResources, ...fromLegacy]) {
        const key = suite.suite_number.replace(/\s+/g, '').toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(suite);
        }
      }

      // Find location name for display
      const locName = workspaceLocations.find(l => l.id === locationId)?.name || 'Unknown';
      merged.forEach(s => { s.location_name = locName; });

      setOfficeSuites(merged);
    } catch (error) {
      console.error('Error loading office suites:', error);
    }
  };

  /** Map UI Select value → typed state. Sentinels stay in the UI layer. */
  const handleLocationChange = (value: string) => {
    if (isValidUUID(value)) {
      setSelectedLocationId(value);
    } else {
      // Unknown value — treat as deselect
      setSelectedLocationId(null);
    }
  };

  const handleSuiteChange = (value: string) => {
    if (value === UI_SENTINEL.CLEAR_SUITE) {
      setSelectedOfficeSuiteId(null);
    } else if (isValidUUID(value)) {
      setSelectedOfficeSuiteId(value);
    } else {
      setSelectedOfficeSuiteId(null);
    }
  };

  // Derive what the ImageManager receives — only UUIDs or undefined
  const managerOfficeSuiteId = selectedOfficeSuiteId ?? undefined;
  const managerLocationId = !selectedOfficeSuiteId ? (selectedLocationId ?? undefined) : undefined;

  // Determine the current management mode label
  const selectedLocationName = workspaceLocations.find(l => l.id === selectedLocationId)?.name;
  const selectedSuiteName = officeSuites.find(s => s.id === selectedOfficeSuiteId)?.suite_number;

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Image Gallery Management</h1>
        <p className="text-muted-foreground">
          Manage images for workspace locations and office suites
        </p>
      </div>

      {/* Location and Suite Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Select Location & Office Suite
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="location-select">Workspace Location</Label>
              <Select
                value={selectedLocationId ?? ''}
                onValueChange={handleLocationChange}
              >
                <SelectTrigger id="location-select">
                  <SelectValue placeholder="Select a workspace location" />
                </SelectTrigger>
                <SelectContent>
                  {workspaceLocations.map((location) => (
                    <SelectItem key={location.id} value={location.id}>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <div>
                          <div className="font-medium">{location.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {location.address}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedLocationId && (
              <div>
                <Label htmlFor="suite-select">Office Suite (Optional)</Label>
                <Select
                  value={selectedOfficeSuiteId ?? UI_SENTINEL.CLEAR_SUITE}
                  onValueChange={handleSuiteChange}
                >
                  <SelectTrigger id="suite-select">
                    <SelectValue placeholder="Location Images Only" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={UI_SENTINEL.CLEAR_SUITE}>Location Images Only</SelectItem>
                    {officeSuites.map((suite) => (
                      <SelectItem key={suite.id} value={suite.id}>
                        Suite {suite.suite_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Mode indicator */}
          {selectedLocationId && (
            <div className="flex items-center gap-2 pt-2">
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Managing:{' '}
                <Badge variant="secondary" className="ml-1">
                  {selectedOfficeSuiteId
                    ? `Suite ${selectedSuiteName} Images`
                    : `${selectedLocationName} Location Images`}
                </Badge>
              </span>
            </div>
          )}

          {!selectedLocationId && (
            <div className="text-center py-8 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Select a workspace location to manage images</p>
              <p className="text-sm">You can manage images for the entire location or specific office suites</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Image Manager — only rendered when a valid location is selected */}
      {selectedLocationId && (
        <OfficeSuiteImageManager
          officeSuiteId={managerOfficeSuiteId}
          workspaceLocationId={managerLocationId}
          onImageAdded={() => {
            console.log('Image added successfully');
          }}
        />
      )}
    </div>
  );
};
