import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MultiPositionCompanyInfo } from './types';
import { Heart, Users } from 'lucide-react';

interface CompanyCultureStepProps {
  companyInfo: MultiPositionCompanyInfo;
  updateCompanyInfo: (field: keyof MultiPositionCompanyInfo, value: string | string[]) => void;
}

const CompanyCultureStep: React.FC<CompanyCultureStepProps> = ({
  companyInfo,
  updateCompanyInfo,
}) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Company Culture & Environment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-6">
            Help candidates understand your company culture and work environment across all positions.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Work Environment Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="work-environment">Work Environment *</Label>
            <Select
              value={companyInfo.workEnvironment}
              onValueChange={(value) => updateCompanyInfo('workEnvironment', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select work environment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="office-based">Office-based</SelectItem>
                <SelectItem value="remote-first">Remote-first</SelectItem>
                <SelectItem value="hybrid">Hybrid (Office + Remote)</SelectItem>
                <SelectItem value="flexible">Flexible arrangements</SelectItem>
                <SelectItem value="field-based">Field-based</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="remote-policy">Remote Work Policy *</Label>
            <Select
              value={companyInfo.remotePolicy}
              onValueChange={(value) => updateCompanyInfo('remotePolicy', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select remote policy" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fully-remote">Fully remote</SelectItem>
                <SelectItem value="hybrid-3-2">Hybrid (3 days office, 2 remote)</SelectItem>
                <SelectItem value="hybrid-2-3">Hybrid (2 days office, 3 remote)</SelectItem>
                <SelectItem value="flexible-hybrid">Flexible hybrid</SelectItem>
                <SelectItem value="office-only">Office only</SelectItem>
                <SelectItem value="remote-friendly">Remote friendly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompanyCultureStep;