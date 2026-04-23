import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Monitor,
  Users,
  Clock,
  Shield,
  UserCheck,
  QrCode,
  Camera
} from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';

export const LiveDemoPanel = () => {
  const [demoMode, setDemoMode] = useState<'live' | 'simulated'>('live');
  const [isPlaying, setIsPlaying] = useState(false);
  const { 
    visitors, 
    getActiveVisitors, 
    getTodaysVisitors, 
    isLoading 
  } = useReceptionData();

  const activeVisitors = getActiveVisitors();
  const todaysVisitors = getTodaysVisitors();

  const simulatedData = {
    visitors: [
      { name: 'John Smith', company: 'Tech Corp', type: 'business', status: 'checked_in', time: '09:15 AM' },
      { name: 'Sarah Johnson', company: 'Design Studio', type: 'interview', status: 'checked_in', time: '10:30 AM' },
      { name: 'Mike Chen', company: 'Delivery Plus', type: 'delivery', status: 'checked_out', time: '11:45 AM' },
    ],
    metrics: {
      todayTotal: 24,
      activeNow: 8,
      avgCheckIn: '2.3 min',
      securityScore: '98.5%'
    }
  };

  const displayData = demoMode === 'live' ? {
    visitors: activeVisitors.slice(0, 3).map(v => ({
      name: `${v.first_name} ${v.last_name}`,
      company: v.company || 'N/A',
      type: v.visitor_type || 'business',
      status: v.status,
      time: new Date(v.check_in_time || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    })),
    metrics: {
      todayTotal: todaysVisitors.length,
      activeNow: activeVisitors.length,
      avgCheckIn: '2.1 min',
      securityScore: '97.8%'
    }
  } : simulatedData;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Interactive Demo Center
        </h2>
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg border p-1 bg-muted/20">
            <Button
              variant={demoMode === 'live' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setDemoMode('live')}
              className="h-8 px-3"
            >
              Live Data
            </Button>
            <Button
              variant={demoMode === 'simulated' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setDemoMode('simulated')}
              className="h-8 px-3"
            >
              Simulated
            </Button>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPlaying(!isPlaying)}
            className="h-8"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <Monitor className="mr-2 h-5 w-5" />
                  Live Reception Simulation
                </span>
                <Badge variant={demoMode === 'live' ? 'default' : 'secondary'}>
                  {demoMode === 'live' ? 'Real Data' : 'Demo Mode'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="text-center p-3 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100/50">
                  <Users className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                  <div className="text-lg font-bold text-blue-900">{displayData.metrics.todayTotal}</div>
                  <div className="text-xs text-blue-700">Today's Total</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gradient-to-br from-green-50 to-green-100/50">
                  <UserCheck className="h-6 w-6 text-green-600 mx-auto mb-1" />
                  <div className="text-lg font-bold text-green-900">{displayData.metrics.activeNow}</div>
                  <div className="text-xs text-green-700">Active Now</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100/50">
                  <Clock className="h-6 w-6 text-purple-600 mx-auto mb-1" />
                  <div className="text-lg font-bold text-purple-900">{displayData.metrics.avgCheckIn}</div>
                  <div className="text-xs text-purple-700">Avg Check-in</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100/50">
                  <Shield className="h-6 w-6 text-orange-600 mx-auto mb-1" />
                  <div className="text-lg font-bold text-orange-900">{displayData.metrics.securityScore}</div>
                  <div className="text-xs text-orange-700">Security Score</div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-sm">Recent Check-ins</h4>
                {displayData.visitors.map((visitor, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white text-sm font-medium">
                        {visitor.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{visitor.name}</div>
                        <div className="text-xs text-muted-foreground">{visitor.company}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge 
                        variant={visitor.status === 'checked_in' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {visitor.status.replace('_', ' ')}
                      </Badge>
                      <div className="text-xs text-muted-foreground mt-1">{visitor.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Try the Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2">
                  <QrCode className="h-6 w-6" />
                  <span className="text-sm">QR Check-in</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2">
                  <Camera className="h-6 w-6" />
                  <span className="text-sm">Photo Capture</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2">
                  <UserCheck className="h-6 w-6" />
                  <span className="text-sm">Badge Printing</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Demo Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Simulation Speed</label>
                  <div className="flex gap-2 mt-1">
                    <Button variant="outline" size="sm">1x</Button>
                    <Button variant="outline" size="sm">2x</Button>
                    <Button variant="outline" size="sm">5x</Button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Visitor Volume</label>
                  <Input type="range" min="1" max="50" defaultValue="15" className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">Peak Hours</label>
                  <div className="flex gap-1 mt-1">
                    <Badge variant="outline" className="text-xs">9-11 AM</Badge>
                    <Badge variant="outline" className="text-xs">2-4 PM</Badge>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full">
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset Demo
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>ROI Calculator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Monthly Visitors</label>
                  <Input type="number" placeholder="500" className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">Current Solution Cost</label>
                  <Input type="number" placeholder="$300" className="mt-1" />
                </div>
              </div>
              <div className="p-3 rounded-lg bg-gradient-to-br from-green-50 to-green-100/50">
                <div className="text-center">
                  <div className="text-lg font-bold text-green-900">$1,800</div>
                  <div className="text-xs text-green-700">Annual Savings</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};