import React, { useState, useEffect } from 'react';
import { Search, Building2, Plus, AlertCircle, Users, Phone, Mail } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWorkspace } from '@/hooks/useWorkspace';
import { useKioskCompanies } from '@/hooks/useKioskCompanies';
import { useToast } from '@/components/ui/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { CompanySearchSkeleton } from '@/components/kiosk/SkeletonLoaders';

interface CompanySearchSelectorProps {
  selectedCompanyId: string | null;
  onCompanyChange: (companyId: string) => void;
  showDetails?: boolean;
  kioskMode?: boolean; // NEW: flag to use kiosk companies endpoint
}

interface NewCompanyRequest {
  visitor_name: string;
  company_name: string;
  contact_info?: string;
  status: 'pending' | 'approved' | 'rejected';
}

export const CompanySearchSelector: React.FC<CompanySearchSelectorProps> = ({
  selectedCompanyId,
  onCompanyChange,
  showDetails = true,
  kioskMode = false
}) => {
  // Use different data source based on mode
  const { workspaces: authenticatedWorkspaces, isLoading: isLoadingAuth } = useWorkspace();
  const { data: kioskWorkspaces, isLoading: isLoadingKiosk } = useKioskCompanies();
  
  const workspaces = kioskMode ? kioskWorkspaces : authenticatedWorkspaces;
  const isLoading = kioskMode ? isLoadingKiosk : isLoadingAuth;
  
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredWorkspaces, setFilteredWorkspaces] = useState(workspaces || []);
  const [showNewCompanyForm, setShowNewCompanyForm] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const selectedCompany = workspaces?.find(w => w.id === selectedCompanyId);

  useEffect(() => {
    if (!workspaces) return;
    
    if (!searchTerm) {
      setFilteredWorkspaces(workspaces);
    } else {
      const filtered = workspaces.filter(workspace =>
        workspace.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        workspace.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredWorkspaces(filtered);
    }
  }, [searchTerm, workspaces]);

  const handleCompanySelect = (companyId: string) => {
    onCompanyChange(companyId);
    setSearchTerm('');
  };

  const handleNewCompanyRequest = async () => {
    if (!newCompanyName.trim() || !visitorName.trim()) {
      toast({
        title: "Missing Information",
        description: "Please provide your name and the company name.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmittingRequest(true);
    try {
      // In a real implementation, this would save to a database table
      // For now, we'll just show a success message
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

      toast({
        title: "Request Submitted",
        description: "Your request to add this company has been sent to the front desk. They will verify and add it shortly.",
        variant: "default"
      });

      // Reset form
      setNewCompanyName('');
      setVisitorName('');
      setContactInfo('');
      setShowNewCompanyForm(false);
    } catch (error) {
      toast({
        title: "Request Failed",
        description: "Failed to submit your request. Please try again or contact the front desk.",
        variant: "destructive"
      });
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  if (isLoading) {
    return <CompanySearchSkeleton />;
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Search for the company/client you're visiting
        </label>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Type company name to search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-12 text-base"
          />
        </div>
      </div>

      {/* Search Results */}
      <AnimatePresence>
        {searchTerm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            {filteredWorkspaces.length > 0 ? (
              <div className="max-h-60 overflow-y-auto space-y-2">
                {filteredWorkspaces.map((workspace) => (
                  <motion.div
                    key={workspace.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card 
                      className="cursor-pointer hover:shadow-md transition-all duration-200 bg-background/60 backdrop-blur-sm border-border/50 hover:border-primary/30"
                      onClick={() => handleCompanySelect(workspace.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-foreground">{workspace.name}</h4>
                            {workspace.description && (
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {workspace.description}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className="text-xs">
                              Client since {new Date(workspace.created_at).getFullYear()}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8 space-y-4"
              >
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
                <div>
                  <p className="text-foreground font-medium">Company not found</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Can't find "{searchTerm}"? Request to add it to our directory.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setNewCompanyName(searchTerm);
                      setShowNewCompanyForm(true);
                    }}
                    className="space-x-2"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Request to Add Company</span>
                  </Button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Company Request Form */}
      <AnimatePresence>
        {showNewCompanyForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6"
          >
            <Card className="bg-amber-50 border-amber-200">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <AlertCircle className="h-5 w-5 text-amber-600" />
                  <h4 className="font-medium text-amber-900">Request New Company</h4>
                </div>
                
                <p className="text-sm text-amber-800 mb-4">
                  The front desk will verify and add this company to our directory for future visits.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-amber-900 mb-1">
                      Your Name *
                    </label>
                    <Input
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      placeholder="Enter your full name"
                      className="bg-white border-amber-200 focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-amber-900 mb-1">
                      Company Name *
                    </label>
                    <Input
                      value={newCompanyName}
                      onChange={(e) => setNewCompanyName(e.target.value)}
                      placeholder="Enter the exact company name"
                      className="bg-white border-amber-200 focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-amber-900 mb-1">
                      Contact Information (Optional)
                    </label>
                    <Input
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="Phone, email, or other contact details"
                      className="bg-white border-amber-200 focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <Button
                    onClick={handleNewCompanyRequest}
                    disabled={isSubmittingRequest}
                    className="bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    {isSubmittingRequest ? 'Submitting...' : 'Submit Request'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowNewCompanyForm(false)}
                    className="border-amber-300 text-amber-700 hover:bg-amber-50"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Company Details */}
      {showDetails && selectedCompany && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4"
        >
          <Card className="bg-emerald-50 border-emerald-200">
            <CardContent className="p-4">
              <h3 className="font-semibold text-emerald-900 mb-3 flex items-center space-x-2">
                <Building2 className="h-5 w-5" />
                <span>{selectedCompany.name}</span>
              </h3>
              <div className="space-y-2 text-sm text-emerald-800">
                {selectedCompany.description && (
                  <p>{selectedCompany.description}</p>
                )}
                
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 flex-shrink-0" />
                  <span>Client since {new Date(selectedCompany.created_at).getFullYear()}</span>
                </div>

                <div className="mt-3">
                  <div className="text-xs font-medium text-emerald-700 mb-2">Services:</div>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 text-xs">
                      Workspace Solutions
                    </Badge>
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 text-xs">
                      Meeting Rooms
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};