/**
 * Certificates - Student's certificates page
 * Uses REAL data from learn_* tables - no mocks
 * Certificate generation is SERVER-SIDE ONLY
 */

import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Award, Download, Search, Share2, 
  Calendar, ExternalLink, Loader2 
} from 'lucide-react';
import { useCertificates, useDownloadCertificate } from '@/hooks/learn/useCertificates';
import { toast } from 'sonner';

const Certificates: React.FC = () => {
  const [searchParams] = useSearchParams();
  const courseId = searchParams.get('courseId');
  const { data: certificates = [], isLoading, error } = useCertificates();
  const [searchTerm, setSearchTerm] = useState('');
  const downloadCertificate = useDownloadCertificate();

  // Filter certificates
  const filteredCertificates = useMemo(() => {
    let filtered = certificates;
    
    // Filter by course if specified
    if (courseId) {
      filtered = filtered.filter(cert => cert.course_id === courseId);
    }
    
    // Apply search
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(cert => 
        cert.course_title?.toLowerCase().includes(searchLower) ||
        cert.certificate_number?.toLowerCase().includes(searchLower)
      );
    }
    
    return filtered;
  }, [certificates, searchTerm, courseId]);

  // Format date for display
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date(dateString));
  };

  const handleDownload = (certificateId: string) => {
    downloadCertificate.mutate(certificateId);
  };

  const handleShare = (certificate: any) => {
    if (certificate.verification_url) {
      navigator.clipboard.writeText(certificate.verification_url);
      toast.success('Verification link copied to clipboard');
    } else {
      toast.info('Sharing link not available');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[80vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-4">Error loading certificates</h2>
        <p className="text-muted-foreground mb-6">
          {error instanceof Error ? error.message : 'Failed to load certificates'}
        </p>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>My Certificates | WorkCentral Learning</title>
      </Helmet>

      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Certificates</h1>
          <p className="text-muted-foreground">
            View and download your course completion certificates
          </p>
        </div>
        
        {/* Search bar */}
        {!courseId && (
          <div className="relative max-w-md">
            <Search className="absolute top-[13px] left-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search certificates..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        )}
        
        {/* Certificates grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCertificates.map((certificate) => (
            <Card key={certificate.id} className="overflow-hidden">
              <div className="bg-gradient-to-br from-primary/5 to-secondary/5 p-8 flex justify-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-white/30 backdrop-blur-sm rounded-lg transform rotate-3"></div>
                  <div className="relative bg-white p-6 rounded-lg shadow-sm border border-primary/10 transform -rotate-1">
                    <div className="text-center">
                      <Award className="h-12 w-12 mx-auto text-primary mb-2" />
                      <h3 className="text-lg font-semibold">Certificate of Completion</h3>
                      <div className="text-sm text-muted-foreground mt-1">
                        Awarded on {formatDate(certificate.issued_at)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <CardHeader>
                <CardTitle className="text-center text-lg">{certificate.course_title}</CardTitle>
                <CardDescription className="text-center">
                  {certificate.certificate_number}
                </CardDescription>
              </CardHeader>
              
              <CardFooter className="flex gap-2 justify-center">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleDownload(certificate.id)}
                  disabled={downloadCertificate.isPending}
                >
                  {downloadCertificate.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Download
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleShare(certificate)}
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </CardFooter>
            </Card>
          ))}
          
          {filteredCertificates.length === 0 && (
            <div className="col-span-full text-center py-12">
              <Award className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">No certificates found</h2>
              <p className="text-muted-foreground max-w-md mx-auto mb-6">
                {searchTerm 
                  ? "No certificates match your search. Try a different search term."
                  : courseId
                    ? "You haven't earned a certificate for this course yet. Complete the course to earn your certificate!"
                    : "You haven't earned any certificates yet. Complete courses to earn certificates!"}
              </p>
              {searchTerm && (
                <Button variant="outline" onClick={() => setSearchTerm('')}>
                  Clear Search
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Certificates;
