
import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FileText, Upload, CheckCircle, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface DocumentUploadStepProps {
  documentUploads: {
    businessRegistration: File | null;
    identification: File | null;
    utilityBill: File | null;
    businessLogo: File | null;
  };
  agreementSigned: boolean;
  onDocumentUpload: (documentType: string, file: File | null) => void;
  onAgreementSign: (signed: boolean) => void;
}

const DocumentUploadStep: React.FC<DocumentUploadStepProps> = ({
  documentUploads,
  agreementSigned,
  onDocumentUpload,
  onAgreementSign,
}) => {
  const [agreementDialogOpen, setAgreementDialogOpen] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, documentType: string) => {
    const file = e.target.files?.[0] || null;
    onDocumentUpload(documentType, file);
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-2">Document Verification</h3>
        <p className="text-muted-foreground">
          Please upload the required documents for verification
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Business Registration (CAC) Document */}
        <Card className="relative overflow-hidden">
          <div className={`absolute top-0 right-0 m-2 ${documentUploads.businessRegistration ? 'text-green-500' : 'text-muted-foreground'}`}>
            {documentUploads.businessRegistration ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <AlertCircle className="h-5 w-5" />
            )}
          </div>
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center text-center">
              <FileText className="h-10 w-10 mb-4 text-primary opacity-80" />
              <h4 className="font-medium mb-2">Business Registration (CAC)</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Upload CAC certificate or business registration document
              </p>
              <input
                type="file"
                id="business-registration"
                className="hidden"
                onChange={(e) => handleFileChange(e, 'businessRegistration')}
                accept=".pdf,.jpg,.jpeg,.png"
              />
              <Label htmlFor="business-registration" className="w-full">
                <Button 
                  variant={documentUploads.businessRegistration ? "outline" : "default"} 
                  className="w-full" 
                  type="button"
                  onClick={() => document.getElementById('business-registration')?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {documentUploads.businessRegistration ? 'Replace Document' : 'Upload Document'}
                </Button>
              </Label>
              {documentUploads.businessRegistration && (
                <p className="text-sm font-medium text-green-600 mt-2">
                  {documentUploads.businessRegistration.name}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Government ID */}
        <Card className="relative overflow-hidden">
          <div className={`absolute top-0 right-0 m-2 ${documentUploads.identification ? 'text-green-500' : 'text-muted-foreground'}`}>
            {documentUploads.identification ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <AlertCircle className="h-5 w-5" />
            )}
          </div>
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center text-center">
              <FileText className="h-10 w-10 mb-4 text-primary opacity-80" />
              <h4 className="font-medium mb-2">Government ID</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Upload NIN, Voters Card or other government-issued ID
              </p>
              <input
                type="file"
                id="government-id"
                className="hidden"
                onChange={(e) => handleFileChange(e, 'identification')}
                accept=".pdf,.jpg,.jpeg,.png"
              />
              <Label htmlFor="government-id" className="w-full">
                <Button 
                  variant={documentUploads.identification ? "outline" : "default"} 
                  className="w-full" 
                  type="button"
                  onClick={() => document.getElementById('government-id')?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {documentUploads.identification ? 'Replace Document' : 'Upload Document'}
                </Button>
              </Label>
              {documentUploads.identification && (
                <p className="text-sm font-medium text-green-600 mt-2">
                  {documentUploads.identification.name}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Utility Bill */}
        <Card className="relative overflow-hidden">
          <div className={`absolute top-0 right-0 m-2 ${documentUploads.utilityBill ? 'text-green-500' : 'text-muted-foreground'}`}>
            {documentUploads.utilityBill ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <AlertCircle className="h-5 w-5" />
            )}
          </div>
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center text-center">
              <FileText className="h-10 w-10 mb-4 text-primary opacity-80" />
              <h4 className="font-medium mb-2">Utility Bill</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Upload a recent utility bill (not older than 3 months)
              </p>
              <input
                type="file"
                id="utility-bill"
                className="hidden"
                onChange={(e) => handleFileChange(e, 'utilityBill')}
                accept=".pdf,.jpg,.jpeg,.png"
              />
              <Label htmlFor="utility-bill" className="w-full">
                <Button 
                  variant={documentUploads.utilityBill ? "outline" : "default"} 
                  className="w-full" 
                  type="button"
                  onClick={() => document.getElementById('utility-bill')?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {documentUploads.utilityBill ? 'Replace Document' : 'Upload Document'}
                </Button>
              </Label>
              {documentUploads.utilityBill && (
                <p className="text-sm font-medium text-green-600 mt-2">
                  {documentUploads.utilityBill.name}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Business Logo */}
        <Card className="relative overflow-hidden">
          <div className={`absolute top-0 right-0 m-2 ${documentUploads.businessLogo ? 'text-green-500' : 'text-muted-foreground opacity-50'}`}>
            {documentUploads.businessLogo ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <AlertCircle className="h-5 w-5" />
            )}
          </div>
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center text-center">
              <FileText className="h-10 w-10 mb-4 text-primary opacity-80" />
              <h4 className="font-medium mb-2">Business Logo <span className="text-xs text-muted-foreground">(Optional)</span></h4>
              <p className="text-sm text-muted-foreground mb-4">
                Upload your business logo if available
              </p>
              <input
                type="file"
                id="business-logo"
                className="hidden"
                onChange={(e) => handleFileChange(e, 'businessLogo')}
                accept=".jpg,.jpeg,.png,.svg"
              />
              <Label htmlFor="business-logo" className="w-full">
                <Button 
                  variant={documentUploads.businessLogo ? "outline" : "default"} 
                  className="w-full" 
                  type="button"
                  onClick={() => document.getElementById('business-logo')?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {documentUploads.businessLogo ? 'Replace Logo' : 'Upload Logo'}
                </Button>
              </Label>
              {documentUploads.businessLogo && (
                <p className="text-sm font-medium text-green-600 mt-2">
                  {documentUploads.businessLogo.name}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subscription Agreement */}
      <div className="mt-8 border rounded-lg p-6">
        <h4 className="font-medium text-lg mb-4">Subscription Agreement</h4>
        <p className="text-muted-foreground mb-4">
          Before proceeding, you need to sign our Virtual Office Subscription Agreement.
        </p>
        
        <Dialog open={agreementDialogOpen} onOpenChange={setAgreementDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="mb-4">
              View Agreement
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Virtual Office Subscription Agreement</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <h3 className="font-semibold mb-2">1. Service Description</h3>
              <p className="mb-4">WorkCentral provides virtual office services including business address, mail handling, call answering, and related services as selected by the Client in the subscription package.</p>
              
              <h3 className="font-semibold mb-2">2. Term and Renewal</h3>
              <p className="mb-4">The initial subscription term shall be as selected during checkout. The subscription shall automatically renew for successive periods unless terminated by either party with at least 30 days notice before the end of the current term.</p>
              
              <h3 className="font-semibold mb-2">3. Fees and Payment</h3>
              <p className="mb-4">Client agrees to pay all fees associated with the selected virtual office plan. Payments are due in advance of each subscription period. Late payments may result in service suspension.</p>
              
              <h3 className="font-semibold mb-2">4. Use of Address</h3>
              <p className="mb-4">The virtual office address may be used for business correspondence and registration purposes. Client shall not use the address for any illegal or prohibited activities.</p>
              
              <h3 className="font-semibold mb-2">5. Mail Handling</h3>
              <p className="mb-4">WorkCentral will receive mail addressed to Client and process it according to Client's instructions. Mail forwarding fees may apply.</p>
              
              <h3 className="font-semibold mb-2">6. Compliance with Laws</h3>
              <p className="mb-4">Client shall comply with all applicable laws and regulations related to business operations. WorkCentral reserves the right to terminate services if Client engages in illegal activities.</p>
              
              <h3 className="font-semibold mb-2">7. Termination</h3>
              <p className="mb-4">Either party may terminate this Agreement with notice. WorkCentral may terminate immediately for breach of terms or non-payment.</p>
              
              <h3 className="font-semibold mb-2">8. Limitation of Liability</h3>
              <p className="mb-4">WorkCentral's liability shall be limited to the amount paid by Client for services during the current subscription period.</p>
            </div>
            
            <div className="flex justify-end mt-4">
              <Button 
                onClick={() => {
                  onAgreementSign(true);
                  setAgreementDialogOpen(false);
                }}
              >
                I Agree to the Terms
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        
        <div className="flex items-center space-x-2">
          <Checkbox 
            id="agreement" 
            checked={agreementSigned}
            onCheckedChange={(checked) => {
              if (checked && !agreementSigned) {
                setAgreementDialogOpen(true);
              } else {
                onAgreementSign(!!checked);
              }
            }}
          />
          <Label htmlFor="agreement" className="text-sm">
            I have read and agree to the Virtual Office Subscription Agreement
          </Label>
        </div>
        
        {agreementSigned && (
          <p className="text-sm text-green-600 mt-2">
            Agreement signed electronically
          </p>
        )}
      </div>
    </div>
  );
};

export default DocumentUploadStep;
