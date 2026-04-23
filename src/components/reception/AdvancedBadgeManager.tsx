import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { QrCode, Printer, Download, UserPlus, Search } from 'lucide-react';
import { useVisitorBadges } from '@/hooks/useVisitorBadges';
import { QRCheckout } from '@/components/visitor/QRCheckout';
import { EmergencyEvacuationPanel } from '@/components/reception/EmergencyEvacuationPanel';

export function AdvancedBadgeManager() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBadgeType, setSelectedBadgeType] = useState('temporary');
  const [accessAreas, setAccessAreas] = useState('lobby,meeting_rooms');
  
  const { 
    badges, 
    loading, 
    fetchBadges, 
    issueBadge, 
    returnBadge, 
    printBadgeForVisitor, 
    downloadBadgeForVisitor 
  } = useVisitorBadges();
  
  const { toast } = useToast();

  const handleIssueBadge = async (visitorId: string) => {
    try {
      const areas = accessAreas.split(',').map(area => area.trim()).filter(Boolean);
      await issueBadge(visitorId, selectedBadgeType, areas);
    } catch (error) {
      // Error handling done in hook
    }
  };

  const filteredBadges = badges.filter(badge => {
    const visitorName = badge.visitor 
      ? `${badge.visitor.first_name} ${badge.visitor.last_name}`
      : '';
    return badge.badge_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
           visitorName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  React.useEffect(() => {
    fetchBadges();
  }, []);

  return (
    <div className="space-y-6">
      {/* Main Badge Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Badge Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Issue New Badge
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="badgeType">Badge Type</Label>
              <Select value={selectedBadgeType} onValueChange={setSelectedBadgeType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="temporary">Temporary</SelectItem>
                  <SelectItem value="day_pass">Day Pass</SelectItem>
                  <SelectItem value="contractor">Contractor</SelectItem>
                  <SelectItem value="vip">VIP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="accessAreas">Access Areas</Label>
              <Input
                id="accessAreas"
                value={accessAreas}
                onChange={(e) => setAccessAreas(e.target.value)}
                placeholder="lobby,meeting_rooms,cafeteria"
              />
              <div className="text-xs text-muted-foreground mt-1">
                Comma-separated list of accessible areas
              </div>
            </div>

            <div className="text-sm text-muted-foreground">
              Select a visitor from the list to issue a badge with these settings.
            </div>
          </CardContent>
        </Card>

        {/* QR Checkout */}
        <QRCheckout onCheckoutComplete={fetchBadges} />

        {/* Emergency Evacuation */}
        <EmergencyEvacuationPanel workspaceName="WorkCentral" />
      </div>

      {/* Badge List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Active Badges</span>
            <Button onClick={fetchBadges} size="sm" variant="outline">
              Refresh
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search badges or visitor names..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8">Loading badges...</div>
          ) : (
            <div className="space-y-3">
              {filteredBadges.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  No badges found
                </div>
              ) : (
                filteredBadges.map((badge) => {
                  const visitorName = badge.visitor 
                    ? `${badge.visitor.first_name} ${badge.visitor.last_name}`
                    : 'Unknown Visitor';
                  
                  return (
                    <div key={badge.id} className="flex items-center justify-between p-4 border rounded-lg bg-white shadow-sm">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-medium text-lg">{badge.badge_number}</span>
                          <Badge variant={badge.is_active ? 'default' : 'secondary'}>
                            {badge.is_active ? 'Active' : 'Returned'}
                          </Badge>
                          <Badge variant="outline" className="capitalize">
                            {badge.badge_type?.replace('_', ' ')}
                          </Badge>
                          {badge.qr_data && (
                            <Badge variant="secondary">
                              <QrCode className="h-3 w-3 mr-1" />
                              QR Enabled
                            </Badge>
                          )}
                        </div>
                        
                        <div className="text-sm text-gray-600 mb-1">
                          <strong>Visitor:</strong> {visitorName}
                        </div>
                        
                        {badge.access_areas && badge.access_areas.length > 0 && (
                          <div className="text-sm text-gray-600 mb-1">
                            <strong>Access:</strong> {badge.access_areas.join(', ')}
                          </div>
                        )}
                        
                        <div className="text-xs text-gray-500">
                          Issued: {badge.valid_from ? new Date(badge.valid_from).toLocaleString() : new Date(badge.created_at || '').toLocaleString()}
                          {badge.valid_until && (
                            <span className="ml-3">
                              Expires: {new Date(badge.valid_until).toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {badge.is_active && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => printBadgeForVisitor(badge)}
                              title="Print Badge"
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => downloadBadgeForVisitor(badge)}
                              title="Download Badge PDF"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => returnBadge(badge.id)}
                            >
                              Return Badge
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}