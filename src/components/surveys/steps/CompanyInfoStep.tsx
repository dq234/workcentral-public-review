import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Combobox } from '@/components/ui/combobox';
import { Building2 } from 'lucide-react';
import type { CompanyInfoStepProps } from '@/types/recruitment';


const CompanyInfoStep: React.FC<CompanyInfoStepProps> = ({
  formData,
  updateFormData,
  industries,
  searchIndustries,
  errors
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Company Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name *</Label>
            <Input
              id="companyName"
              value={formData.companyName}
              onChange={(e) => updateFormData({ companyName: e.target.value })}
              className={errors.companyName ? 'border-destructive' : ''}
            />
            {errors.companyName && (
              <p className="text-sm text-destructive">{errors.companyName}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              type="url"
              placeholder="https://example.com"
              value={formData.website}
              onChange={(e) => updateFormData({ website: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="industry">Industry *</Label>
          <Combobox
            value={formData.industry}
            onValueChange={(value) => updateFormData({ industry: value })}
            options={industries}
            placeholder="Select or search for your industry..."
            className={errors.industry ? 'border-destructive' : ''}
          />
          {errors.industry && (
            <p className="text-sm text-destructive">{errors.industry}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="companySize">Company Size *</Label>
            <Select value={formData.companySize} onValueChange={(value) => updateFormData({ companySize: value })}>
              <SelectTrigger className={errors.companySize ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select company size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1-10">1-10 employees</SelectItem>
                <SelectItem value="11-50">11-50 employees</SelectItem>
                <SelectItem value="51-200">51-200 employees</SelectItem>
                <SelectItem value="201-500">201-500 employees</SelectItem>
                <SelectItem value="501-1000">501-1000 employees</SelectItem>
                <SelectItem value="1000+">1000+ employees</SelectItem>
              </SelectContent>
            </Select>
            {errors.companySize && (
              <p className="text-sm text-destructive">{errors.companySize}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="companyStage">Company Stage</Label>
            <Select value={formData.companyStage} onValueChange={(value) => updateFormData({ companyStage: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select company stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="startup">Startup</SelectItem>
                <SelectItem value="growth">Growth Stage</SelectItem>
                <SelectItem value="established">Established</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(CompanyInfoStep);