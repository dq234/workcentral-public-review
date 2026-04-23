import React from 'react';
import { AlertCircle, Calendar } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { DocumentUploader } from '@/components/kyc/DocumentUploader';
import { 
  UTILITY_BILL_OPTIONS, 
  type KYCDocument, 
  type KYCFormData,
  type UtilityBillType,
  type DocumentRequirement
} from '@/types/kyc';

interface AddressVerificationStepProps {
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
    subscriptionId?: string,
    metadata?: Record<string, unknown>
  ) => Promise<KYCDocument | null>;
  deleteDocument: (documentId: string) => Promise<boolean>;
}

export const AddressVerificationStep: React.FC<AddressVerificationStepProps> = ({
  formData,
  onUpdate,
  subscriptionId,
  documents,
  uploadDocument,
  deleteDocument
}) => {
  const addressDocuments = documents.filter(d => d.document_category === 'address');
  const existingDoc = addressDocuments.find(d => d.document_type === 'utility_bill');

  // For foreign clients, address verification is optional
  const isOptional = formData.clientType === 'foreign';

  const getBillLabel = (): string => {
    const option = UTILITY_BILL_OPTIONS.find(o => o.value === formData.utilityBillType);
    return option?.label || 'Utility Bill';
  };

  const requirement: DocumentRequirement = {
    id: 'utility_bill',
    category: 'address',
    type: 'utility_bill',
    label: getBillLabel(),
    description: 'Must be dated within the last 3 months and show your residential address',
    required: !isOptional,
    acceptedFormats: ['image/jpeg', 'image/png', 'application/pdf'],
    maxSizeMB: 5,
    requiresNumber: false
  };

  const handleUpload = async (file: File) => {
    await uploadDocument(
      file, 
      'address', 
      'utility_bill', 
      undefined, 
      subscriptionId,
      { 
        bill_type: formData.utilityBillType,
        bill_date: formData.billDate 
      }
    );
  };

  const handleDelete = async () => {
    if (existingDoc) {
      await deleteDocument(existingDoc.id);
    }
  };

  // Calculate max date (today) and min date (3 months ago)
  const today = new Date().toISOString().split('T')[0];
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  const minDate = threeMonthsAgo.toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {isOptional 
            ? 'Address verification is optional for foreign nationals. You may provide a utility bill from your home country if available.'
            : 'Please provide a utility bill dated within the last 3 months. The bill must show your name and residential address.'}
        </AlertDescription>
      </Alert>

      {/* Bill Type Selection */}
      <div className="space-y-4">
        <Label className="text-base font-medium">
          Type of Utility Bill
          {isOptional && <span className="text-muted-foreground font-normal ml-2">(Optional)</span>}
        </Label>
        <RadioGroup
          value={formData.utilityBillType}
          onValueChange={(value: UtilityBillType) => onUpdate({ utilityBillType: value })}
          className="grid gap-3 sm:grid-cols-2"
        >
          {UTILITY_BILL_OPTIONS.map((option) => (
            <label
              key={option.value}
              htmlFor={`bill-${option.value}`}
              className={`
                flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors
                ${formData.utilityBillType === option.value ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}
              `}
            >
              <RadioGroupItem value={option.value} id={`bill-${option.value}`} className="mt-1" />
              <div className="flex-1">
                <span className="font-medium text-sm">{option.label}</span>
                <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>

      {/* Bill Date */}
      <div className="space-y-2">
        <Label htmlFor="billDate" className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Bill Date
          {!isOptional && <span className="text-destructive">*</span>}
        </Label>
        <Input
          id="billDate"
          type="date"
          value={formData.billDate || ''}
          onChange={(e) => onUpdate({ billDate: e.target.value })}
          min={minDate}
          max={today}
          className="w-full sm:w-auto"
        />
        <p className="text-xs text-muted-foreground">
          Bill must be dated between {new Date(minDate).toLocaleDateString()} and today
        </p>
      </div>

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
        <p className="font-medium mb-2">Accepted utility bills include:</p>
        <ul className="text-muted-foreground space-y-1 list-disc list-inside">
          <li>Electricity bill (EKEDC, IKEDC, AEDC, etc.)</li>
          <li>Waste management bill (LAWMA, etc.)</li>
          <li>Water corporation bill</li>
          <li>Internet or cable TV bill (showing physical address)</li>
        </ul>
      </div>
    </div>
  );
};
