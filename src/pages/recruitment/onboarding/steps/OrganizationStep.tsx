
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface OrganizationStepProps {
  data: {
    organizationName: string;
    website?: string;
    description?: string;
  };
  updateData: (data: any) => void;
}

const OrganizationStep = ({ data, updateData }: OrganizationStepProps) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-2">Organization Information</h2>
        <p className="text-gray-600">
          Tell us about your organization to personalize your recruitment platform.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="organizationName">Organization Name *</Label>
          <Input
            id="organizationName"
            value={data.organizationName}
            onChange={(e) => updateData({ organizationName: e.target.value })}
            placeholder="Your Company Name"
            required
          />
        </div>

        <div>
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            type="url"
            value={data.website || ''}
            onChange={(e) => updateData({ website: e.target.value })}
            placeholder="https://yourcompany.com"
          />
        </div>

        <div>
          <Label htmlFor="description">Company Description</Label>
          <Textarea
            id="description"
            value={data.description || ''}
            onChange={(e) => updateData({ description: e.target.value })}
            placeholder="Brief description of your company..."
            rows={3}
          />
        </div>
      </div>
    </div>
  );
};

export default OrganizationStep;
