import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Target } from 'lucide-react';
import type { PositionDetailsStepProps } from '@/types/recruitment';


const PositionDetailsStep: React.FC<PositionDetailsStepProps> = ({
  formData,
  updateFormData,
  errors
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Position Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="positionTitle">Position Title *</Label>
            <Input
              id="positionTitle"
              value={formData.positionTitle}
              onChange={(e) => updateFormData({ positionTitle: e.target.value })}
              className={errors.positionTitle ? 'border-destructive' : ''}
            />
            {errors.positionTitle && (
              <p className="text-sm text-destructive">{errors.positionTitle}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="department">Department *</Label>
            <Select value={formData.department} onValueChange={(value) => updateFormData({ department: value })}>
              <SelectTrigger className={errors.department ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Technology">Technology</SelectItem>
                <SelectItem value="Sales">Sales</SelectItem>
                <SelectItem value="Marketing">Marketing</SelectItem>
                <SelectItem value="Finance">Finance</SelectItem>
                <SelectItem value="Human Resources">Human Resources</SelectItem>
                <SelectItem value="Operations">Operations</SelectItem>
                <SelectItem value="Customer Service">Customer Service</SelectItem>
                <SelectItem value="Legal">Legal</SelectItem>
                <SelectItem value="Executive">Executive</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
            {errors.department && (
              <p className="text-sm text-destructive">{errors.department}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="seniority">Seniority Level *</Label>
            <Select value={formData.seniority} onValueChange={(value) => updateFormData({ seniority: value })}>
              <SelectTrigger className={errors.seniority ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select seniority level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Entry Level">Entry Level (0-2 years)</SelectItem>
                <SelectItem value="Mid Level">Mid Level (3-5 years)</SelectItem>
                <SelectItem value="Senior Level">Senior Level (6-10 years)</SelectItem>
                <SelectItem value="Lead/Principal">Lead/Principal (10+ years)</SelectItem>
                <SelectItem value="Management">Management</SelectItem>
                <SelectItem value="Executive">Executive</SelectItem>
              </SelectContent>
            </Select>
            {errors.seniority && (
              <p className="text-sm text-destructive">{errors.seniority}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="employmentType">Employment Type *</Label>
            <Select value={formData.employmentType} onValueChange={(value) => updateFormData({ employmentType: value })}>
              <SelectTrigger className={errors.employmentType ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select employment type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Full-time">Full-time</SelectItem>
                <SelectItem value="Part-time">Part-time</SelectItem>
                <SelectItem value="Contract">Contract</SelectItem>
                <SelectItem value="Freelance">Freelance</SelectItem>
                <SelectItem value="Internship">Internship</SelectItem>
              </SelectContent>
            </Select>
            {errors.employmentType && (
              <p className="text-sm text-destructive">{errors.employmentType}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <Input
              id="location"
              placeholder="e.g., New York, NY or Lagos, Nigeria"
              value={formData.location}
              onChange={(e) => updateFormData({ location: e.target.value })}
              className={errors.location ? 'border-destructive' : ''}
            />
            {errors.location && (
              <p className="text-sm text-destructive">{errors.location}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="remotePolicy">Remote Work Policy</Label>
            <Select value={formData.remotePolicy} onValueChange={(value) => updateFormData({ remotePolicy: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select remote policy" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="On-site">On-site</SelectItem>
                <SelectItem value="Remote">Fully Remote</SelectItem>
                <SelectItem value="Hybrid">Hybrid</SelectItem>
                <SelectItem value="Flexible">Flexible</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(PositionDetailsStep);