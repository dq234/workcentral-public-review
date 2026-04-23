import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Clock, 
  User, 
  MapPin, 
  Smartphone, 
  Monitor, 
  FileText, 
  Download,
  Search,
  Filter,
  Calendar,
  CheckCircle,
  AlertCircle,
  Eye,
  PenTool,
  Send,
  Mail,
  Wifi,
  Lock,
  Activity,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { format } from 'date-fns';

interface AuditEvent {
  id: string;
  timestamp: string;
  eventType: 'document_created' | 'document_sent' | 'document_viewed' | 'document_signed' | 'document_completed' | 'reminder_sent' | 'document_declined' | 'document_expired' | 'field_modified' | 'access_granted' | 'authentication_verified';
  actor: {
    id: string;
    name: string;
    email: string;
    role: 'sender' | 'signer' | 'system' | 'admin';
  };
  target: {
    type: 'document' | 'field' | 'signature' | 'system';
    id: string;
    name: string;
  };
  details: {
    description: string;
    changes?: Record<string, { before: any; after: any }>;
    metadata?: Record<string, any>;
  };
  security: {
    ipAddress: string;
    userAgent: string;
    device: string;
    location?: string;
    verified: boolean;
    authenticationType?: 'email' | 'sms' | 'biometric' | 'certificate';
  };
  integrity: {
    hash: string;
    previousHash?: string;
    signature: string;
    tamperProof: boolean;
  };
}

interface CertificateInfo {
  id: string;
  documentId: string;
  certificateNumber: string;
  issuedAt: string;
  validUntil: string;
  algorithm: string;
  keySize: number;
  issuer: string;
  serialNumber: string;
  fingerprint: string;
  status: 'valid' | 'expired' | 'revoked';
}

const SignatureAuditTrail: React.FC = () => {
  const [selectedDocument, setSelectedDocument] = useState<string>('all');
  const [selectedEventType, setSelectedEventType] = useState<string>('all');
  const [selectedActor, setSelectedActor] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());

  // Mock data
  const [auditEvents] = useState<AuditEvent[]>([
    {
      id: '1',
      timestamp: '2024-01-15T10:00:00Z',
      eventType: 'document_created',
      actor: {
        id: 'user1',
        name: 'John Doe',
        email: 'john@company.com',
        role: 'sender'
      },
      target: {
        type: 'document',
        id: 'doc1',
        name: 'Service Agreement - Acme Corp'
      },
      details: {
        description: 'Document created from template and uploaded',
        metadata: {
          templateId: 'template1',
          fileSize: '245KB',
          pageCount: 5
        }
      },
      security: {
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        device: 'Desktop',
        location: 'San Francisco, CA',
        verified: true
      },
      integrity: {
        hash: 'sha256:a1b2c3d4e5f6...',
        signature: 'RSA-2048:signature...',
        tamperProof: true
      }
    },
    {
      id: '2',
      timestamp: '2024-01-15T10:30:00Z',
      eventType: 'document_sent',
      actor: {
        id: 'user1',
        name: 'John Doe',
        email: 'john@company.com',
        role: 'sender'
      },
      target: {
        type: 'document',
        id: 'doc1',
        name: 'Service Agreement - Acme Corp'
      },
      details: {
        description: 'Document sent to 2 signers for electronic signature',
        metadata: {
          recipientCount: 2,
          expirationDate: '2024-01-30',
          signingOrder: 'sequential'
        }
      },
      security: {
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        device: 'Desktop',
        location: 'San Francisco, CA',
        verified: true,
        authenticationType: 'email'
      },
      integrity: {
        hash: 'sha256:b2c3d4e5f6a1...',
        previousHash: 'sha256:a1b2c3d4e5f6...',
        signature: 'RSA-2048:signature...',
        tamperProof: true
      }
    },
    {
      id: '3',
      timestamp: '2024-01-15T14:15:00Z',
      eventType: 'document_viewed',
      actor: {
        id: 'signer1',
        name: 'Jane Smith',
        email: 'jane@acme.com',
        role: 'signer'
      },
      target: {
        type: 'document',
        id: 'doc1',
        name: 'Service Agreement - Acme Corp'
      },
      details: {
        description: 'Document accessed via secure signing link',
        metadata: {
          accessMethod: 'email_link',
          viewDuration: '5 minutes'
        }
      },
      security: {
        ipAddress: '203.0.113.45',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)',
        device: 'Mobile',
        location: 'New York, NY',
        verified: true,
        authenticationType: 'email'
      },
      integrity: {
        hash: 'sha256:c3d4e5f6a1b2...',
        previousHash: 'sha256:b2c3d4e5f6a1...',
        signature: 'RSA-2048:signature...',
        tamperProof: true
      }
    },
    {
      id: '4',
      timestamp: '2024-01-15T14:45:00Z',
      eventType: 'document_signed',
      actor: {
        id: 'signer1',
        name: 'Jane Smith',
        email: 'jane@acme.com',
        role: 'signer'
      },
      target: {
        type: 'signature',
        id: 'sig1',
        name: 'Signature Field #1'
      },
      details: {
        description: 'Electronic signature applied to document',
        changes: {
          signatureStatus: { before: 'pending', after: 'signed' },
          signedAt: { before: null, after: '2024-01-15T14:45:00Z' }
        },
        metadata: {
          signatureMethod: 'drawn',
          signatureCoordinates: { x: 150, y: 200, page: 2 },
          biometricData: 'encrypted'
        }
      },
      security: {
        ipAddress: '203.0.113.45',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)',
        device: 'Mobile',
        location: 'New York, NY',
        verified: true,
        authenticationType: 'biometric'
      },
      integrity: {
        hash: 'sha256:d4e5f6a1b2c3...',
        previousHash: 'sha256:c3d4e5f6a1b2...',
        signature: 'RSA-2048:signature...',
        tamperProof: true
      }
    }
  ]);

  const [certificate] = useState<CertificateInfo>({
    id: 'cert1',
    documentId: 'doc1',
    certificateNumber: 'DSC-2024-001548',
    issuedAt: '2024-01-15T14:45:00Z',
    validUntil: '2034-01-15T14:45:00Z',
    algorithm: 'SHA-256 with RSA',
    keySize: 2048,
    issuer: 'Electronic Signature Certificate Authority',
    serialNumber: '1A2B3C4D5E6F7890',
    fingerprint: 'SHA1: 12:34:56:78:90:AB:CD:EF:12:34:56:78:90:AB:CD:EF:12:34:56:78',
    status: 'valid'
  });

  const toggleEventExpansion = (eventId: string) => {
    const newExpanded = new Set(expandedEvents);
    if (newExpanded.has(eventId)) {
      newExpanded.delete(eventId);
    } else {
      newExpanded.add(eventId);
    }
    setExpandedEvents(newExpanded);
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'document_created': return <FileText className="h-4 w-4 text-blue-500" />;
      case 'document_sent': return <Send className="h-4 w-4 text-green-500" />;
      case 'document_viewed': return <Eye className="h-4 w-4 text-purple-500" />;
      case 'document_signed': return <PenTool className="h-4 w-4 text-orange-500" />;
      case 'document_completed': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'reminder_sent': return <Mail className="h-4 w-4 text-yellow-500" />;
      case 'document_declined': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'authentication_verified': return <Lock className="h-4 w-4 text-indigo-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getEventColor = (eventType: string) => {
    switch (eventType) {
      case 'document_created': return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'document_sent': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'document_viewed': return 'bg-purple-500/10 text-purple-700 border-purple-200';
      case 'document_signed': return 'bg-orange-500/10 text-orange-700 border-orange-200';
      case 'document_completed': return 'bg-green-600/10 text-green-800 border-green-300';
      case 'reminder_sent': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'document_declined': return 'bg-red-500/10 text-red-700 border-red-200';
      case 'authentication_verified': return 'bg-indigo-500/10 text-indigo-700 border-indigo-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getDeviceIcon = (device: string) => {
    switch (device.toLowerCase()) {
      case 'mobile': return <Smartphone className="h-4 w-4" />;
      case 'desktop': return <Monitor className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  const filteredEvents = auditEvents.filter(event => {
    const matchesDocument = selectedDocument === 'all' || event.target.id === selectedDocument;
    const matchesEventType = selectedEventType === 'all' || event.eventType === selectedEventType;
    const matchesActor = selectedActor === 'all' || event.actor.email === selectedActor;
    const matchesSearch = searchQuery === '' || 
      event.details.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.actor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.target.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesDocument && matchesEventType && matchesActor && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Signature Audit Trail
          </h2>
          <p className="text-muted-foreground">
            Complete audit log with cryptographic verification and compliance reporting
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
          <Button variant="outline" className="gap-2">
            <FileText className="h-4 w-4" />
            Certificate
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  className="pl-10"
                  placeholder="Search events..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="document">Document</Label>
              <Select value={selectedDocument} onValueChange={setSelectedDocument}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Documents</SelectItem>
                  <SelectItem value="doc1">Service Agreement - Acme Corp</SelectItem>
                  <SelectItem value="doc2">NDA - Beta Partners</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="event-type">Event Type</Label>
              <Select value={selectedEventType} onValueChange={setSelectedEventType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  <SelectItem value="document_created">Document Created</SelectItem>
                  <SelectItem value="document_sent">Document Sent</SelectItem>
                  <SelectItem value="document_viewed">Document Viewed</SelectItem>
                  <SelectItem value="document_signed">Document Signed</SelectItem>
                  <SelectItem value="document_completed">Document Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="actor">Actor</Label>
              <Select value={selectedActor} onValueChange={setSelectedActor}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="john@company.com">John Doe</SelectItem>
                  <SelectItem value="jane@acme.com">Jane Smith</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Certificate Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Digital Certificate Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Certificate Number</Label>
              <p className="font-mono text-sm">{certificate.certificateNumber}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Algorithm</Label>
              <p className="text-sm">{certificate.algorithm}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Status</Label>
              <Badge 
                variant="outline" 
                className={certificate.status === 'valid' ? 'text-green-700 border-green-200' : 'text-red-700 border-red-200'}
              >
                {certificate.status}
              </Badge>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Issued</Label>
              <p className="text-sm">{format(new Date(certificate.issuedAt), 'PPP')}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Valid Until</Label>
              <p className="text-sm">{format(new Date(certificate.validUntil), 'PPP')}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Key Size</Label>
              <p className="text-sm">{certificate.keySize} bits</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Events */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">
              Audit Events ({filteredEvents.length})
            </CardTitle>
            <Badge variant="outline" className="text-green-700 border-green-200">
              Tamper-Proof Verified
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredEvents.map((event) => (
              <Collapsible key={event.id}>
                <div className="border border-border rounded-lg">
                  <CollapsibleTrigger
                    className="w-full p-4 flex items-center justify-between hover:bg-accent/50 transition-colors"
                    onClick={() => toggleEventExpansion(event.id)}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex items-center gap-2">
                        {getEventIcon(event.eventType)}
                        {expandedEvents.has(event.id) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </div>
                      
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className={getEventColor(event.eventType)}>
                            {event.eventType.replace('_', ' ')}
                          </Badge>
                          <span className="text-sm font-medium">{event.details.description}</span>
                        </div>
                        
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {event.actor.name}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(event.timestamp), 'PPp')}
                          </div>
                          <div className="flex items-center gap-1">
                            {getDeviceIcon(event.security.device)}
                            {event.security.device}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {event.security.location}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {event.security.verified && (
                        <Badge variant="outline" className="text-green-700 border-green-200">
                          <Shield className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                      {event.integrity.tamperProof && (
                        <Badge variant="outline" className="text-blue-700 border-blue-200">
                          <Lock className="h-3 w-3 mr-1" />
                          Sealed
                        </Badge>
                      )}
                    </div>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent>
                    <div className="px-4 pb-4 space-y-4 border-t bg-muted/20">
                      {/* Event Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-medium mb-2">Event Details</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Target:</span>
                              <span>{event.target.name}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Actor Role:</span>
                              <span>{event.actor.role}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Target Type:</span>
                              <span>{event.target.type}</span>
                            </div>
                          </div>
                          
                          {event.details.metadata && (
                            <div className="mt-4">
                              <h5 className="font-medium mb-2">Metadata</h5>
                              <div className="space-y-1 text-sm">
                                {Object.entries(event.details.metadata).map(([key, value]) => (
                                  <div key={key} className="flex justify-between">
                                    <span className="text-muted-foreground">{key}:</span>
                                    <span>{String(value)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div>
                          <h4 className="font-medium mb-2">Security Information</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">IP Address:</span>
                              <span className="font-mono">{event.security.ipAddress}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Device:</span>
                              <span>{event.security.device}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Authentication:</span>
                              <span>{event.security.authenticationType || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Verified:</span>
                              <Badge variant="outline" className={
                                event.security.verified 
                                  ? 'text-green-700 border-green-200' 
                                  : 'text-red-700 border-red-200'
                              }>
                                {event.security.verified ? 'Yes' : 'No'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Changes */}
                      {event.details.changes && (
                        <div>
                          <h4 className="font-medium mb-2">Changes Made</h4>
                          <div className="space-y-2">
                            {Object.entries(event.details.changes).map(([field, change]) => (
                              <div key={field} className="text-sm border border-border rounded p-2">
                                <div className="font-medium">{field}</div>
                                <div className="grid grid-cols-2 gap-2 mt-1">
                                  <div>
                                    <span className="text-muted-foreground">Before:</span>
                                    <span className="ml-2 font-mono">{String(change.before)}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">After:</span>
                                    <span className="ml-2 font-mono">{String(change.after)}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Cryptographic Hash */}
                      <div>
                        <h4 className="font-medium mb-2">Cryptographic Integrity</h4>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Event Hash:</span>
                            <p className="font-mono text-xs mt-1 break-all">{event.integrity.hash}</p>
                          </div>
                          {event.integrity.previousHash && (
                            <div>
                              <span className="text-muted-foreground">Previous Hash:</span>
                              <p className="font-mono text-xs mt-1 break-all">{event.integrity.previousHash}</p>
                            </div>
                          )}
                          <div>
                            <span className="text-muted-foreground">Digital Signature:</span>
                            <p className="font-mono text-xs mt-1 break-all">{event.integrity.signature}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SignatureAuditTrail;