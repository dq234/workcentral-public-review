import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CalendarDays, MapPin, Building, Users, DollarSign, Clock, Target, Briefcase } from 'lucide-react';

interface SurveyDetailModalProps {
  survey: any;
  open: boolean;
  onClose: () => void;
  onStatusUpdate: (id: string, status: string, notes?: string) => void;
  onAssign: (id: string, userId: string) => void;
}

export const SurveyDetailModal: React.FC<SurveyDetailModalProps> = ({
  survey,
  open,
  onClose,
  onStatusUpdate,
  onAssign
}) => {
  const [status, setStatus] = useState(survey.status);
  const [notes, setNotes] = useState(survey.notes || '');

  const handleSave = () => {
    onStatusUpdate(survey.id, status, notes);
    onClose();
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatArray = (arr: any) => {
    if (!Array.isArray(arr)) return 'Not provided';
    return arr.join(', ');
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Survey Details - {survey.email}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Lead Score & Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Lead Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getScoreColor(survey.lead_score?.total_score || 0)}`}>
                  {survey.lead_score?.total_score || 0}
                </div>
                <Badge variant={survey.lead_score?.priority_level === 'hot' ? 'destructive' : 
                               survey.lead_score?.priority_level === 'warm' ? 'default' : 'secondary'}>
                  {survey.lead_score?.priority_level?.toUpperCase() || 'COLD'}
                </Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Current Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="job_created">Job Created</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Submission Date</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  <span>{new Date(survey.created_at).toLocaleDateString()}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  {new Date(survey.created_at).toLocaleTimeString()}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Company Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Company Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Company Name</label>
                  <p className="text-sm">{survey.survey_data?.companyName || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Industry</label>
                  <p className="text-sm">{survey.survey_data?.industry || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Company Size</label>
                  <p className="text-sm">{survey.survey_data?.companySize || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Website</label>
                  <p className="text-sm">{survey.survey_data?.website || 'Not provided'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Position Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Position Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Position Title</label>
                  <p className="text-sm">{survey.survey_data?.positionTitle || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Department</label>
                  <p className="text-sm">{survey.survey_data?.department || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Seniority</label>
                  <p className="text-sm">{survey.survey_data?.seniority || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Location</label>
                  <p className="text-sm flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {survey.survey_data?.location || 'Not provided'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Required Skills</label>
                  <p className="text-sm">{formatArray(survey.survey_data?.requiredSkills)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Experience Years</label>
                  <p className="text-sm">{survey.survey_data?.experienceYears || 'Not provided'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Compensation & Benefits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Compensation & Benefits
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Salary Range</label>
                  <p className="text-sm">{survey.survey_data?.salaryRange || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Benefits Offered</label>
                  <p className="text-sm">{formatArray(survey.survey_data?.benefitsOffered)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Hiring Process */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Hiring Process
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Urgency</label>
                  <p className="text-sm">{survey.survey_data?.urgency || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Start Date</label>
                  <p className="text-sm">{survey.survey_data?.startDate || 'Not provided'}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-muted-foreground">Hiring Process</label>
                  <p className="text-sm">{formatArray(survey.survey_data?.hiringProcess)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          {survey.ai_recommendations && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  AI Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Array.isArray(survey.ai_recommendations) ? 
                    survey.ai_recommendations.map((rec: string, index: number) => (
                      <div key={index} className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <p className="text-sm">{rec}</p>
                      </div>
                    )) : 
                    <p className="text-sm">{survey.ai_recommendations}</p>
                  }
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this lead..."
                rows={4}
              />
            </CardContent>
          </Card>

          {/* Contact History */}
          {survey.contact_history && survey.contact_history.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Contact History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {survey.contact_history.map((contact: any, index: number) => (
                    <div key={index} className="border-l-2 border-gray-200 pl-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{contact.type}</h4>
                        <span className="text-sm text-muted-foreground">
                          {new Date(contact.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{contact.notes}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* UTM Data */}
          {survey.utm_data && Object.keys(survey.utm_data).some(key => survey.utm_data[key]) && (
            <Card>
              <CardHeader>
                <CardTitle>Source Attribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  {Object.entries(survey.utm_data).map(([key, value]) => 
                    value && (
                      <div key={key}>
                        <label className="font-medium text-muted-foreground">{key.replace('utm_', '').toUpperCase()}</label>
                        <p>{String(value)}</p>
                      </div>
                    )
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Separator />

          {/* Actions */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};