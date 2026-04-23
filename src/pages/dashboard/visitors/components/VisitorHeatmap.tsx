
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Users, Clock, MapPin, TrendingUp } from 'lucide-react';

interface HeatmapData {
  area: string;
  visitors: number;
  averageTime: number;
  peakHour: string;
  temperature: 'low' | 'medium' | 'high';
}

interface VisitorFlow {
  time: string;
  lobby: number;
  elevator: number;
  meetingRooms: number;
  cafeteria: number;
  restrooms: number;
}

export const VisitorHeatmap: React.FC = () => {
  const [heatmapData] = useState<HeatmapData[]>([]);
  const [visitorFlow] = useState<VisitorFlow[]>([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState('today');
  const [realTimeMode, setRealTimeMode] = useState(false);

  const getTemperatureColor = (temperature: string) => {
    switch (temperature) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getTemperatureIntensity = (temperature: string) => {
    switch (temperature) {
      case 'high': return 'bg-red-100 border-red-300';
      case 'medium': return 'bg-yellow-100 border-yellow-300';
      case 'low': return 'bg-green-100 border-green-300';
      default: return 'bg-gray-100 border-gray-300';
    }
  };

  const maxFlow = visitorFlow.length > 0 
    ? Math.max(...visitorFlow.flatMap(f => [f.lobby, f.elevator, f.meetingRooms, f.cafeteria, f.restrooms]))
    : 1;

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Visitor Heatmap Analytics
            </span>
            <div className="flex items-center gap-2">
              <Badge variant={realTimeMode ? 'default' : 'secondary'}>
                {realTimeMode ? 'Live' : 'Static'}
              </Badge>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setRealTimeMode(!realTimeMode)}
              >
                {realTimeMode ? 'Stop Live' : 'Go Live'}
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Real-time visitor location and movement analytics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Time Range:</span>
              <select 
                className="p-2 border rounded-md text-sm"
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
              >
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>
            </div>
            
            <div className="flex items-center gap-4 ml-8">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm">Low Activity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm">Medium Activity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm">High Activity</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Area Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Area Activity Heatmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          {heatmapData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No heatmap data available</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {heatmapData.map((area, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 ${getTemperatureIntensity(area.temperature)}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium">{area.area}</h4>
                    <div className={`w-3 h-3 rounded-full ${getTemperatureColor(area.temperature)}`} />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Current Visitors:</span>
                      <span className="font-medium">{area.visitors}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Avg Time:</span>
                      <span className="font-medium">{area.averageTime}m</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Peak Hour:</span>
                      <span className="font-medium">{area.peakHour}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Visitor Flow Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Visitor Flow Timeline
          </CardTitle>
          <CardDescription>
            Hourly visitor distribution across different areas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {visitorFlow.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No flow data available</p>
          ) : (
            <div className="space-y-4">
              {visitorFlow.map((flow, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{flow.time}</span>
                    <span className="text-xs text-gray-500">
                      Total: {flow.lobby + flow.elevator + flow.meetingRooms + flow.cafeteria + flow.restrooms}
                    </span>
                  </div>
                  
                  <div className="space-y-1">
                    {[
                      { label: 'Lobby', value: flow.lobby, color: 'bg-blue-500' },
                      { label: 'Elevator', value: flow.elevator, color: 'bg-green-500' },
                      { label: 'Meetings', value: flow.meetingRooms, color: 'bg-purple-500' },
                      { label: 'Cafeteria', value: flow.cafeteria, color: 'bg-orange-500' },
                      { label: 'Restrooms', value: flow.restrooms, color: 'bg-red-500' },
                    ].map(item => (
                      <div key={item.label} className="flex items-center gap-2">
                        <span className="text-xs w-20 text-gray-600">{item.label}</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`${item.color} h-2 rounded-full transition-all duration-300`}
                            style={{ width: `${(item.value / maxFlow) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs w-8 text-right">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Key Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {heatmapData.reduce((sum, area) => sum + area.visitors, 0)}
              </div>
              <div className="text-sm text-blue-700">Total Active Visitors</div>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {heatmapData.length > 0 ? Math.max(...heatmapData.map(area => area.visitors)) : 0}
              </div>
              <div className="text-sm text-green-700">Peak Area Activity</div>
            </div>
            
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {heatmapData.length > 0 ? Math.round(heatmapData.reduce((sum, area) => sum + area.averageTime, 0) / heatmapData.length) : 0}m
              </div>
              <div className="text-sm text-purple-700">Average Visit Time</div>
            </div>
            
            <div className="p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {heatmapData.filter(area => area.temperature === 'high').length}
              </div>
              <div className="text-sm text-orange-700">High Activity Areas</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
