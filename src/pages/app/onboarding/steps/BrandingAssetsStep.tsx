import React from 'react';
import { Info, ImageIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DocumentUploader } from '@/components/kyc/DocumentUploader';
import type { KYCDocument, KYCFormData, DocumentRequirement } from '@/types/kyc';

interface BrandingAssetsStepProps {
  formData: KYCFormData;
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

export const BrandingAssetsStep: React.FC<BrandingAssetsStepProps> = ({
  subscriptionId,
  documents,
  uploadDocument,
  deleteDocument
}) => {
  const brandingDocuments = documents.filter(d => d.document_category === 'branding');
  const existingLogo = brandingDocuments.find(d => d.document_type === 'company_logo');
  const existingLetterhead = brandingDocuments.find(d => d.document_type === 'letterhead');

  const logoRequirement: DocumentRequirement = {
    id: 'company_logo',
    category: 'branding',
    type: 'company_logo',
    label: 'Company Logo',
    description: 'Your company logo for use on correspondence and documents. Recommended: PNG or JPG, minimum 200x200 pixels.',
    required: false,
    acceptedFormats: ['image/jpeg', 'image/png', 'image/webp'],
    maxSizeMB: 2
  };

  const letterheadRequirement: DocumentRequirement = {
    id: 'letterhead',
    category: 'branding',
    type: 'letterhead',
    label: 'Company Letterhead',
    description: 'Optional: A template letterhead we can use for official correspondence on your behalf.',
    required: false,
    acceptedFormats: ['image/jpeg', 'image/png', 'application/pdf'],
    maxSizeMB: 5
  };

  const handleLogoUpload = async (file: File) => {
    await uploadDocument(file, 'branding', 'company_logo', undefined, subscriptionId);
  };

  const handleLetterheadUpload = async (file: File) => {
    await uploadDocument(file, 'branding', 'letterhead', undefined, subscriptionId);
  };

  const handleLogoDelete = async () => {
    if (existingLogo) {
      await deleteDocument(existingLogo.id);
    }
  };

  const handleLetterheadDelete = async () => {
    if (existingLetterhead) {
      await deleteDocument(existingLetterhead.id);
    }
  };

  return (
    <div className="space-y-6">
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Uploading your company logo and letterhead is optional but recommended. 
          We'll use these when handling correspondence on your behalf.
        </AlertDescription>
      </Alert>

      {/* Logo Preview Box */}
      <div className="bg-muted/30 rounded-lg p-6 border border-dashed border-border">
        <div className="flex items-center justify-center mb-4">
          <div className="w-24 h-24 rounded-lg bg-background border-2 border-border flex items-center justify-center">
            {existingLogo ? (
              <img 
                src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/kyc-documents/${existingLogo.storage_path}`}
                alt="Company Logo"
                className="max-w-full max-h-full object-contain rounded"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <ImageIcon className="h-10 w-10 text-muted-foreground" />
            )}
          </div>
        </div>
        <p className="text-center text-sm text-muted-foreground">
          Your logo will appear on correspondence and documents
        </p>
      </div>

      {/* Logo Upload */}
      <DocumentUploader
        requirement={logoRequirement}
        existingDocument={existingLogo}
        onUpload={handleLogoUpload}
        onDelete={handleLogoDelete}
      />

      {/* Letterhead Upload */}
      <DocumentUploader
        requirement={letterheadRequirement}
        existingDocument={existingLetterhead}
        onUpload={handleLetterheadUpload}
        onDelete={handleLetterheadDelete}
      />

      <div className="bg-muted/50 rounded-lg p-4 text-sm">
        <p className="font-medium mb-2">Logo guidelines</p>
        <ul className="text-muted-foreground space-y-1 list-disc list-inside">
          <li>Minimum size: 200x200 pixels</li>
          <li>Recommended: PNG with transparent background</li>
          <li>Maximum file size: 2MB</li>
          <li>Square or horizontal orientation works best</li>
        </ul>
      </div>
    </div>
  );
};
