import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CourseCertificate } from '@/components/certificates/CourseCertificate';
import { learnService, LearnCertificate } from '@/services/learnService';
import { Award, Trophy } from 'lucide-react';
import { toast } from 'sonner';

export const CertificatesPage: React.FC = () => {
  const [certificates, setCertificates] = useState<LearnCertificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    setLoading(true);
    try {
      const data = await learnService.getMyCertificates();
      setCertificates(data);
    } catch (error) {
      console.error('Error loading certificates:', error);
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-4 bg-muted rounded w-2/3"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {[1, 2].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-12">
                <div className="space-y-4">
                  <div className="h-16 bg-muted rounded"></div>
                  <div className="h-8 bg-muted rounded w-3/4"></div>
                  <div className="h-6 bg-muted rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <Award className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">My Certificates</h1>
            <p className="text-muted-foreground">
              View and download your course completion certificates
            </p>
          </div>
        </div>
      </div>

      {/* Achievement Summary */}
      <Card className="border-none bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Trophy className="h-5 w-5" />
            <span>Your Achievements</span>
          </CardTitle>
          <CardDescription>
            {certificates.length === 0 
              ? "Complete your first course to earn a certificate!"
              : `You have earned ${certificates.length} certificate${certificates.length === 1 ? '' : 's'}. Great job!`
            }
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Certificates Grid */}
      {certificates.length === 0 ? (
        <Card>
          <CardContent className="text-center py-16">
            <Trophy className="h-24 w-24 text-muted-foreground mx-auto mb-6" />
            <h3 className="text-xl font-semibold mb-2">No Certificates Yet</h3>
            <p className="text-muted-foreground mb-6">
              Complete a course with 100% progress to earn your first certificate.
            </p>
            <p className="text-sm text-muted-foreground">
              Certificates are automatically generated when you finish all lessons and assessments in a course.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8">
          {certificates.map((certificate, index) => (
            <CourseCertificate 
              key={certificate.id} 
              certificate={certificate}
              className={index > 0 ? "mt-12" : ""}
            />
          ))}
        </div>
      )}
    </div>
  );
};