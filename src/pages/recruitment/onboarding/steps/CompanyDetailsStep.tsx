
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface CompanyDetailsStepProps {
  data: {
    industry?: string;
    companySize?: string;
    primaryColor?: string;
    secondaryColor?: string;
  };
  updateData: (data: any) => void;
}

const CompanyDetailsStep = ({ data, updateData }: CompanyDetailsStepProps) => {
  const industries = [
    'Technology',
    'Healthcare',
    'Finance',
    'Education',
    'Manufacturing',
    'Retail',
    'Consulting',
    'Real Estate',
    'Media & Entertainment',
    'Non-profit',
    'Other'
  ];

  const companySizes = [
    '1-10 employees',
    '11-50 employees',
    '51-200 employees',
    '201-1000 employees',
    '1000+ employees'
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-2">Company Details</h2>
        <p className="text-gray-600">
          Help us customize your recruitment platform with your company information.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="industry">Industry</Label>
          <Select 
            value={data.industry || ''} 
            onValueChange={(value) => updateData({ industry: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select your industry" />
            </SelectTrigger>
            <SelectContent>
              {industries.map((industry) => (
                <SelectItem key={industry} value={industry}>
                  {industry}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="companySize">Company Size</Label>
          <Select 
            value={data.companySize || ''} 
            onValueChange={(value) => updateData({ companySize: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select company size" />
            </SelectTrigger>
            <SelectContent>
              {companySizes.map((size) => (
                <SelectItem key={size} value={size}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="primaryColor">Primary Brand Color</Label>
            <div className="flex items-center gap-2">
              <Input
                id="primaryColor"
                type="color"
                value={data.primaryColor || '#3b82f6'}
                onChange={(e) => updateData({ primaryColor: e.target.value })}
                className="w-16 h-10 p-1 border rounded"
              />
              <Input
                type="text"
                value={data.primaryColor || '#3b82f6'}
                onChange={(e) => updateData({ primaryColor: e.target.value })}
                placeholder="#3b82f6"
                className="flex-1"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="secondaryColor">Secondary Brand Color</Label>
            <div className="flex items-center gap-2">
              <Input
                id="secondaryColor"
                type="color"
                value={data.secondaryColor || '#1f2937'}
                onChange={(e) => updateData({ secondaryColor: e.target.value })}
                className="w-16 h-10 p-1 border rounded"
              />
              <Input
                type="text"
                value={data.secondaryColor || '#1f2937'}
                onChange={(e) => updateData({ secondaryColor: e.target.value })}
                placeholder="#1f2937"
                className="flex-1"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailsStep;
