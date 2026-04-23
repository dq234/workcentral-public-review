import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Users, Printer, Download, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getCurrentVisitors, printEvacuationList, downloadEvacuationList, type EvacuationVisitor } from '@/utils/evacuationList';

interface EmergencyEvacuationPanelProps {
  workspaceId?: string;
  workspaceName?: string;
}

export function EmergencyEvacuationPanel({ workspaceId, workspaceName }: EmergencyEvacuationPanelProps) {
  const [visitors, setVisitors] = useState<EvacuationVisitor[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const { toast } = useToast();

  const fetchCurrentVisitors = async () => {
    setLoading(true);
    try {
      const currentVisitors = await getCurrentVisitors(workspaceId);
      setVisitors(currentVisitors);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching visitors:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch current visitors',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePrintList = async () => {
    try {
      await printEvacuationList(visitors, workspaceName);
      toast({
        title: 'List Sent to Printer',
        description: 'Evacuation list is being printed'
      });
    } catch (error) {
      toast({
        title: 'Print Error',
        description: 'Failed to print evacuation list',
        variant: 'destructive'
      });
    }
  };

  const handleDownloadList = async () => {
    try {
      await downloadEvacuationList(visitors, workspaceName);
      toast({
        title: 'List Downloaded',
        description: 'Evacuation list saved to downloads'
      });
    } catch (error) {
      toast({
        title: 'Download Error',
        description: 'Failed to download evacuation list',
        variant: 'destructive'
      });
    }
  };

  useEffect(() => {
    fetchCurrentVisitors();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchCurrentVisitors, 30000);
    return () => clearInterval(interval);
  }, [workspaceId]);

  const criticalCount = visitors.filter(v => v.visitor_type === 'vip').length;
  const businessCount = visitors.filter(v => v.visitor_type === 'business').length;
  const otherCount = visitors.length - criticalCount - businessCount;

  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-800">
          <AlertTriangle className="h-5 w-5" />
          Emergency Evacuation List
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Status */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-3 rounded-lg border">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Total Visitors</span>
            </div>
            <div className="text-2xl font-bold text-blue-600">{visitors.length}</div>
          </div>
          
          <div className="bg-white p-3 rounded-lg border">
            <div className="text-sm text-muted-foreground">Last Updated</div>
            <div className="text-sm font-medium">
              {lastUpdated.toLocaleTimeString()}
            </div>
          </div>
        </div>

        {/* Visitor Breakdown */}
        <div className="space-y-2">
          <div className="text-sm font-medium">Visitor Types:</div>
          <div className="flex flex-wrap gap-2">
            {criticalCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                VIP: {criticalCount}
              </Badge>
            )}
            {businessCount > 0 && (
              <Badge variant="default" className="text-xs">
                Business: {businessCount}
              </Badge>
            )}
            {otherCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                Other: {otherCount}
              </Badge>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 gap-2">
          <Button
            onClick={fetchCurrentVisitors}
            disabled={loading}
            variant="outline"
            size="sm"
            className="w-full"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh List
          </Button>
          
          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={handlePrintList}
              variant="default"
              size="sm"
              className="bg-orange-600 hover:bg-orange-700"
            >
              <Printer className="h-4 w-4 mr-2" />
              Print List
            </Button>
            
            <Button
              onClick={handleDownloadList}
              variant="outline"
              size="sm"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>

        {/* Emergency Instructions */}
        <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
          <div className="text-xs text-red-800">
            <strong>Emergency Protocol:</strong>
            <br />
            1. Print/download current list immediately
            <br />
            2. Account for all visitors at muster point
            <br />
            3. Report to emergency coordinator
            <br />
            4. Do not re-enter building until cleared
          </div>
        </div>

        {/* Recent Visitors Preview */}
        {visitors.length > 0 && (
          <div className="bg-white p-3 rounded-lg border">
            <div className="text-sm font-medium mb-2">Recent Check-ins:</div>
            <div className="space-y-1 max-h-20 overflow-y-auto">
              {visitors.slice(0, 3).map(visitor => (
                <div key={visitor.id} className="text-xs flex justify-between">
                  <span>{visitor.first_name} {visitor.last_name}</span>
                  <span className="text-muted-foreground">
                    {new Date(visitor.check_in_time).toLocaleTimeString()}
                  </span>
                </div>
              ))}
              {visitors.length > 3 && (
                <div className="text-xs text-muted-foreground">
                  ...and {visitors.length - 3} more
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}