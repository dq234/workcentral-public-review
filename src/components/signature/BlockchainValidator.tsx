import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Shield, 
  CheckCircle, 
  Clock, 
  Hash,
  Link,
  Download,
  Search,
  AlertCircle,
  Copy,
  Zap,
  Database
} from 'lucide-react';
import { toast } from 'sonner';

interface BlockchainRecord {
  id: string;
  documentId: string;
  documentTitle: string;
  hash: string;
  timestamp: string;
  blockNumber: string;
  transactionHash: string;
  signers: string[];
  status: 'pending' | 'confirmed' | 'verified';
  networkFee: string;
}

interface ValidationResult {
  isValid: boolean;
  confidence: number;
  details: string[];
  timestamp: string;
}

const BlockchainValidator: React.FC = () => {
  const [activeTab, setActiveTab] = useState('records');
  const [searchHash, setSearchHash] = useState('');
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const blockchainRecords: BlockchainRecord[] = [
    {
      id: '1',
      documentId: 'DOC-001',
      documentTitle: 'Software License Agreement',
      hash: '0x8f7a9b2c1d4e5f6a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a',
      timestamp: '2024-01-15T14:30:00Z',
      blockNumber: '18,234,567',
      transactionHash: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
      signers: ['john.doe@company.com', 'jane.smith@vendor.com'],
      status: 'confirmed',
      networkFee: '0.0012 ETH'
    },
    {
      id: '2',
      documentId: 'DOC-002',
      documentTitle: 'Employment Contract - Sarah Wilson',
      hash: '0x9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8d',
      timestamp: '2024-01-15T13:45:00Z',
      blockNumber: '18,234,555',
      transactionHash: '0x2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c',
      signers: ['hr@company.com', 'sarah.wilson@email.com'],
      status: 'confirmed',
      networkFee: '0.0008 ETH'
    },
    {
      id: '3',
      documentId: 'DOC-003',
      documentTitle: 'Confidentiality Agreement',
      hash: '0x7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8d7c6b',
      timestamp: '2024-01-15T12:20:00Z',
      blockNumber: '18,234,542',
      transactionHash: '0x3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d',
      signers: ['legal@company.com'],
      status: 'pending',
      networkFee: '0.0015 ETH'
    }
  ];

  const validateDocument = async () => {
    if (!searchHash) {
      toast.error('Please enter a document hash to validate');
      return;
    }

    setIsValidating(true);
    
    // Simulate blockchain validation
    setTimeout(() => {
      const record = blockchainRecords.find(r => r.hash === searchHash);
      
      if (record) {
        setValidationResult({
          isValid: true,
          confidence: 99.8,
          details: [
            'Document hash found on blockchain',
            `Confirmed in block ${record.blockNumber}`,
            `Transaction: ${record.transactionHash}`,
            `Signed by ${record.signers.length} parties`,
            'Cryptographic integrity verified',
            'Timestamp validated against network consensus'
          ],
          timestamp: new Date().toISOString()
        });
      } else {
        setValidationResult({
          isValid: false,
          confidence: 0,
          details: [
            'Document hash not found on blockchain',
            'No matching transaction records',
            'Document may not be blockchain-verified'
          ],
          timestamp: new Date().toISOString()
        });
      }
      
      setIsValidating(false);
    }, 2000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const downloadCertificate = (record: BlockchainRecord) => {
    const certificate = {
      documentId: record.documentId,
      documentTitle: record.documentTitle,
      blockchainHash: record.hash,
      blockNumber: record.blockNumber,
      transactionHash: record.transactionHash,
      timestamp: record.timestamp,
      signers: record.signers,
      verification: {
        platform: 'SecureSign Blockchain Validator',
        algorithm: 'SHA-256 + Ethereum',
        status: 'VERIFIED',
        validatedAt: new Date().toISOString()
      }
    };

    const blob = new Blob([JSON.stringify(certificate, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `blockchain-certificate-${record.documentId}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Blockchain certificate downloaded');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      default:
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Blockchain Validator</h2>
          <p className="text-muted-foreground">Immutable audit trails and document verification</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-green-50 text-green-700">
            <Database className="h-3 w-3 mr-1" />
            Ethereum Network
          </Badge>
          <Badge variant="outline" className="bg-blue-50 text-blue-700">
            <Shield className="h-3 w-3 mr-1" />
            256-bit Encryption
          </Badge>
        </div>
      </div>

      {/* Document Validation Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Document Validation
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Verify document authenticity using blockchain hash
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Label>Document Hash</Label>
              <Input
                value={searchHash}
                onChange={(e) => setSearchHash(e.target.value)}
                placeholder="Enter document hash (0x...)"
                className="font-mono text-sm"
              />
            </div>
            <Button 
              onClick={validateDocument}
              disabled={isValidating}
              className="mt-6"
            >
              {isValidating ? (
                <Clock className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              Validate
            </Button>
          </div>

          {validationResult && (
            <Card className={`border-2 ${validationResult.isValid ? 'border-green-200' : 'border-red-200'}`}>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  {validationResult.isValid ? (
                    <CheckCircle className="h-6 w-6 text-green-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-6 w-6 text-red-600 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <h4 className="font-medium text-lg">
                      {validationResult.isValid ? 'Document Verified' : 'Verification Failed'}
                    </h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Confidence: {validationResult.confidence}% • Validated at {new Date(validationResult.timestamp).toLocaleString()}
                    </p>
                    <ul className="space-y-1">
                      {validationResult.details.map((detail, index) => (
                        <li key={index} className="text-sm flex items-center gap-2">
                          <div className="w-1 h-1 bg-current rounded-full" />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Blockchain Records */}
      <Card>
        <CardHeader>
          <CardTitle>Blockchain Records</CardTitle>
          <p className="text-sm text-muted-foreground">
            All documents registered on the blockchain with immutable proof
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {blockchainRecords.map((record) => (
              <Card key={record.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{record.documentTitle}</h4>
                      <Badge className={getStatusColor(record.status)}>
                        {getStatusIcon(record.status)}
                        <span className="ml-1">{record.status}</span>
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-2">
                        <div>
                          <Label className="text-xs text-muted-foreground">Document ID</Label>
                          <div className="font-mono">{record.documentId}</div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Block Number</Label>
                          <div className="font-mono">{record.blockNumber}</div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Network Fee</Label>
                          <div className="font-mono">{record.networkFee}</div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div>
                          <Label className="text-xs text-muted-foreground">Blockchain Hash</Label>
                          <div className="font-mono text-xs flex items-center gap-2">
                            <span className="truncate">{record.hash}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(record.hash)}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Transaction Hash</Label>
                          <div className="font-mono text-xs flex items-center gap-2">
                            <span className="truncate">{record.transactionHash}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(record.transactionHash)}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Signers</Label>
                          <div className="text-xs">{record.signers.join(', ')}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2 ml-4">
                    <Button size="sm" variant="outline" onClick={() => setSearchHash(record.hash)}>
                      <Search className="h-3 w-3 mr-1" />
                      Verify
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => downloadCertificate(record)}>
                      <Download className="h-3 w-3 mr-1" />
                      Certificate
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BlockchainValidator;