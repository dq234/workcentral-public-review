import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Building } from 'lucide-react';
import { MultiPositionCompanyInfo } from './types';

interface CompanyInfoStepProps {
  companyInfo: MultiPositionCompanyInfo;
  updateCompanyInfo: (field: keyof MultiPositionCompanyInfo, value: string | string[]) => void;
  addCompanyValue: (value: string) => void;
  removeCompanyValue: (index: number) => void;
}

const CompanyInfoStep: React.FC<CompanyInfoStepProps> = ({
  companyInfo,
  updateCompanyInfo,
  addCompanyValue,
  removeCompanyValue
}) => {
  const [newValue, setNewValue] = React.useState('');

  const handleAddValue = () => {
    if (newValue.trim()) {
      addCompanyValue(newValue.trim());
      setNewValue('');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5" />
          Company Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name *</Label>
            <Input
              id="companyName"
              value={companyInfo.name}
              onChange={(e) => updateCompanyInfo('name', e.target.value)}
              placeholder="Enter company name"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="industry">Industry *</Label>
            <Select value={companyInfo.industry} onValueChange={(value) => updateCompanyInfo('industry', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="healthcare">Healthcare</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="education">Education</SelectItem>
                <SelectItem value="retail">Retail</SelectItem>
                <SelectItem value="manufacturing">Manufacturing</SelectItem>
                <SelectItem value="consulting">Consulting</SelectItem>
                <SelectItem value="media">Media & Entertainment</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="companySize">Company Size *</Label>
            <Select value={companyInfo.size} onValueChange={(value) => updateCompanyInfo('size', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select company size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="startup">Startup (1-10 employees)</SelectItem>
                <SelectItem value="small">Small (11-50 employees)</SelectItem>
                <SelectItem value="medium">Medium (51-200 employees)</SelectItem>
                <SelectItem value="large">Large (201-1000 employees)</SelectItem>
                <SelectItem value="enterprise">Enterprise (1000+ employees)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              value={companyInfo.website}
              onChange={(e) => updateCompanyInfo('website', e.target.value)}
              placeholder="https://www.company.com"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location *</Label>
          <Input
            id="location"
            value={companyInfo.location}
            onChange={(e) => updateCompanyInfo('location', e.target.value)}
            placeholder="City, Country or Remote"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Company Description *</Label>
          <Textarea
            id="description"
            value={companyInfo.description}
            onChange={(e) => updateCompanyInfo('description', e.target.value)}
            placeholder="Brief description of your company, mission, and culture"
            rows={4}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="workEnvironment">Work Environment *</Label>
            <Select value={companyInfo.workEnvironment} onValueChange={(value) => updateCompanyInfo('workEnvironment', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select work environment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="office">Office-based</SelectItem>
                <SelectItem value="remote">Fully Remote</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
                <SelectItem value="flexible">Flexible</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="remotePolicy">Remote Policy</Label>
            <Select value={companyInfo.remotePolicy} onValueChange={(value) => updateCompanyInfo('remotePolicy', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select remote policy" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="no-remote">No Remote Work</SelectItem>
                <SelectItem value="occasional">Occasional Remote</SelectItem>
                <SelectItem value="flexible">Flexible Remote</SelectItem>
                <SelectItem value="remote-first">Remote First</SelectItem>
                <SelectItem value="fully-remote">Fully Remote</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Company Values</Label>
          <div className="flex gap-2 mb-2">
            <Input
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="Add a company value"
              onKeyPress={(e) => e.key === 'Enter' && handleAddValue()}
            />
            <button
              type="button"
              onClick={handleAddValue}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {companyInfo.companyValues.map((value, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                {value}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => removeCompanyValue(index)}
                />
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CompanyInfoStep;