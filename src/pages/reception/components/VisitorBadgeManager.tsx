
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Search, Plus, RotateCcw, Printer, Download, UserCheck } from 'lucide-react';
import { useVisitorBadges } from '@/hooks/useVisitorBadges';

const VisitorBadgeManager: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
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
      await issueBadge(visitorId);
    } catch (error) {
      // Error handling done in hook
    }
  };

  const handleReturnBadge = async (badgeId: string) => {
    try {
      await returnBadge(badgeId);
    } catch (error) {
      // Error handling done in hook
    }
  };

  React.useEffect(() => {
    fetchBadges();
  }, []);

  const filteredBadges = badges.filter(badge => {
    const visitorName = badge.visitor 
      ? `${badge.visitor.first_name} ${badge.visitor.last_name}`
      : '';
    return badge.badge_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
           visitorName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Visitor Badges</span>
          <Button onClick={fetchBadges} size="sm" variant="outline">
            <RotateCcw className="h-4 w-4 mr-2" />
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
          <div className="text-center py-4">Loading badges...</div>
        ) : (
          <div className="space-y-3">
            {filteredBadges.length === 0 ? (
              <div className="text-center text-gray-500 py-4">
                No badges found
              </div>
            ) : (
              filteredBadges.map((badge) => {
                const visitorName = badge.visitor 
                  ? `${badge.visitor.first_name} ${badge.visitor.last_name}`
                  : 'Unknown Visitor';
                
                return (
                  <div key={badge.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{badge.badge_number}</span>
                        <Badge variant={badge.is_active ? 'default' : 'secondary'}>
                          {badge.is_active ? 'Active' : 'Returned'}
                        </Badge>
                        <Badge variant="outline">{badge.badge_type}</Badge>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        Assigned to: {visitorName}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Issued: {badge.valid_from ? new Date(badge.valid_from).toLocaleString() : new Date(badge.created_at || '').toLocaleString()}
                        {badge.valid_until && (
                          <span className="ml-2">
                            | Expires: {new Date(badge.valid_until).toLocaleString()}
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
                          >
                            <Printer className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadBadgeForVisitor(badge)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReturnBadge(badge.id)}
                          >
                            <UserCheck className="h-4 w-4 mr-1" />
                            Return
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
  );
};

export default VisitorBadgeManager;
