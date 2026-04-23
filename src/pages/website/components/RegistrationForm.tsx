
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Clock, CheckCircle } from 'lucide-react';
import { CompanyRegistrationStatus } from '../types/business-setup';
import { documentPricing } from '../constants/setup/business-setup-pricing';
import { useCurrency } from '@/hooks/useCurrency';

interface RegistrationFormProps {
  onDocumentUpload: (documentType: string, file: File | null) => void;
  documentStatus: Record<string, boolean>;
  registrationStatus: CompanyRegistrationStatus;
}

const RegistrationForm: React.FC<RegistrationFormProps> = ({
  onDocumentUpload,
  documentStatus,
  registrationStatus
}) => {
  const { formatPrice } = useCurrency();
  const [selectedFiles, setSelectedFiles] = useState<Record<string, File | null>>({});

  const requiredDocuments = registrationStatus.isRegistered 
    ? [
        {
          id: 'certificate-of-incorporation',
          name: 'Certificate of Incorporation',
          description: 'Official certificate showing your company is registered',
          required: true
        },
        {
          id: 'memorandum-articles',
          name: 'Memorandum & Articles of Association',
          description: 'Company constitution and operational rules',
          required: true
        },
        {
          id: 'form-cac7',
          name: 'Form CAC7',
          description: 'Particulars of directors',
          required: true
        },
        {
          id: 'tax-identification',
          name: 'Tax Identification Number (TIN)',
          description: 'Federal Inland Revenue Service registration',
          required: false
        }
      ]
    : [
        {
          id: 'business-plan',
          name: 'Business Plan',
          description: 'Detailed business strategy and operational plan',
          required: true
        },
        {
          id: 'identity-documents',
          name: 'Identity Documents',
          description: 'Valid ID of all directors/shareholders',
          required: true
        },
        {
          id: 'proof-of-address',
          name: 'Proof of Address',
          description: 'Utility bill or bank statement (not older than 3 months)',
          required: true
        },
        {
          id: 'name-availability',
          name: 'Name Availability Result',
          description: 'CAC name search result showing availability',
          required: false
        }
      ];

  const handleFileUpload = (documentId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setSelectedFiles(prev => ({ ...prev, [documentId]: file }));
    onDocumentUpload(documentId, file);
  };

  const getDocumentStatus = (documentId: string) => {
    return documentStatus[documentId] || false;
  };

  const expeditedOptions = [
    {
      id: 'standard',
      name: 'Standard Processing',
      duration: '14-21 business days',
      price: 0,
      description: 'Regular processing timeline'
    },
    {
      id: 'expedited',
      name: 'Expedited Processing',
      duration: '7-10 business days',
      price: documentPricing.expedited,
      description: 'Faster processing for urgent cases'
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {registrationStatus.isRegistered ? 'Document Verification' : 'Registration Documents'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            {requiredDocuments.map((doc) => (
              <div
                key={doc.id}
                className="border rounded-lg p-4 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{doc.name}</h4>
                      {doc.required && (
                        <Badge variant="destructive" className="text-xs">
                          Required
                        </Badge>
                      )}
                      {getDocumentStatus(doc.id) && (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {doc.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <input
                      type="file"
                      id={`file-${doc.id}`}
                      onChange={(e) => handleFileUpload(doc.id, e)}
                      className="hidden"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    />
                    <label
                      htmlFor={`file-${doc.id}`}
                      className="inline-flex items-center gap-2 px-4 py-2 border border-dashed border-muted-foreground/50 rounded-md cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <Upload className="h-4 w-4" />
                      {selectedFiles[doc.id] ? selectedFiles[doc.id]?.name : 'Choose file'}
                    </label>
                  </div>
                  {getDocumentStatus(doc.id) && (
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      Uploaded
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t pt-6">
            <h4 className="font-medium mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Processing Options
            </h4>
            <div className="grid gap-3">
              {expeditedOptions.map((option) => (
                <div
                  key={option.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="space-y-1">
                    <div className="font-medium">{option.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {option.duration} • {option.description}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">
                      {option.price > 0 ? `+${formatPrice(option.price)}` : 'Included'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="space-y-2 text-sm">
                <div className="font-medium text-blue-900">Document Requirements</div>
                <ul className="text-blue-800 space-y-1">
                  <li>• All documents must be clear and legible</li>
                  <li>• Accepted formats: PDF, DOC, DOCX, JPG, PNG</li>
                  <li>• Maximum file size: 5MB per document</li>
                  <li>• Processing fee: {formatPrice(documentPricing.basicDocuments)}</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegistrationForm;
