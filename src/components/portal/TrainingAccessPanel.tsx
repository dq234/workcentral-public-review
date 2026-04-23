import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { GraduationCap, Play, Download, Trophy, BookOpen } from 'lucide-react';

export const TrainingAccessPanel: React.FC = () => {
  // Mock training data
  const trainingData = {
    isEnrolled: true,
    ongoingPrograms: [
      {
        name: 'Business Management Fundamentals',
        progress: 75,
        totalLessons: 12,
        completedLessons: 9,
        nextLesson: 'Financial Planning Basics',
        certificateAvailable: false
      },
      {
        name: 'Digital Marketing Essentials',
        progress: 100,
        totalLessons: 8,
        completedLessons: 8,
        nextLesson: null,
        certificateAvailable: true
      }
    ],
    certificates: [
      {
        name: 'Customer Service Excellence',
        issueDate: 'January 15, 2024',
        credentialId: 'WC-CSE-2024-001'
      }
    ]
  };

  if (!trainingData.isEnrolled) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            Training Programs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No training enrollment found</p>
            <Button>
              <BookOpen className="h-4 w-4 mr-2" />
              Browse Training Programs
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          Your Training Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Ongoing Programs */}
        <div className="space-y-3">
          <h4 className="font-medium">Ongoing Programs</h4>
          {trainingData.ongoingPrograms.map((program, index) => (
            <div key={index} className="p-4 rounded-lg border bg-card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-sm">{program.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {program.completedLessons} of {program.totalLessons} lessons completed
                  </p>
                </div>
                <div className="flex gap-2">
                  {program.certificateAvailable && (
                    <Badge variant="secondary">
                      <Trophy className="h-3 w-3 mr-1" />
                      Certificate Ready
                    </Badge>
                  )}
                  <Badge variant={program.progress === 100 ? 'default' : 'outline'}>
                    {program.progress}%
                  </Badge>
                </div>
              </div>
              
              <Progress value={program.progress} className="mb-3" />
              
              <div className="flex items-center justify-between">
                {program.nextLesson ? (
                  <div>
                    <p className="text-xs text-muted-foreground">Next lesson:</p>
                    <p className="text-sm font-medium">{program.nextLesson}</p>
                  </div>
                ) : (
                  <p className="text-sm text-green-600 font-medium">Completed!</p>
                )}
                
                <div className="flex gap-2">
                  {program.certificateAvailable ? (
                    <Button size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Certificate
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline">
                      <Play className="h-4 w-4 mr-1" />
                      Continue
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Earned Certificates */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Trophy className="h-4 w-4" />
            Earned Certificates
          </h4>
          {trainingData.certificates.length > 0 ? (
            <div className="space-y-2">
              {trainingData.certificates.map((cert, index) => (
                <div key={index} className="p-3 rounded-lg border bg-card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{cert.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Issued: {cert.issueDate} • ID: {cert.credentialId}
                      </p>
                    </div>
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              Complete your first course to earn certificates
            </p>
          )}
        </div>

        {/* Browse More */}
        <Button className="w-full" variant="outline">
          <BookOpen className="h-4 w-4 mr-2" />
          Browse More Programs
        </Button>
      </CardContent>
    </Card>
  );
};