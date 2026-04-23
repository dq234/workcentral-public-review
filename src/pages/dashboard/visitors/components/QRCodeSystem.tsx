
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { QrCode, Scan, Download, Users, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface VisitorQRCode {
  id: string;
  visitor_id: string;
  qr_code: string;
  created_at: string;
  scans_count: number;
  last_scanned: string | null;
  visitor_name: string;
  visitor_email: string;
}

export const QRCodeSystem: React.FC = () => {
  const [qrCodes, setQrCodes] = useState<VisitorQRCode[]>([]);
  const [scanInput, setScanInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedVisitor, setSelectedVisitor] = useState<any>(null);

  useEffect(() => {
    fetchQRCodes();
  }, []);

  const fetchQRCodes = async () => {
    try {
      // Empty state — QR codes are generated via the UI
      setQrCodes([]);
    } catch (error) {
      console.error('Error fetching QR codes:', error);
      toast.error('Failed to load QR codes');
    }
  };

  const generateQRCode = async () => {
    if (!selectedVisitor) {
      toast.error('Please select a visitor first');
      return;
    }

    setIsGenerating(true);
    try {
      // Generate unique QR code
      const qrCode = `QR-${Date.now()}-${crypto.randomUUID().substring(0, 4).toUpperCase()}`;
      
      // In a real implementation, you would:
      // 1. Generate QR code image using a library like qrcode
      // 2. Save to database
      // 3. Optionally send to visitor via email/SMS
      
      const newQRCode: VisitorQRCode = {
        id: Date.now().toString(),
        visitor_id: selectedVisitor.id,
        qr_code: qrCode,
        created_at: new Date().toISOString(),
        scans_count: 0,
        last_scanned: null,
        visitor_name: selectedVisitor.name,
        visitor_email: selectedVisitor.email
      };

      setQrCodes(prev => [newQRCode, ...prev]);
      toast.success('QR code generated successfully!');
      
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast.error('Failed to generate QR code');
    } finally {
      setIsGenerating(false);
    }
  };

  const scanQRCode = async () => {
    if (!scanInput.trim()) {
      toast.error('Please enter a QR code to scan');
      return;
    }

    try {
      const qrCode = qrCodes.find(qr => qr.qr_code === scanInput.trim());
      
      if (!qrCode) {
        toast.error('QR code not found');
        return;
      }

      // Update scan count and last scanned time
      const updatedQRCodes = qrCodes.map(qr => 
        qr.id === qrCode.id 
          ? { 
              ...qr, 
              scans_count: qr.scans_count + 1, 
              last_scanned: new Date().toISOString() 
            }
          : qr
      );
      
      setQrCodes(updatedQRCodes);

      // Create visitor check-in record
      await supabase
        .from('physical_visitors')
        .insert({
          first_name: qrCode.visitor_name.split(' ')[0],
          last_name: qrCode.visitor_name.split(' ').slice(1).join(' '),
          email: qrCode.visitor_email,
          visitor_type: 'business',
          purpose_of_visit: 'QR code check-in',
          status: 'checked_in',
          check_in_time: new Date().toISOString(),
          pre_registered: true
        });

      toast.success(`Check-in successful for ${qrCode.visitor_name}!`);
      setScanInput('');
      
    } catch (error) {
      console.error('Error scanning QR code:', error);
      toast.error('Failed to process QR code scan');
    }
  };

  const downloadQRCode = (qrCode: string) => {
    // In a real implementation, you would generate and download the actual QR code image
    // For demo purposes, we'll just show a success message
    toast.success(`QR code ${qrCode} download started`);
  };

  return (
    <div className="space-y-6">
      {/* QR Code Scanner */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scan className="h-5 w-5" />
            QR Code Scanner
          </CardTitle>
          <CardDescription>
            Scan visitor QR codes for instant check-in
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Enter QR code or scan with camera"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              className="flex-1"
            />
            <Button onClick={scanQRCode} className="flex items-center gap-2">
              <Scan className="h-4 w-4" />
              Scan
            </Button>
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <QrCode className="h-12 w-12 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-gray-600">
              Point camera at QR code or enter code manually
            </p>
          </div>
        </CardContent>
      </Card>

      {/* QR Code Generator */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Generate QR Codes
          </CardTitle>
          <CardDescription>
            Create QR codes for registered visitors
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Select Visitor</label>
              <select 
                className="w-full p-2 border rounded-md"
                onChange={(e) => setSelectedVisitor(JSON.parse(e.target.value || 'null'))}
              >
                <option value="">Choose a visitor...</option>
                <option value='{"id":"v1","name":"John Doe","email":"john.doe@example.com"}'>
                  John Doe - john.doe@example.com
                </option>
                <option value='{"id":"v2","name":"Jane Smith","email":"jane.smith@example.com"}'>
                  Jane Smith - jane.smith@example.com
                </option>
              </select>
            </div>
            
            <div className="flex items-end">
              <Button 
                onClick={generateQRCode} 
                disabled={isGenerating || !selectedVisitor}
                className="w-full"
              >
                {isGenerating ? 'Generating...' : 'Generate QR Code'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Generated QR Codes List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Generated QR Codes
            </span>
            <Badge variant="secondary">
              {qrCodes.length} codes
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {qrCodes.map((qr) => (
              <div key={qr.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                    <QrCode className="h-6 w-6 text-gray-600" />
                  </div>
                  <div>
                    <h4 className="font-medium">{qr.visitor_name}</h4>
                    <p className="text-sm text-gray-600">{qr.visitor_email}</p>
                    <p className="text-xs text-gray-500">Code: {qr.qr_code}</p>
                  </div>
                </div>
                
                <div className="text-right space-y-2">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="font-medium">{qr.scans_count}</div>
                      <div className="text-xs text-gray-500">scans</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">
                        {qr.last_scanned ? (
                          <Clock className="h-4 w-4 text-green-500" />
                        ) : (
                          <Clock className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        {qr.last_scanned ? 'used' : 'unused'}
                      </div>
                    </div>
                  </div>
                  
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => downloadQRCode(qr.qr_code)}
                    className="flex items-center gap-1"
                  >
                    <Download className="h-3 w-3" />
                    Download
                  </Button>
                </div>
              </div>
            ))}
            
            {qrCodes.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <QrCode className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No QR codes generated yet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <Scan className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <h3 className="font-medium">Fast Scanning</h3>
            <p className="text-sm text-gray-600">Instant check-in with QR codes</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Download className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <h3 className="font-medium">Downloadable</h3>
            <p className="text-sm text-gray-600">Send QR codes via email/SMS</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Clock className="h-8 w-8 mx-auto mb-2 text-purple-600" />
            <h3 className="font-medium">Usage Tracking</h3>
            <p className="text-sm text-gray-600">Monitor scan frequency</p>
          </div>
        </Card>
      </div>
    </div>
  );
};
