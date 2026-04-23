import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Send,
  Eye,
  MessageSquare,
  Download,
  Users,
  Calendar,
  Settings,
  Shield,
  Mail,
  Plus,
  Smartphone,
  Fingerprint,
  Key,
  Lock
} from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { MobileSignatureWorkflow } from './mobile/MobileSignatureWorkflow';
import MultiPartyWorkflow from './MultiPartyWorkflow';
import EmailNotificationSystem from './EmailNotificationSystem';
import SignatureAuditTrail from './SignatureAuditTrail';
import AdvancedFieldTypes from './AdvancedFieldTypes';
import IntegrationHub from './IntegrationHub';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface SignatureDocument {
  id: string;
  title: string;
  template_id: string;
  status: 'draft' | 'sent' | 'in_progress' | 'completed' | 'expired' | 'declined';
  created_at: string;
  expires_at: string;
  recipients: Array<{
    id: string;
    email: string;
    name: string;
    role: 'signer' | 'cc' | 'approver';
    status: 'pending' | 'signed' | 'declined' | 'viewed';
    signed_at?: string;
  }>;
  completion_percentage: number;
  last_activity: string;
}

const SignatureWorkflow: React.FC = () => {
  const [showMobileWorkflow, setShowMobileWorkflow] = useState(false);
  const isMobile = useIsMobile();
  const [documents] = useState<SignatureDocument[]>([
    {
      id: '1',
      title: 'Service Agreement - Acme Corp',
      template_id: '1',
      status: 'in_progress',
      created_at: '2024-01-15',
      expires_at: '2024-01-30',
      recipients: [
        {
          id: '1',
          email: 'john@acmecorp.com',
          name: 'John Smith',
          role: 'signer',
          status: 'signed',
          signed_at: '2024-01-16'
        },
        {
          id: '2',
          email: 'ceo@acmecorp.com',
          name: 'Jane Doe',
          role: 'signer',
          status: 'pending'
        }
      ],
      completion_percentage: 50,
      last_activity: '2024-01-16'
    },
    {
      id: '2',
      title: 'NDA - Beta Partners Inc',
      template_id: '2',
      status: 'completed',
      created_at: '2024-01-10',
      expires_at: '2024-01-25',
      recipients: [
        {
          id: '3',
          email: 'legal@betapartners.com',
          name: 'Mike Johnson',
          role: 'signer',
          status: 'signed',
          signed_at: '2024-01-12'
        }
      ],
      completion_percentage: 100,
      last_activity: '2024-01-12'
    }
  ]);

  const signatureDocuments: { id: string; name: string; content: string; status: 'pending' | 'signed' | 'viewed' }[] = [];

  const handleMobileWorkflowComplete = (signatures: any[]) => {
    console.log('Mobile signatures:', signatures);
    setShowMobileWorkflow(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'in_progress': return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'sent': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'draft': return 'bg-gray-500/10 text-gray-700 border-gray-200';
      case 'expired': return 'bg-red-500/10 text-red-700 border-red-200';
      case 'declined': return 'bg-red-500/10 text-red-700 border-red-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in_progress': return <Clock className="h-4 w-4" />;
      case 'expired': return <AlertCircle className="h-4 w-4" />;
      case 'declined': return <AlertCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getRecipientStatusColor = (status: string) => {
    switch (status) {
      case 'signed': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'pending': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'declined': return 'bg-red-500/10 text-red-700 border-red-200';
      case 'viewed': return 'bg-blue-500/10 text-blue-700 border-blue-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  if (showMobileWorkflow) {
    return (
      <MobileSignatureWorkflow
        documents={signatureDocuments}
        onComplete={handleMobileWorkflowComplete}
        onCancel={() => setShowMobileWorkflow(false)}
        requireIdVerification={true}
        allowPhotographicSignature={true}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Advanced Signature Workflow</h2>
          <p className="text-muted-foreground">
            Multi-party workflows, notifications, field management, and audit trails
          </p>
        </div>
        
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create Workflow
        </Button>
      </div>

      {/* Mobile Experience Button */}
      {isMobile && (
        <Card className="p-4">
          <div className="text-center space-y-3">
            <Smartphone className="h-8 w-8 mx-auto text-primary" />
            <h3 className="font-semibold">Mobile Signature Experience</h3>
            <p className="text-sm text-muted-foreground">
              Try our optimized mobile signature workflow with touch controls and native features
            </p>
            <Button 
              onClick={() => setShowMobileWorkflow(true)}
              className="w-full"
            >
              Start Mobile Workflow
            </Button>
          </div>
        </Card>
      )}

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="mobile">Mobile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="multi-party">Multi-Party</TabsTrigger>
          <TabsTrigger value="fields">Advanced Fields</TabsTrigger>
          <TabsTrigger value="notifications">Email Notifications</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">
                  {documents.filter(d => d.status === 'in_progress').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">
                  {documents.filter(d => d.status === 'completed').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold">
                  {documents.filter(d => d.status === 'expired').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{documents.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Documents Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Recipients</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Last Activity</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{doc.title}</p>
                        <p className="text-sm text-muted-foreground">
                          Created {doc.created_at}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <Badge variant="outline" className={`gap-1 ${getStatusColor(doc.status)}`}>
                      {getStatusIcon(doc.status)}
                      {doc.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      {doc.recipients.map((recipient) => (
                        <div key={recipient.id} className="flex items-center gap-2">
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${getRecipientStatusColor(recipient.status)}`}
                          >
                            {recipient.status}
                          </Badge>
                          <span className="text-sm">{recipient.name}</span>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <Progress value={doc.completion_percentage} className="h-2" />
                      <span className="text-xs text-muted-foreground">
                        {doc.completion_percentage}% complete
                      </span>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {doc.last_activity}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MessageSquare className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
        </TabsContent>

        <TabsContent value="mobile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                Mobile Signature Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Experience our optimized mobile signature workflow with touch controls, haptic feedback, and native app features.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4">
                  <h4 className="font-semibold mb-2">Touch-Optimized Signing</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Smooth signature capture</li>
                    <li>• Gesture navigation</li>
                    <li>• Touch feedback</li>
                    <li>• Responsive design</li>
                  </ul>
                </Card>
                
                <Card className="p-4">
                  <h4 className="font-semibold mb-2">Native App Features</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Haptic feedback</li>
                    <li>• Camera integration</li>
                    <li>• ID verification</li>
                    <li>• Offline capability</li>
                  </ul>
                </Card>
              </div>
              
              <Button 
                onClick={() => setShowMobileWorkflow(true)}
                className="w-full"
                size="lg"
              >
                <Smartphone className="h-4 w-4 mr-2" />
                Try Mobile Workflow
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Advanced Security Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Enhanced security features for document signing including biometric authentication, 
                hardware keys, and advanced encryption.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-4">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Fingerprint className="h-4 w-4" />
                    Biometric Authentication
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Fingerprint verification</li>
                    <li>• Face recognition</li>
                    <li>• Voice authentication</li>
                    <li>• Multi-factor security</li>
                  </ul>
                </Card>
                
                <Card className="p-4">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Key className="h-4 w-4" />
                    Hardware Security Keys
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• FIDO2/WebAuthn support</li>
                    <li>• YubiKey integration</li>
                    <li>• Backup key management</li>
                    <li>• Cross-platform compatibility</li>
                  </ul>
                </Card>
                
                <Card className="p-4">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Advanced Encryption
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• End-to-end encryption</li>
                    <li>• Zero-knowledge architecture</li>
                    <li>• Key rotation policies</li>
                    <li>• Compliance standards</li>
                  </ul>
                </Card>
              </div>
              
              <Button 
                onClick={() => window.open('/security', '_blank')}
                className="w-full"
                size="lg"
              >
                <Shield className="h-4 w-4 mr-2" />
                Open Advanced Security Dashboard
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="multi-party" className="space-y-6">
          <MultiPartyWorkflow />
        </TabsContent>

        <TabsContent value="fields" className="space-y-6">
          <AdvancedFieldTypes
            fields={[]}
            onFieldsChange={() => {}}
            selectedField={null}
            onFieldSelect={() => {}}
          />
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <EmailNotificationSystem />
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <IntegrationHub />
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <SignatureAuditTrail />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SignatureWorkflow;