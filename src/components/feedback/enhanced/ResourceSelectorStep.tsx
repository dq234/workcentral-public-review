import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import {
  Building2,
  MapPin,
  Users,
  DoorOpen,
  Briefcase,
  GraduationCap,
  ArrowRight,
  Search,
  Loader2
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ResourceSelectorStepProps {
  serviceType: string;
  locationId: string;
  onResourceSelect: (resourceId: string, resourceName: string, resourceMetadata: any) => void;
  onSkip?: () => void;
}

interface Resource {
  id: string;
  name: string;
  type: string;
  metadata: any;
}

export const ResourceSelectorStep: React.FC<ResourceSelectorStepProps> = ({
  serviceType,
  locationId,
  onResourceSelect,
  onSkip
}) => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [manualEntry, setManualEntry] = useState('');
  const [showManualEntry, setShowManualEntry] = useState(false);

  useEffect(() => {
    fetchResources();
  }, [serviceType, locationId]);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const resourceData = await getResourcesByServiceType(serviceType, locationId);
      setResources(resourceData);
    } catch (error) {
      console.error('Error fetching resources:', error);
      toast.error('Could not load resources');
    } finally {
      setLoading(false);
    }
  };

  const getResourcesByServiceType = async (service: string, location: string): Promise<Resource[]> => {
    const resources: Resource[] = [];

    try {
      switch (service) {
        case 'training_services':
        case 'meeting_rooms': {
          // Fetch meeting/training rooms from workspace_services
          const { data: rooms } = await supabase
            .from('meeting_rooms')
            .select('*')
            .eq('location_id', location)
            .eq('status', 'available');

          if (rooms) {
            resources.push(...rooms.map(room => ({
              id: room.id,
              name: room.room_name || `Room ${room.id.substring(0, 8)}`,
              type: 'room',
              metadata: {
                capacity: room.capacity,
                amenities: room.amenities,
                equipment: room.equipment || [],
                hourly_rate: room.hourly_rate
              }
            })));
          }
          break;
        }

        case 'private_office':
        case 'workspace_booking': {
          // Fetch office suites
          const { data: suites } = await supabase
            .from('office_suites')
            .select('*')
            .eq('location_id', location)
            .eq('status', 'available');

          if (suites) {
            resources.push(...suites.map(suite => ({
              id: suite.id,
              name: `Suite ${suite.suite_number}`,
              type: 'office_suite',
              metadata: {
                size: suite.size_sqft ? `${suite.size_sqft} sqft` : 'N/A',
                capacity: suite.capacity,
                floor: suite.suite_number?.split('-')[0] || 'N/A',
                amenities: suite.amenities
              }
            })));
          }

          // Fetch coworking spaces
          const { data: coworking } = await supabase
            .from('coworking_spaces')
            .select('*')
            .eq('location_id', location)
            .eq('status', 'available');

          if (coworking) {
            resources.push(...coworking.map(space => ({
              id: space.id,
              name: space.location_name || `Coworking Space ${space.id.substring(0, 8)}`,
              type: 'coworking_space',
              metadata: {
                capacity: 20, // Default capacity as it's not in the table
                amenities: space.amenities,
                daily_rate: space.daily_rate,
                monthly_rate: space.monthly_rate
              }
            })));
          }
          break;
        }

        case 'recruitment_services': {
          // For recruitment, we'll show manual entry for position hired
          setShowManualEntry(true);
          break;
        }

        default:
          setShowManualEntry(true);
          break;
      }
    } catch (error) {
      console.error('Error fetching resources:', error);
    }

    return resources;
  };

  const handleResourceSelect = (resource: Resource) => {
    onResourceSelect(resource.id, resource.name, resource.metadata);
  };

  const handleManualSubmit = () => {
    if (!manualEntry.trim()) {
      toast.error('Please enter the resource name');
      return;
    }

    onResourceSelect(
      `manual-${Date.now()}`,
      manualEntry,
      { manual_entry: true, service_type: serviceType }
    );
  };

  const filteredResources = resources.filter(resource =>
    resource.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'room': return GraduationCap;
      case 'office_suite': return Briefcase;
      case 'coworking_space': return Building2;
      default: return DoorOpen;
    }
  };

  const getServiceTitle = () => {
    const titles: Record<string, string> = {
      'training_services': 'training room',
      'meeting_rooms': 'meeting room',
      'private_office': 'office or workspace',
      'workspace_booking': 'workspace',
      'recruitment_services': 'position hired',
      'virtual_office': 'virtual office package',
      'business_formation': 'service package'
    };
    return titles[serviceType] || 'resource';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading available resources...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-3">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-600 mb-4"
        >
          <DoorOpen className="w-8 h-8 text-white" />
        </motion.div>
        
        <h2 className="heading-3 text-foreground">Which resource did you use?</h2>
        <p className="body-large text-muted-foreground max-w-lg mx-auto">
          Select the specific {getServiceTitle()} to help us provide better feedback
        </p>
      </div>

      {showManualEntry || resources.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="manual-resource">
              Please specify the {getServiceTitle()} you used
            </Label>
            <Input
              id="manual-resource"
              value={manualEntry}
              onChange={(e) => setManualEntry(e.target.value)}
              placeholder={`e.g., Knowledge Room, Suite 301, Sales Manager, etc.`}
              className="premium-input"
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleManualSubmit}
              className="flex-1"
              size="lg"
            >
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            {onSkip && (
              <Button
                onClick={onSkip}
                variant="outline"
                size="lg"
              >
                Skip
              </Button>
            )}
          </div>

          <p className="text-xs text-center text-muted-foreground">
            This helps us understand which specific resource needs improvements
          </p>
        </motion.div>
      ) : (
        <>
          {resources.length > 5 && (
            <div className="max-w-md mx-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search resources..."
                  className="pl-10"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl mx-auto">
            {filteredResources.map((resource, index) => {
              const IconComponent = getResourceIcon(resource.type);
              
              return (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    className="p-4 hover:shadow-lg transition-all cursor-pointer border-2 hover:border-primary group"
                    onClick={() => handleResourceSelect(resource)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                        <IconComponent className="w-6 h-6 text-primary" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground mb-1">
                          {resource.name}
                        </h3>
                        {resource.metadata.capacity && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Users className="w-3 h-3" />
                            <span>Capacity: {resource.metadata.capacity}</span>
                          </div>
                        )}
                        {resource.metadata.floor && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            <span>Floor: {resource.metadata.floor}</span>
                          </div>
                        )}
                      </div>

                      <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <div className="text-center space-y-2">
            <Button
              variant="ghost"
              onClick={() => setShowManualEntry(true)}
              className="text-sm"
            >
              Don't see your resource? Enter manually
            </Button>
            {onSkip && (
              <div>
                <Button
                  onClick={onSkip}
                  variant="link"
                  className="text-xs text-muted-foreground"
                >
                  Skip this step
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
