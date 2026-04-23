import React from 'react';
import { CheckCircle, AlertCircle, FileText, Building2, User, MapPin, Palette } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import type { KYCDocument, KYCFormData } from '@/types/kyc';

interface KYCReviewStepProps {
  formData: KYCFormData;
  documents: KYCDocument[];
  onSubmit: () => void;
}

interface DocumentGroup {
  category: string;
  icon: React.ElementType;
  label: string;
  documents: KYCDocument[];
  required: boolean;
}

export const KYCReviewStep: React.FC<KYCReviewStepProps> = ({
  formData,
  documents
}) => {
  const [termsAccepted, setTermsAccepted] = React.useState(false);
  const [dataProcessingAccepted, setDataProcessingAccepted] = React.useState(false);

  const documentGroups: DocumentGroup[] = [
    {
      category: 'company',
      icon: Building2,
      label: 'Company Documents',
      documents: documents.filter(d => d.document_category === 'company'),
      required: formData.businessType === 'registered'
    },
    {
      category: 'identity',
      icon: User,
      label: 'Identity Verification',
      documents: documents.filter(d => d.document_category === 'identity'),
      required: true
    },
    {
      category: 'address',
      icon: MapPin,
      label: 'Address Verification',
      documents: documents.filter(d => d.document_category === 'address'),
      required: formData.clientType === 'nigerian'
    },
    {
      category: 'branding',
      icon: Palette,
      label: 'Branding Assets',
      documents: documents.filter(d => d.document_category === 'branding'),
      required: false
    }
  ];

  const getStatusBadge = (docs: KYCDocument[], required: boolean) => {
    if (docs.length === 0) {
      return required ? (
        <Badge variant="destructive">Missing</Badge>
      ) : (
        <Badge variant="secondary">Optional</Badge>
      );
    }
    
    const hasRejected = docs.some(d => d.status === 'rejected');
    const allVerified = docs.every(d => d.status === 'verified');
    
    if (hasRejected) {
      return <Badge variant="destructive">Rejected</Badge>;
    }
    if (allVerified) {
      return <Badge className="bg-green-600">Verified</Badge>;
    }
    return <Badge variant="secondary">Pending Review</Badge>;
  };

  const isComplete = React.useMemo(() => {
    // Check required document categories
    const hasIdentity = documents.some(d => d.document_category === 'identity');
    const hasAddress = formData.clientType === 'foreign' || documents.some(d => d.document_category === 'address');
    const hasCompany = formData.businessType !== 'registered' || documents.some(d => d.document_category === 'company');
    
    return hasIdentity && hasAddress && hasCompany && termsAccepted && dataProcessingAccepted;
  }, [documents, formData, termsAccepted, dataProcessingAccepted]);

  const formatDocumentType = (type: string): string => {
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="bg-muted/50 rounded-lg p-4">
        <h3 className="font-medium mb-2">Submission Summary</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Client Type:</span>
            <p className="font-medium capitalize">{formData.clientType}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Business Type:</span>
            <p className="font-medium capitalize">{formData.businessType.replace('_', ' ')}</p>
          </div>
        </div>
      </div>

      {/* Document Review */}
      <div className="space-y-4">
        <h3 className="font-medium">Documents Uploaded</h3>
        
        {documentGroups.map((group) => {
          // Skip company documents for non-registered businesses
          if (group.category === 'company' && formData.businessType !== 'registered') {
            return null;
          }

          const Icon = group.icon;
          
          return (
            <div key={group.category} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">{group.label}</span>
                </div>
                {getStatusBadge(group.documents, group.required)}
              </div>
              
              {group.documents.length > 0 ? (
                <ul className="space-y-2">
                  {group.documents.map((doc) => (
                    <li key={doc.id} className="flex items-center gap-2 text-sm">
                      {doc.status === 'verified' ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : doc.status === 'rejected' ? (
                        <AlertCircle className="h-4 w-4 text-destructive" />
                      ) : (
                        <FileText className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span>{formatDocumentType(doc.document_type)}</span>
                      {doc.document_number && (
                        <span className="text-muted-foreground">({doc.document_number})</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {group.required ? 'No documents uploaded' : 'No documents uploaded (optional)'}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Terms & Conditions */}
      <div className="space-y-4 pt-4 border-t">
        <h3 className="font-medium">Terms & Agreements</h3>
        
        <div className="space-y-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <Checkbox
              id="terms"
              checked={termsAccepted}
              onCheckedChange={(checked) => setTermsAccepted(checked === true)}
              className="mt-1"
            />
            <div className="text-sm">
              <Label htmlFor="terms" className="cursor-pointer">
                I confirm that all documents provided are authentic and accurate
              </Label>
              <p className="text-muted-foreground mt-1">
                Providing false or fraudulent documents may result in termination of services and legal action.
              </p>
            </div>
          </label>
          
          <label className="flex items-start gap-3 cursor-pointer">
            <Checkbox
              id="data-processing"
              checked={dataProcessingAccepted}
              onCheckedChange={(checked) => setDataProcessingAccepted(checked === true)}
              className="mt-1"
            />
            <div className="text-sm">
              <Label htmlFor="data-processing" className="cursor-pointer">
                I consent to the processing of my personal data for KYC verification
              </Label>
              <p className="text-muted-foreground mt-1">
                Your data will be securely stored and used only for identity verification purposes in accordance with our privacy policy.
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Submission Info */}
      <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 text-sm">
        <p className="font-medium text-primary mb-2">What happens next?</p>
        <ul className="text-muted-foreground space-y-1 list-disc list-inside">
          <li>Our team will review your documents within 1-2 business days</li>
          <li>You'll receive an email notification once verification is complete</li>
          <li>If any documents need resubmission, we'll let you know</li>
          <li>Once verified, your virtual office will be fully activated</li>
        </ul>
      </div>

      {!isComplete && (
        <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 dark:bg-amber-950/20 p-3 rounded-lg">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>Please upload all required documents and accept the terms to submit.</span>
        </div>
      )}
    </div>
  );
};
