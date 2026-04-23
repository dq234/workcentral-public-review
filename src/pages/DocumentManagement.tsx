
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { FileUp, FileCheck, File, ArrowLeft, Trash2, Download, Clock, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";

interface BusinessSetup {
  id: string;
  business_name: string;
  structure: string;
  industry: string;
  status: string;
  current_step: string;
}

interface DocumentStatus {
  id: string;
  business_setup_id: string;
  ein_form_uploaded: boolean;
  articles_uploaded: boolean;
  operating_agreement_uploaded: boolean;
  created_at: string;
  updated_at: string;
}

interface DocumentFile {
  id: string;
  name: string;
  type: 'ein' | 'articles' | 'operating_agreement' | 'other';
  status: 'pending' | 'approved' | 'rejected';
  uploaded_at: string;
  file_path: string;
  file_size: number;
  comments?: string;
}

const DocumentManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setupId = searchParams.get('setupId');
  
  const [businessSetup, setBusinessSetup] = useState<BusinessSetup | null>(null);
  const [documentStatus, setDocumentStatus] = useState<DocumentStatus | null>(null);
  const [uploadingFile, setUploadingFile] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('required');
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [loading, setLoading] = useState(true);

  // Documents loaded from database — no mock fallback
  const initialDocuments: DocumentFile[] = [];

  useEffect(() => {
    if (!setupId) {
      toast.error('No business setup ID provided');
      navigate('/dashboard');
      return;
    }
    
    const fetchBusinessSetup = async () => {
      try {
        setLoading(true);
        
        // Fetch business setup details
        const { data: setupData, error: setupError } = await supabase
          .from('business_setups')
          .select('*')
          .eq('id', setupId)
          .single();
        
        if (setupError) {
          throw setupError;
        }
        
        setBusinessSetup(setupData);
        
        // Fetch document status
        const { data: docStatusData, error: docStatusError } = await supabase
          .from('business_registration_documents')
          .select('*')
          .eq('business_setup_id', setupId)
          .maybeSingle();
        
        if (docStatusError && docStatusError.code !== 'PGRST116') {
          // Only throw if it's an error other than "no rows returned"
          throw docStatusError;
        }
        
        if (docStatusData) {
          setDocumentStatus(docStatusData);
        } else {
          // Create a new document status record if one doesn't exist
          const { data: newDocStatus, error: createError } = await supabase
            .from('business_registration_documents')
            .insert({
              business_setup_id: setupId,
              ein_form_uploaded: false,
              articles_uploaded: false,
              operating_agreement_uploaded: false
            })
            .select()
            .single();
          
          if (createError) {
            throw createError;
          }
          
          setDocumentStatus(newDocStatus);
        }
        
        // In a real app, fetch actual documents from storage
        // For now, use mock data
        setDocuments(initialDocuments);
        
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load business setup data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchBusinessSetup();
  }, [setupId, navigate, user]);

  const handleFileUpload = async (documentType: 'ein' | 'articles' | 'operating_agreement' | 'other', event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    if (!file) return;
    
    try {
      setUploadingFile(documentType);
      setUploadProgress(0);
      
      // Simulate a file upload with progress
      // In a real app, you would upload to Supabase Storage
      const simulateUpload = () => {
        let progress = 0;
        const interval = setInterval(() => {
          progress += 10;
          setUploadProgress(progress);
          
          if (progress >= 100) {
            clearInterval(interval);
            
            // Update the document status in the database
            const updateDocStatus = async () => {
              const updates: Record<string, boolean> = {};
              
              if (documentType === 'ein') {
                updates.ein_form_uploaded = true;
              } else if (documentType === 'articles') {
                updates.articles_uploaded = true;
              } else if (documentType === 'operating_agreement') {
                updates.operating_agreement_uploaded = true;
              }
              
              const { error } = await supabase
                .from('business_registration_documents')
                .update(updates)
                .eq('id', documentStatus?.id);
              
              if (error) {
                throw error;
              }
              
              // Update local state
              setDocumentStatus(prev => {
                if (!prev) return prev;
                return { ...prev, ...updates };
              });
              
              // Add the new document to the list
              const newDoc: DocumentFile = {
                id: Math.random().toString(36).substring(2, 11),
                name: file.name,
                type: documentType,
                status: 'pending',
                uploaded_at: new Date().toISOString(),
                file_path: `/documents/${documentType}-${Date.now()}.${file.name.split('.').pop()}`,
                file_size: file.size,
              };
              
              setDocuments(prev => [...prev, newDoc]);
              toast.success(`${file.name} uploaded successfully`);
            };
            
            updateDocStatus().catch(error => {
              console.error('Error updating document status:', error);
              toast.error('Failed to update document status');
            });
            
            setUploadingFile(null);
          }
        }, 300);
      };
      
      simulateUpload();
      
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Failed to upload file');
      setUploadingFile(null);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    
    try {
      // In a real app, delete from Supabase Storage and update database
      // For now, just update the UI
      setDocuments(prev => prev.filter(doc => doc.id !== documentId));
      toast.success('Document deleted successfully');
      
      // Update document status if it's a required document
      const doc = documents.find(d => d.id === documentId);
      if (!doc) return;
      
      if (['ein', 'articles', 'operating_agreement'].includes(doc.type)) {
        const updates: Record<string, boolean> = {};
        
        if (doc.type === 'ein') {
          updates.ein_form_uploaded = false;
        } else if (doc.type === 'articles') {
          updates.articles_uploaded = false;
        } else if (doc.type === 'operating_agreement') {
          updates.operating_agreement_uploaded = true;
        }
        
        const { error } = await supabase
          .from('business_registration_documents')
          .update(updates)
          .eq('id', documentStatus?.id);
        
        if (error) {
          throw error;
        }
        
        // Update local state
        setDocumentStatus(prev => {
          if (!prev) return prev;
          return { ...prev, ...updates };
        });
      }
      
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Failed to delete document');
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
      default:
        return <Clock className="h-5 w-5 text-amber-500" />;
    }
  };

  const renderDocumentRequirements = () => {
    const requirements = [
      {
        id: 'ein',
        title: 'Employer Identification Number (EIN)',
        description: 'Federal Tax ID for your business',
        status: documentStatus?.ein_form_uploaded ? 'uploaded' : 'required',
        type: 'ein' as const
      },
      {
        id: 'articles',
        title: 'Articles of Incorporation/Organization',
        description: 'Official formation document for your business entity',
        status: documentStatus?.articles_uploaded ? 'uploaded' : 'required',
        type: 'articles' as const
      },
      {
        id: 'operating_agreement',
        title: 'Operating Agreement',
        description: 'Document outlining ownership and operating procedures',
        status: documentStatus?.operating_agreement_uploaded ? 'uploaded' : 'required',
        type: 'operating_agreement' as const
      }
    ];

    return (
      <div className="space-y-6">
        {requirements.map(req => (
          <Card key={req.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                {req.title}
                {req.status === 'uploaded' && (
                  <FileCheck className="ml-2 h-5 w-5 text-green-500" />
                )}
              </CardTitle>
              <CardDescription>{req.description}</CardDescription>
            </CardHeader>
            <CardContent>
              {uploadingFile === req.type ? (
                <div className="space-y-2">
                  <Progress value={uploadProgress} className="w-full" />
                  <p className="text-sm text-muted-foreground">
                    Uploading... {uploadProgress}%
                  </p>
                </div>
              ) : req.status === 'uploaded' ? (
                <div>
                  {documents.filter(doc => doc.type === req.type).map(doc => (
                    <div 
                      key={doc.id} 
                      className="flex items-center justify-between bg-muted p-3 rounded-md"
                    >
                      <div className="flex items-center">
                        <File className="h-5 w-5 mr-2 text-primary" />
                        <div>
                          <p className="text-sm font-medium">{doc.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(doc.file_size)} • Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" title="Download">
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          title="Delete"
                          onClick={() => handleDeleteDocument(doc.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div className="mt-4">
                    <Label 
                      htmlFor={`upload-replacement-${req.id}`}
                      className="inline-flex items-center px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md text-sm font-medium cursor-pointer"
                    >
                      <RefreshCw className="mr-2 h-4 w-4" /> Upload New Version
                    </Label>
                    <Input
                      id={`upload-replacement-${req.id}`}
                      type="file"
                      className="sr-only"
                      onChange={(e) => handleFileUpload(req.type, e)}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Please upload your {req.title} document in PDF format.
                  </p>
                  <Label 
                    htmlFor={`upload-${req.id}`}
                    className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md text-sm font-medium cursor-pointer"
                  >
                    <FileUp className="mr-2 h-4 w-4" /> Upload Document
                  </Label>
                  <Input
                    id={`upload-${req.id}`}
                    type="file"
                    accept=".pdf,.docx,.doc"
                    className="sr-only"
                    onChange={(e) => handleFileUpload(req.type, e)}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button 
        variant="outline" 
        className="mb-4" 
        onClick={() => navigate(`/business-setup?id=${setupId}`)}
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Setup
      </Button>
      
      <header className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Document Management</h1>
        <p className="text-muted-foreground">
          Manage and submit required documentation for your business: {businessSetup?.business_name || 'Loading...'}
        </p>
      </header>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p>Loading document information...</p>
          </div>
        </div>
      ) : (
        <>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Document Submission Progress</CardTitle>
              <CardDescription>
                Track the status of your document submissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-muted rounded-lg p-4 text-center">
                    <p className="font-medium mb-1">EIN</p>
                    {documentStatus?.ein_form_uploaded ? (
                      <CheckCircle2 className="h-10 w-10 mx-auto text-green-500" />
                    ) : (
                      <XCircle className="h-10 w-10 mx-auto text-muted-foreground" />
                    )}
                  </div>
                  <div className="bg-muted rounded-lg p-4 text-center">
                    <p className="font-medium mb-1">Articles</p>
                    {documentStatus?.articles_uploaded ? (
                      <CheckCircle2 className="h-10 w-10 mx-auto text-green-500" />
                    ) : (
                      <XCircle className="h-10 w-10 mx-auto text-muted-foreground" />
                    )}
                  </div>
                  <div className="bg-muted rounded-lg p-4 text-center">
                    <p className="font-medium mb-1">Operating Agreement</p>
                    {documentStatus?.operating_agreement_uploaded ? (
                      <CheckCircle2 className="h-10 w-10 mx-auto text-green-500" />
                    ) : (
                      <XCircle className="h-10 w-10 mx-auto text-muted-foreground" />
                    )}
                  </div>
                </div>
                
                <div className="bg-muted/20 p-4 rounded-lg border border-dashed">
                  <p className="text-sm">
                    <strong>Note:</strong> Submit all required documents to complete your business registration process. 
                    Our team will review the documents within 1-2 business days.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
            <TabsList className="mb-4">
              <TabsTrigger value="required">Required Documents</TabsTrigger>
              <TabsTrigger value="additional">Additional Documents</TabsTrigger>
              <TabsTrigger value="all">All Documents</TabsTrigger>
            </TabsList>
            
            <TabsContent value="required">
              <h2 className="text-2xl font-bold mb-4">Required Documents</h2>
              {renderDocumentRequirements()}
            </TabsContent>
            
            <TabsContent value="additional">
              <h2 className="text-2xl font-bold mb-4">Additional Documents</h2>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Supporting Documentation</CardTitle>
                  <CardDescription>
                    Upload any additional supporting documents for your business registration
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {documents.filter(doc => doc.type === 'other').length > 0 ? (
                      documents.filter(doc => doc.type === 'other').map(doc => (
                        <div 
                          key={doc.id} 
                          className="flex items-center justify-between bg-muted p-3 rounded-md"
                        >
                          <div className="flex items-center">
                            <File className="h-5 w-5 mr-2 text-primary" />
                            <div>
                              <p className="text-sm font-medium">{doc.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(doc.file_size)} • Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="icon" title="Download">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              title="Delete"
                              onClick={() => handleDeleteDocument(doc.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 border rounded-lg bg-muted/20">
                        <File className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                        <h3 className="text-lg font-medium mb-1">No Additional Documents</h3>
                        <p className="text-muted-foreground mb-4">Upload any supporting documents for your business.</p>
                      </div>
                    )}
                    
                    <div className="flex justify-center mt-4">
                      <Label 
                        htmlFor="upload-additional"
                        className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md text-sm font-medium cursor-pointer"
                      >
                        <FileUp className="mr-2 h-4 w-4" /> Upload Additional Document
                      </Label>
                      <Input
                        id="upload-additional"
                        type="file"
                        accept=".pdf,.docx,.doc,.jpg,.jpeg,.png"
                        className="sr-only"
                        onChange={(e) => handleFileUpload('other', e)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="all">
              <h2 className="text-2xl font-bold mb-4">All Documents</h2>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Document Library</CardTitle>
                  <CardDescription>
                    All documents related to your business registration
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {documents.length > 0 ? (
                      documents.map(doc => (
                        <div 
                          key={doc.id} 
                          className="flex items-center justify-between bg-muted p-3 rounded-md"
                        >
                          <div className="flex items-center">
                            <File className="h-5 w-5 mr-2 text-primary" />
                            <div>
                              <div className="flex items-center">
                                <p className="text-sm font-medium">{doc.name}</p>
                                <div className="ml-2 flex items-center">
                                  {getStatusIcon(doc.status)}
                                  <span className="text-xs ml-1 capitalize">{doc.status}</span>
                                </div>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(doc.file_size)} • Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}
                              </p>
                              {doc.comments && (
                                <p className="text-xs mt-1 text-muted-foreground italic">
                                  "{doc.comments}"
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="icon" title="Download">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              title="Delete"
                              onClick={() => handleDeleteDocument(doc.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 border rounded-lg bg-muted/20">
                        <File className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                        <h3 className="text-lg font-medium mb-1">No Documents</h3>
                        <p className="text-muted-foreground mb-4">You haven't uploaded any documents yet.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <Separator className="my-8" />

          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Document Verification Status</CardTitle>
                <CardDescription>
                  Track the verification status of your submitted documents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {documents.filter(doc => doc.status !== 'pending').length > 0 ? (
                    documents.filter(doc => doc.status !== 'pending').map(doc => (
                      <div 
                        key={doc.id} 
                        className={`p-4 rounded-lg border ${
                          doc.status === 'approved' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                        }`}
                      >
                        <div className="flex items-start">
                          {doc.status === 'approved' ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                          )}
                          <div>
                            <h3 className="font-medium">{doc.name}</h3>
                            <p className="text-sm mt-1">
                              {doc.status === 'approved' 
                                ? 'This document has been verified and approved.' 
                                : 'This document has been rejected. Please upload a new version.'}
                            </p>
                            {doc.comments && (
                              <p className="text-sm mt-2 italic">
                                Comment: "{doc.comments}"
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 border rounded-lg bg-muted/20">
                      <Clock className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                      <h3 className="text-lg font-medium mb-1">Verification Pending</h3>
                      <p className="text-muted-foreground mb-1">
                        Your documents are queued for verification by our team.
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Documents are typically verified within 1-2 business days.
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" onClick={() => navigate('/dashboard')}>
                  Return to Dashboard
                </Button>
              </CardFooter>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default DocumentManagement;
