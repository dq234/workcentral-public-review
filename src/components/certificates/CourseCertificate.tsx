import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, Download, Share2, Loader2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { learnService } from '@/services/learnService';

interface CourseCertificateProps {
  certificate: {
    id: string;
    course_id: string;
    user_id: string;
    issued_at: string;
    certificate_number?: string;
    recipient_name?: string;
    course_title?: string;
    verification_url?: string;
    pdf_path?: string;
    certificate_data?: {
      student_name: string;
      course_title: string;
      completion_date: string;
      course_duration?: number;
      final_grade: number;
    };
  };
  className?: string;
}

export const CourseCertificate: React.FC<CourseCertificateProps> = ({ certificate, className }) => {
  const [downloading, setDownloading] = useState(false);

  // Support both old certificate_data format and new format
  const studentName = certificate.recipient_name || certificate.certificate_data?.student_name || 'Student';
  const courseTitle = certificate.course_title || certificate.certificate_data?.course_title || 'Course';
  const certNumber = certificate.certificate_number;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const { downloadUrl, filename } = await learnService.downloadCertificate(certificate.id);
      
      // Create a temporary link and trigger download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Certificate download started');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download certificate. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = certificate.verification_url || window.location.href;
    const shareText = `I've completed ${courseTitle} and earned a certificate!`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Course Completion Certificate',
          text: shareText,
          url: shareUrl
        });
      } catch (error) {
        // User cancelled or share failed
        console.log('Share cancelled:', error);
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        toast.success('Certificate link copied to clipboard');
      } catch {
        toast.error('Could not copy to clipboard');
      }
    }
  };

  return (
    <div className={className}>
      <div id={`certificate-${certificate.id}`} className="relative">
        <Card className="border-8 border-yellow-200 bg-gradient-to-br from-yellow-50 to-yellow-100 shadow-2xl">
          <CardContent className="p-12 text-center space-y-8">
            {/* Header */}
            <div className="space-y-4">
              <div className="flex justify-center">
                <Award className="h-16 w-16 text-yellow-500" />
              </div>
              <h1 className="text-4xl font-bold text-gray-800">Certificate of Completion</h1>
              <p className="text-xl text-gray-600">This is to certify that</p>
            </div>

            {/* Recipient */}
            <div className="space-y-6">
              <h2 className="text-5xl font-serif font-bold text-gray-800 border-b-2 border-yellow-300 pb-4 inline-block">
                {studentName}
              </h2>
              <p className="text-xl text-gray-600">has successfully completed the course</p>
            </div>

            {/* Course Title */}
            <div className="space-y-4">
              <h3 className="text-3xl font-bold text-purple-600">
                {courseTitle}
              </h3>
            </div>

            {/* Details */}
            <div className="space-y-3 text-lg text-gray-700">
              <p>
                <strong>Issued:</strong> {' '}
                {new Date(certificate.issued_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
              {certNumber && (
                <p className="font-mono text-sm text-gray-500">
                  Certificate ID: {certNumber}
                </p>
              )}
            </div>

            {/* Verification Link */}
            {certificate.verification_url && (
              <div className="pt-4">
                <a 
                  href={certificate.verification_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Verify Certificate
                </a>
              </div>
            )}

            {/* Footer */}
            <div className="pt-8 space-y-4">
              <div className="flex justify-center pt-8">
                <div className="border-t-2 border-gray-400 pt-2 px-8">
                  <p className="text-gray-600">WorkCentral Learning</p>
                </div>
              </div>
            </div>

            {/* Decorative elements */}
            <div className="absolute top-4 left-4">
              <div className="w-8 h-8 border-l-4 border-t-4 border-yellow-400"></div>
            </div>
            <div className="absolute top-4 right-4">
              <div className="w-8 h-8 border-r-4 border-t-4 border-yellow-400"></div>
            </div>
            <div className="absolute bottom-4 left-4">
              <div className="w-8 h-8 border-l-4 border-b-4 border-yellow-400"></div>
            </div>
            <div className="absolute bottom-4 right-4">
              <div className="w-8 h-8 border-r-4 border-b-4 border-yellow-400"></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center space-x-4 mt-6">
        <Button 
          onClick={handleDownload} 
          className="flex items-center space-x-2"
          disabled={downloading || !certificate.pdf_path}
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          <span>{downloading ? 'Downloading...' : 'Download PDF'}</span>
        </Button>
        <Button variant="outline" onClick={handleShare} className="flex items-center space-x-2">
          <Share2 className="h-4 w-4" />
          <span>Share</span>
        </Button>
      </div>
    </div>
  );
};
