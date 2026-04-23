import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { DocumentUploader } from '@/components/kyc/DocumentUploader';
import { 
  IDENTITY_DOCUMENT_OPTIONS, 
  type KYCDocument, 
  type KYCFormData,
  type IDDocumentType,
  type DocumentRequirement
} from '@/types/kyc';

interface IdentityVerificationStepProps {
  formData: KYCFormData;
  onUpdate: (updates: Partial<KYCFormData>) => void;
  customerId: string;
  subscriptionId?: string;
  documents: KYCDocument[];
  uploadDocument: (
    file: File,
    category: 'company' | 'identity' | 'address' | 'branding',
    documentType: string,
    documentNumber?: string,
    subscriptionId?: string
  ) => Promise<KYCDocument | null>;
  deleteDocument: (documentId: string) => Promise<boolean>;
}

export const IdentityVerificationStep: React.FC<IdentityVerificationStepProps> = ({
  formData,
  onUpdate,
  subscriptionId,
  documents,
  uploadDocument,
  deleteDocument
}) => {
  const identityDocuments = documents.filter(d => d.document_category === 'identity');
  const options = formData.clientType === 'nigerian' 
    ? IDENTITY_DOCUMENT_OPTIONS.nigerian 
    : IDENTITY_DOCUMENT_OPTIONS.foreign;

  const getDocumentRequirement = (): DocumentRequirement => {
    const baseReq = {
      category: 'identity' as const,
      required: true,
      acceptedFormats: ['image/jpeg', 'image/png', 'application/pdf'],
      maxSizeMB: 5,
      requiresNumber: true
    };

    switch (formData.idDocumentType) {
      case 'nin':
        return {
          ...baseReq,
          id: 'nin',
          type: 'nin',
          label: 'NIN Slip or Card',
          description: 'National Identification Number slip or card issued by NIMC',
          numberLabel: 'NIN Number',
          numberPlaceholder: 'e.g., 12345678901'
        };
      case 'voters_card':
        return {
          ...baseReq,
          id: 'voters_card',
          type: 'voters_card',
          label: "Voter's Card (PVC)",
          description: 'Permanent Voter Card issued by INEC',
          numberLabel: 'VIN Number',
          numberPlaceholder: 'e.g., 1234 5678 9012 3456 789'
        };
      case 'international_passport':
        return {
          ...baseReq,
          id: 'international_passport',
          type: 'international_passport',
          label: 'International Passport',
          description: 'Valid international passport (bio-data page)',
          numberLabel: 'Passport Number',
          numberPlaceholder: 'e.g., A12345678'
        };
      default:
        return {
          ...baseReq,
          id: 'identity',
          type: 'identity',
          label: 'Identity Document',
          description: 'Valid government-issued ID',
          numberLabel: 'ID Number',
          numberPlaceholder: 'Enter ID number'
        };
    }
  };

  const requirement = getDocumentRequirement();
  const existingDoc = identityDocuments.find(d => d.document_type === formData.idDocumentType);

  const handleUpload = async (file: File, documentNumber?: string) => {
    await uploadDocument(file, 'identity', formData.idDocumentType, documentNumber, subscriptionId);
  };

  const handleDelete = async () => {
    if (existingDoc) {
      await deleteDocument(existingDoc.id);
    }
  };

  return (
    <div className="space-y-6">
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {formData.clientType === 'nigerian' 
            ? 'We accept only NIN or Voter\'s Card for Nigerian citizens. No exceptions.'
            : 'Foreign nationals must provide a valid international passport.'}
        </AlertDescription>
      </Alert>

      {/* ID Type Selection */}
      <div className="space-y-4">
        <Label className="text-base font-medium">Select ID Type</Label>
        <RadioGroup
          value={formData.idDocumentType}
          onValueChange={(value: IDDocumentType) => onUpdate({ idDocumentType: value })}
          className="grid gap-3"
        >
          {options.map((option) => (
            <label
              key={option.value}
              htmlFor={option.value}
              className={`
                flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors
                ${formData.idDocumentType === option.value ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}
              `}
            >
              <RadioGroupItem value={option.value} id={option.value} className="mt-1" />
              <div className="flex-1">
                <span className="font-medium">{option.label}</span>
                <p className="text-sm text-muted-foreground mt-0.5">{option.description}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>

      {/* Nationality for foreign clients */}
      {formData.clientType === 'foreign' && (
        <div className="space-y-2">
          <Label htmlFor="nationality">Nationality</Label>
          <Input
            id="nationality"
            placeholder="e.g., United States, United Kingdom"
            value={formData.nationality || ''}
            onChange={(e) => onUpdate({ nationality: e.target.value })}
          />
        </div>
      )}

      {/* Document Upload */}
      <div className="pt-4 border-t">
        <DocumentUploader
          requirement={requirement}
          existingDocument={existingDoc}
          onUpload={handleUpload}
          onDelete={handleDelete}
        />
      </div>

      <div className="bg-muted/50 rounded-lg p-4 text-sm">
        <p className="font-medium mb-2">Tips for a successful upload</p>
        <ul className="text-muted-foreground space-y-1 list-disc list-inside">
          <li>Ensure the document is clearly visible and not blurry</li>
          <li>All corners of the document should be visible</li>
          <li>No glare or shadows covering important information</li>
          <li>The document must be valid (not expired)</li>
        </ul>
      </div>
    </div>
  );
};
