
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { FileText, Download, CheckCircle, Clock, Edit } from 'lucide-react';
import { toast } from 'sonner';

interface DigitalForm {
  id: string;
  name: string;
  type: 'nda' | 'consent' | 'waiver';
  content: string;
  isActive: boolean;
  signaturesCount: number;
  createdAt: string;
}

interface FormSignature {
  id: string;
  formId: string;
  visitorName: string;
  visitorEmail: string;
  signedAt: string;
  ipAddress: string;
  documentUrl: string;
}

export const DigitalNDAForms: React.FC = () => {
  const [forms, setForms] = useState<DigitalForm[]>([
    {
      id: '1',
      name: 'Standard NDA',
      type: 'nda',
      content: 'This Non-Disclosure Agreement (NDA) is entered into...',
      isActive: true,
      signaturesCount: 15,
      createdAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      name: 'Visitor Consent Form',
      type: 'consent',
      content: 'By signing this form, you consent to...',
      isActive: true,
      signaturesCount: 32,
      createdAt: '2024-01-10T14:30:00Z'
    }
  ]);

  const [signatures, setSignatures] = useState<FormSignature[]>([
    {
      id: '1',
      formId: '1',
      visitorName: 'John Doe',
      visitorEmail: 'john.doe@example.com',
      signedAt: '2024-01-20T09:15:00Z',
      ipAddress: '192.168.1.100',
      documentUrl: '/signed-docs/nda-john-doe-2024.pdf'
    }
  ]);

  const [isCreating, setIsCreating] = useState(false);
  const [newForm, setNewForm] = useState({
    name: '',
    type: 'nda' as const,
    content: ''
  });

  const [selectedForm, setSelectedForm] = useState<DigitalForm | null>(null);
  const [visitorSignature, setVisitorSignature] = useState({
    name: '',
    email: '',
    signature: ''
  });

  const createForm = () => {
    if (!newForm.name || !newForm.content) {
      toast.error('Please fill in all fields');
      return;
    }

    const form: DigitalForm = {
      id: Date.now().toString(),
      name: newForm.name,
      type: newForm.type,
      content: newForm.content,
      isActive: true,
      signaturesCount: 0,
      createdAt: new Date().toISOString()
    };

    setForms(prev => [...prev, form]);
    setNewForm({ name: '', type: 'nda', content: '' });
    setIsCreating(false);
    toast.success('Digital form created successfully');
  };

  const signForm = () => {
    if (!selectedForm || !visitorSignature.name || !visitorSignature.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    const signature: FormSignature = {
      id: Date.now().toString(),
      formId: selectedForm.id,
      visitorName: visitorSignature.name,
      visitorEmail: visitorSignature.email,
      signedAt: new Date().toISOString(),
      ipAddress: '192.168.1.100', // Mock IP
      documentUrl: `/signed-docs/${selectedForm.type}-${visitorSignature.name.replace(' ', '-').toLowerCase()}-${Date.now()}.pdf`
    };

    setSignatures(prev => [...prev, signature]);
    
    // Update form signature count
    setForms(prev =>
      prev.map(form =>
        form.id === selectedForm.id
          ? { ...form, signaturesCount: form.signaturesCount + 1 }
          : form
      )
    );

    setVisitorSignature({ name: '', email: '', signature: '' });
    setSelectedForm(null);
    toast.success('Document signed successfully');
  };

  const downloadSignedDocument = (signature: FormSignature) => {
    // In a real implementation, this would download the actual signed PDF
    toast.success(`Downloading signed document for ${signature.visitorName}`);
  };

  const getFormTypeColor = (type: string) => {
    switch (type) {
      case 'nda': return 'bg-blue-100 text-blue-800';
      case 'consent': return 'bg-green-100 text-green-800';
      case 'waiver': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Form Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Digital Forms Management
            </span>
            <Button onClick={() => setIsCreating(true)} disabled={isCreating}>
              Create New Form
            </Button>
          </CardTitle>
          <CardDescription>
            Create and manage digital NDA, consent, and waiver forms
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isCreating && (
            <div className="space-y-4 p-4 border rounded-lg bg-gray-50 mb-6">
              <Input
                placeholder="Form name"
                value={newForm.name}
                onChange={(e) => setNewForm({...newForm, name: e.target.value})}
              />
              <select
                className="w-full p-2 border rounded-md"
                value={newForm.type}
                onChange={(e) => setNewForm({...newForm, type: e.target.value as any})}
              >
                <option value="nda">Non-Disclosure Agreement</option>
                <option value="consent">Consent Form</option>
                <option value="waiver">Liability Waiver</option>
              </select>
              <Textarea
                placeholder="Form content (supports markdown)"
                value={newForm.content}
                onChange={(e) => setNewForm({...newForm, content: e.target.value})}
                rows={6}
              />
              <div className="flex gap-2">
                <Button onClick={createForm}>Create Form</Button>
                <Button variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {forms.map((form) => (
              <div key={form.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium">{form.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={getFormTypeColor(form.type)}>
                        {form.type.toUpperCase()}
                      </Badge>
                      <Badge variant={form.isActive ? 'default' : 'secondary'}>
                        {form.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="font-medium">{form.signaturesCount}</div>
                    <div className="text-xs text-gray-500">signatures</div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setSelectedForm(form)}>
                      Sign Form
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Form Signing Modal */}
      {selectedForm && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-900">
              Sign: {selectedForm.name}
            </CardTitle>
            <CardDescription className="text-blue-700">
              Digital signature required for {selectedForm.type}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-white p-4 rounded-lg border">
              <h4 className="font-medium mb-2">Document Preview</h4>
              <div className="text-sm text-gray-700 max-h-32 overflow-y-auto">
                {selectedForm.content}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="Full Name"
                value={visitorSignature.name}
                onChange={(e) => setVisitorSignature({...visitorSignature, name: e.target.value})}
              />
              <Input
                type="email"
                placeholder="Email Address"
                value={visitorSignature.email}
                onChange={(e) => setVisitorSignature({...visitorSignature, email: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Digital Signature</label>
              <Input
                placeholder="Type your full name to sign"
                value={visitorSignature.signature}
                onChange={(e) => setVisitorSignature({...visitorSignature, signature: e.target.value})}
              />
              <p className="text-xs text-gray-600">
                By typing your name, you agree to the terms and conditions above
              </p>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={signForm} disabled={!visitorSignature.signature}>
                Sign Document
              </Button>
              <Button variant="outline" onClick={() => setSelectedForm(null)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Signed Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Signed Documents</span>
            <Badge variant="secondary">{signatures.length} signatures</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {signatures.map((signature) => (
              <div key={signature.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div>
                    <h4 className="font-medium">{signature.visitorName}</h4>
                    <p className="text-sm text-gray-600">{signature.visitorEmail}</p>
                    <p className="text-xs text-gray-500">
                      Signed: {new Date(signature.signedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {forms.find(f => f.id === signature.formId)?.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      IP: {signature.ipAddress}
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => downloadSignedDocument(signature)}>
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                </div>
              </div>
            ))}
            
            {signatures.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No documents signed yet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <h3 className="font-medium">Legally Binding</h3>
            <p className="text-sm text-gray-600">Digital signatures with audit trail</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Clock className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <h3 className="font-medium">Instant Processing</h3>
            <p className="text-sm text-gray-600">No waiting for paperwork</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Download className="h-8 w-8 mx-auto mb-2 text-purple-600" />
            <h3 className="font-medium">Secure Storage</h3>
            <p className="text-sm text-gray-600">Encrypted document archival</p>
          </div>
        </Card>
      </div>
    </div>
  );
};
