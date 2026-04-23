import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { QrCode, Download, Eye, RefreshCw, User, Calendar, MapPin } from 'lucide-react';
import { useUnifiedPlatformAdvanced } from '@/hooks/useUnifiedPlatformAdvanced';
import { QRCodeData, QRCodeType } from '@/types/unified-platform';
import { format } from 'date-fns';

interface QRCodeManagerProps {
  selectedLocationId?: string;
}

export const QRCodeManager: React.FC<QRCodeManagerProps> = ({
  selectedLocationId
}) => {
  const { generateQRCode, loading } = useUnifiedPlatformAdvanced();
  
  const [generationForm, setGenerationForm] = useState({
    person_profile_id: '',
    qr_type: 'access' as QRCodeType,
    valid_until: '',
    location_specific: false
  });
  
  const [qrCodes, setQrCodes] = useState<QRCodeData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const handleGenerateQR = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!generationForm.person_profile_id) {
      alert('Please select a person for QR code generation');
      return;
    }
    
    const result = await generateQRCode(
      generationForm.person_profile_id,
      generationForm.qr_type,
      generationForm.location_specific ? selectedLocationId : undefined,
      generationForm.valid_until || undefined
    );
    
    if (result) {
      setQrCodes(prev => [result, ...prev]);
      // Reset form
      setGenerationForm({
        person_profile_id: '',
        qr_type: 'access',
        valid_until: '',
        location_specific: false
      });
    }
  };

  const downloadQRCode = (qrCodeData: string, personName: string) => {
    // In a real implementation, this would generate and download a QR code image
    // For now, we'll just copy the QR code data to clipboard
    navigator.clipboard.writeText(qrCodeData);
    alert(`QR code data copied to clipboard: ${qrCodeData}`);
  };

  const getQRTypeIcon = (type: QRCodeType) => {
    switch (type) {
      case 'access': return '🔑';
      case 'service': return '🛎️';
      case 'member': return '👤';
      case 'visitor': return '👋';
    }
  };

  const getQRTypeColor = (type: QRCodeType) => {
    switch (type) {
      case 'access': return 'bg-blue-100 text-blue-800';
      case 'service': return 'bg-green-100 text-green-800';
      case 'member': return 'bg-purple-100 text-purple-800';
      case 'visitor': return 'bg-orange-100 text-orange-800';
    }
  };

  const isExpired = (validUntil?: string) => {
    if (!validUntil) return false;
    return new Date(validUntil) < new Date();
  };

  const filteredQRCodes = qrCodes.filter(qr => 
    !searchQuery || 
    qr.qr_code_data.toLowerCase().includes(searchQuery.toLowerCase()) ||
    qr.person_profile?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    qr.person_profile?.last_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* QR Code Generation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Generate QR Code
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerateQR} className="space-y-4">
            {/* Person Selection */}
            <div className="space-y-2">
              <Label>Select Person</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Search and select person..."
                  value={generationForm.person_profile_id}
                  onChange={(e) => setGenerationForm(prev => ({ 
                    ...prev, 
                    person_profile_id: e.target.value 
                  }))}
                />
                <Button type="button" variant="outline">
                  <User className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* QR Type */}
              <div className="space-y-2">
                <Label htmlFor="qr_type">QR Code Type</Label>
                <Select
                  value={generationForm.qr_type}
                  onValueChange={(value: QRCodeType) => 
                    setGenerationForm(prev => ({ ...prev, qr_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="access">
                      {getQRTypeIcon('access')} Access Code
                    </SelectItem>
                    <SelectItem value="service">
                      {getQRTypeIcon('service')} Service Code
                    </SelectItem>
                    <SelectItem value="member">
                      {getQRTypeIcon('member')} Member Code
                    </SelectItem>
                    <SelectItem value="visitor">
                      {getQRTypeIcon('visitor')} Visitor Code
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Expiry Date */}
              <div className="space-y-2">
                <Label htmlFor="valid_until">Expiry Date (Optional)</Label>
                <Input
                  id="valid_until"
                  type="datetime-local"
                  value={generationForm.valid_until}
                  onChange={(e) => setGenerationForm(prev => ({ 
                    ...prev, 
                    valid_until: e.target.value 
                  }))}
                  min={new Date().toISOString().slice(0, 16)}
                />
              </div>

              {/* Location Specific */}
              <div className="space-y-2">
                <Label>Location Access</Label>
                <div className="flex items-center gap-2 h-10">
                  <input
                    type="checkbox"
                    id="location_specific"
                    checked={generationForm.location_specific}
                    onChange={(e) => setGenerationForm(prev => ({ 
                      ...prev, 
                      location_specific: e.target.checked 
                    }))}
                    className="rounded"
                  />
                  <Label htmlFor="location_specific" className="text-sm">
                    Current location only
                  </Label>
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loading || !generationForm.person_profile_id}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Generating QR Code...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <QrCode className="h-4 w-4" />
                  Generate QR Code
                </div>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* QR Code Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Manage QR Codes ({filteredQRCodes.length})
            </div>
            <Button variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-1" />
              Refresh
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="mb-4">
            <Input
              placeholder="Search QR codes by code or person name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* QR Code List */}
          {filteredQRCodes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <QrCode className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No QR codes generated yet</p>
              <p className="text-sm">Generate QR codes for quick access and services</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQRCodes.map((qr) => (
                <div key={qr.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{getQRTypeIcon(qr.qr_type)}</div>
                      <div>
                        <div className="font-medium">
                          {qr.person_profile?.first_name} {qr.person_profile?.last_name}
                        </div>
                        <div className="text-sm text-muted-foreground font-mono">
                          {qr.qr_code_data}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge className={getQRTypeColor(qr.qr_type)}>
                        {qr.qr_type}
                      </Badge>
                      {isExpired(qr.valid_until) ? (
                        <Badge variant="destructive">Expired</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-green-50 text-green-700">
                          Active
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      Used {qr.usage_count} times
                    </div>
                    {qr.valid_until && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Expires {format(new Date(qr.valid_until), 'MMM dd, yyyy HH:mm')}
                      </div>
                    )}
                    {qr.workspace_location_id && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        Location specific
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadQRCode(
                        qr.qr_code_data, 
                        `${qr.person_profile?.first_name} ${qr.person_profile?.last_name}`
                      )}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Download
                    </Button>
                    
                    <Button variant="outline" size="sm">
                      <Eye className="h-3 w-3 mr-1" />
                      View Details
                    </Button>
                    
                    {!isExpired(qr.valid_until) && (
                      <Button variant="outline" size="sm">
                        Deactivate
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};