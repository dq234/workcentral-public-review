
import React, { useEffect, useState } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { fetchCandidates, deleteCandidate } from "../../services";
import { Candidate } from "../../types/recruitmentTypes";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MoreHorizontal, Pencil, Trash2, Eye } from "lucide-react";
import CandidateForm from "./CandidateForm";

const CandidatesList: React.FC = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCandidates, setFilteredCandidates] = useState<Candidate[]>([]);
  
  const loadCandidates = async () => {
    setIsLoading(true);
    try {
      const data = await fetchCandidates();
      setCandidates(data);
      setFilteredCandidates(data);
    } catch (error) {
      console.error('Error loading candidates:', error);
      toast.error('Failed to load candidates');
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    loadCandidates();
  }, []);
  
  useEffect(() => {
    if (candidates && candidates.length > 0) {
      if (searchQuery) {
        const lowercaseQuery = searchQuery.toLowerCase();
        const filtered = candidates.filter(candidate => 
          candidate.first_name.toLowerCase().includes(lowercaseQuery) ||
          candidate.last_name.toLowerCase().includes(lowercaseQuery) ||
          candidate.email.toLowerCase().includes(lowercaseQuery) ||
          (candidate.skills && candidate.skills.some(skill => 
            skill.toLowerCase().includes(lowercaseQuery)
          ))
        );
        setFilteredCandidates(filtered);
      } else {
        setFilteredCandidates(candidates);
      }
    }
  }, [searchQuery, candidates]);
  
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this candidate?')) return;
    
    try {
      await deleteCandidate(id);
      toast.success('Candidate deleted successfully');
      loadCandidates(); // Reload the list
    } catch (error) {
      console.error('Error deleting candidate:', error);
      toast.error('Failed to delete candidate');
    }
  };
  
  const handleEditSuccess = () => {
    setIsEditDialogOpen(false);
    loadCandidates(); // Reload the list
  };
  
  const handleViewCandidate = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setIsViewDialogOpen(true);
  };
  
  const handleEditCandidate = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setIsEditDialogOpen(true);
  };
  
  const getStatusBadge = (status: Candidate['status']) => {
    switch (status) {
      case 'new':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">New</Badge>;
      case 'screening':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Screening</Badge>;
      case 'interview':
        return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Interview</Badge>;
      case 'offer':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Offer</Badge>;
      case 'hired':
        return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Hired</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Candidates</CardTitle>
          <div className="flex items-center gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search candidates..."
                className="pl-3 pr-10 py-2 border rounded-md w-[250px] focus:outline-none focus:ring-2 focus:ring-primary/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button 
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => setSearchQuery("")}
                >
                  ×
                </button>
              )}
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button>Add Candidate</Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl">
                <CandidateForm 
                  onSuccess={() => {
                    loadCandidates();
                    toast.success('Candidate added successfully');
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center p-8">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : filteredCandidates && filteredCandidates.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery ? 'No candidates match your search criteria.' : 'No candidates found. Add your first candidate to get started.'}
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Skills</TableHead>
                    <TableHead className="w-[80px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCandidates && filteredCandidates.map((candidate) => (
                    <TableRow key={candidate.id}>
                      <TableCell className="font-medium">
                        {candidate.first_name} {candidate.last_name}
                      </TableCell>
                      <TableCell>{candidate.email}</TableCell>
                      <TableCell>{getStatusBadge(candidate.status)}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {candidate.skills && candidate.skills.length > 0 ? (
                            candidate.skills.slice(0, 3).map((skill, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-muted-foreground text-sm">No skills listed</span>
                          )}
                          {candidate.skills && candidate.skills.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{candidate.skills.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewCandidate(candidate)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditCandidate(candidate)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDelete(candidate.id)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl">
          {selectedCandidate && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>
                  {selectedCandidate.first_name} {selectedCandidate.last_name}
                </CardTitle>
                {getStatusBadge(selectedCandidate.status)}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground">Email</h4>
                    <p>{selectedCandidate.email}</p>
                  </div>
                  {selectedCandidate.phone && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Phone</h4>
                      <p>{selectedCandidate.phone}</p>
                    </div>
                  )}
                  {selectedCandidate.education && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Education</h4>
                      <p>{selectedCandidate.education}</p>
                    </div>
                  )}
                  {selectedCandidate.experience_years !== undefined && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Years of Experience</h4>
                      <p>{selectedCandidate.experience_years}</p>
                    </div>
                  )}
                  {selectedCandidate.source && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Source</h4>
                      <p>{selectedCandidate.source}</p>
                    </div>
                  )}
                </div>
                
                {selectedCandidate.skills && selectedCandidate.skills.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Skills</h4>
                    <div className="flex flex-wrap gap-1">
                      {selectedCandidate.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {selectedCandidate.resume_url && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Resume</h4>
                    <a 
                      href={selectedCandidate.resume_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      View Resume
                    </a>
                  </div>
                )}
                
                {selectedCandidate.cover_letter_url && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Cover Letter</h4>
                    <a 
                      href={selectedCandidate.cover_letter_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      View Cover Letter
                    </a>
                  </div>
                )}
                
                {selectedCandidate.notes && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Notes</h4>
                    <p className="text-sm whitespace-pre-line">{selectedCandidate.notes}</p>
                  </div>
                )}
                
                <div className="flex justify-between text-xs text-muted-foreground pt-4 border-t">
                  <p>
                    Created: {new Date(selectedCandidate.created_at).toLocaleDateString()}
                  </p>
                  <p>
                    Updated: {new Date(selectedCandidate.updated_at).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-3xl">
          {selectedCandidate && (
            <CandidateForm 
              initialData={selectedCandidate}
              onSuccess={handleEditSuccess}
              onCancel={() => setIsEditDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CandidatesList;
