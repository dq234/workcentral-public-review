import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { QrCode, Download, Copy, Check, User, Phone, Mail } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import QRCode from 'qrcode';

interface VisitorProfile {
  id: string;
  phone_number?: string;
  email?: string;
  first_name: string;
  last_name: string;
  company?: string;
  qr_code: string;
  visit_count: number;
}

export const VisitorQRCodeGenerator = () => {
  const [searchInput, setSearchInput] = useState('');
  const [visitors, setVisitors] = useState<VisitorProfile[]>([]);
  const [selectedVisitor, setSelectedVisitor] = useState<VisitorProfile | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [isSearching, setIsSearching] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  // Search for visitors
  const searchVisitors = async () => {
    if (!searchInput.trim()) return;

    setIsSearching(true);
    try {
      const { data, error } = await supabase
        .from('visitor_profiles')
        .select('*')
        .or(`first_name.ilike.%${searchInput}%,last_name.ilike.%${searchInput}%,email.ilike.%${searchInput}%,phone_number.ilike.%${searchInput}%,company.ilike.%${searchInput}%`)
        .order('last_visit_at', { ascending: false, nullsFirst: false })
        .limit(10);

      if (error) {
        console.error('Error searching visitors:', error);
        toast({
          title: "Search Error",
          description: "Failed to search visitors",
          variant: "destructive"
        });
        return;
      }

      setVisitors(data || []);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  // Generate QR code for selected visitor
  const generateQRCode = async (visitor: VisitorProfile) => {
    try {
      setSelectedVisitor(visitor);
      
      // QR Code data contains visitor's QR code identifier
      const qrData = `VISITOR:${visitor.qr_code}`;
      
      // Generate QR code as data URL
      const dataUrl = await QRCode.toDataURL(qrData, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      
      setQrCodeDataUrl(dataUrl);

      toast({
        title: "QR Code Generated",
        description: `QR code generated for ${visitor.first_name} ${visitor.last_name}`,
      });
    } catch (error) {
      console.error('QR code generation error:', error);
      toast({
        title: "Generation Error",
        description: "Failed to generate QR code",
        variant: "destructive"
      });
    }
  };

  // Copy QR code to clipboard
  const copyQRCode = async () => {
    if (!selectedVisitor) return;

    try {
      await navigator.clipboard.writeText(selectedVisitor.qr_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      
      toast({
        title: "Copied!",
        description: "QR code copied to clipboard",
      });
    } catch (error) {
      console.error('Copy error:', error);
    }
  };

  // Download QR code as image
  const downloadQRCode = () => {
    if (!qrCodeDataUrl || !selectedVisitor) return;

    const link = document.createElement('a');
    link.download = `${selectedVisitor.first_name}_${selectedVisitor.last_name}_QR.png`;
    link.href = qrCodeDataUrl;
    link.click();

    toast({
      title: "Downloaded",
      description: "QR code downloaded successfully",
    });
  };

  // Handle search on Enter key
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      searchVisitors();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Visitor QR Code Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="search">Search Visitors</Label>
            <div className="flex gap-2 mt-1">
              <Input
                id="search"
                placeholder="Search by name, email, phone, or company..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <Button onClick={searchVisitors} disabled={isSearching || !searchInput.trim()}>
                {isSearching ? 'Searching...' : 'Search'}
              </Button>
            </div>
          </div>

          {/* Search Results */}
          {visitors.length > 0 && (
            <div className="space-y-2">
              <Label>Select Visitor</Label>
              <div className="grid gap-2 max-h-60 overflow-y-auto">
                {visitors.map((visitor) => (
                  <div
                    key={visitor.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 cursor-pointer"
                    onClick={() => generateQRCode(visitor)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-medium">
                          {visitor.first_name} {visitor.last_name}
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center gap-3">
                          {visitor.email && (
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {visitor.email}
                            </span>
                          )}
                          {visitor.phone_number && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {visitor.phone_number}
                            </span>
                          )}
                        </div>
                        {visitor.company && (
                          <div className="text-xs text-muted-foreground">
                            {visitor.company}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        {visitor.visit_count} visits
                      </Badge>
                      <QrCode className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* QR Code Display */}
      {selectedVisitor && qrCodeDataUrl && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>QR Code for {selectedVisitor.first_name} {selectedVisitor.last_name}</span>
              <Badge variant="outline">Code: {selectedVisitor.qr_code}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col md:flex-row gap-6">
              {/* QR Code Image */}
              <div className="flex flex-col items-center space-y-4">
                <div className="p-4 bg-white border rounded-lg">
                  <img 
                    src={qrCodeDataUrl} 
                    alt="Visitor QR Code" 
                    className="w-64 h-64"
                  />
                </div>
                
                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button onClick={copyQRCode} variant="outline" size="sm">
                    {copied ? (
                      <Check className="h-4 w-4 mr-2" />
                    ) : (
                      <Copy className="h-4 w-4 mr-2" />
                    )}
                    {copied ? 'Copied!' : 'Copy Code'}
                  </Button>
                  <Button onClick={downloadQRCode} variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>

              {/* Visitor Information */}
              <div className="flex-1 space-y-4">
                <div>
                  <Label className="text-sm font-medium">Visitor Information</Label>
                  <div className="mt-2 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Name:</span>
                      <span className="text-sm font-medium">
                        {selectedVisitor.first_name} {selectedVisitor.last_name}
                      </span>
                    </div>
                    {selectedVisitor.email && (
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Email:</span>
                        <span className="text-sm">{selectedVisitor.email}</span>
                      </div>
                    )}
                    {selectedVisitor.phone_number && (
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Phone:</span>
                        <span className="text-sm">{selectedVisitor.phone_number}</span>
                      </div>
                    )}
                    {selectedVisitor.company && (
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Company:</span>
                        <span className="text-sm">{selectedVisitor.company}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Visits:</span>
                      <span className="text-sm font-medium">{selectedVisitor.visit_count}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">QR Code:</span>
                      <span className="text-sm font-mono">{selectedVisitor.qr_code}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <Label className="text-xs">Usage Instructions</Label>
                  <ul className="text-xs text-muted-foreground mt-1 space-y-1">
                    <li>• Share this QR code with the visitor</li>
                    <li>• Visitor can scan at kiosk for quick check-in</li>
                    <li>• Code is unique and tied to this visitor profile</li>
                    <li>• No personal data is stored in the QR code</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};