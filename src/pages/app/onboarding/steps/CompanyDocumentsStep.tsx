import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DocumentUploader } from '@/components/kyc/DocumentUploader';
import { COMPANY_DOCUMENT_REQUIREMENTS, type KYCDocument, type KYCFormData } from '@/types/kyc';

interface CompanyDocumentsStepProps {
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

export const CompanyDocumentsStep: React.FC<CompanyDocumentsStepProps> = ({
  formData,
  subscriptionId,
  documents,
  uploadDocument,
  deleteDocument
}) => {
  const companyDocuments = documents.filter(d => d.document_category === 'company');
  
  const getExistingDocument = (type: string): KYCDocument | undefined => {
    return companyDocuments.find(d => d.document_type === type);
  };

  const handleUpload = async (
    requirement: typeof COMPANY_DOCUMENT_REQUIREMENTS[0],
    file: File,
    documentNumber?: string
  ) => {
    await uploadDocument(file, 'company', requirement.type, documentNumber, subscriptionId);
  };

  const handleDelete = async (documentId: string) => {
    await deleteDocument(documentId);
  };

  return (
    <div className="space-y-6">
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Please upload clear, legible copies of your company registration documents. 
          All documents must be valid and not expired.
        </AlertDescription>
      </Alert>

      <div className="space-y-6">
        {COMPANY_DOCUMENT_REQUIREMENTS.map((requirement) => {
          const existingDoc = getExistingDocument(requirement.type);
          
          return (
            <DocumentUploader
              key={requirement.id}
              requirement={requirement}
              existingDocument={existingDoc}
              onUpload={(file, docNumber) => handleUpload(requirement, file, docNumber)}
              onDelete={existingDoc ? () => handleDelete(existingDoc.id) : undefined}
            />
          );
        })}
      </div>

      <div className="bg-muted/50 rounded-lg p-4 text-sm">
        <p className="font-medium mb-2">Where to get these documents?</p>
        <ul className="text-muted-foreground space-y-1 list-disc list-inside">
          <li>CAC Certificate: Issued when you registered your company</li>
          <li>MEMART: Part of your company registration documents</li>
          <li>Directors Form (CAC 7): Available from CAC portal or your lawyer</li>
        </ul>
      </div>
    </div>
  );
};
