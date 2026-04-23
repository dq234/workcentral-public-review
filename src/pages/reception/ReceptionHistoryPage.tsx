import React, { useState } from 'react';
import ReceptionLayout from './ReceptionLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { History, Search, Download, Filter, Calendar } from 'lucide-react';

const ReceptionHistoryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Mock historical visitor data
  const visitorHistory = [
    {
      id: 1,
      visitor_name: 'John Smith',
      company: 'ABC Corp',
      host_name: 'Jane Doe',
      check_in_time: '2024-01-14T09:30:00',
      check_out_time: '2024-01-14T11:45:00',
      purpose: 'Business Meeting',
      badge_number: 'B001'
    },
    {
      id: 2,
      visitor_name: 'Emma Wilson',
      company: 'Tech Solutions',
      host_name: 'Mike Johnson',
      check_in_time: '2024-01-14T14:00:00',
      check_out_time: '2024-01-14T16:30:00',
      purpose: 'Consultation',
      badge_number: 'B002'
    },
    {
      id: 3,
      visitor_name: 'Robert Brown',
      company: 'Global Industries',
      host_name: 'Sarah Chen',
      check_in_time: '2024-01-13T10:15:00',
      check_out_time: '2024-01-13T12:00:00',
      purpose: 'Project Review',
      badge_number: 'B003'
    }
  ];

  const filteredHistory = visitorHistory.filter(visitor =>
    visitor.visitor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    visitor.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    visitor.host_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateDuration = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHours}h ${diffMinutes}m`;
  };

  return (
    <ReceptionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Visitor History</h1>
            <p className="text-muted-foreground">Past visitor records and logs</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Date Range
            </Button>
            <Button size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <History className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Visits</p>
                  <p className="text-2xl font-bold">{visitorHistory.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Calendar className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">This Week</p>
                  <p className="text-2xl font-bold">12</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <History className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Duration</p>
                  <p className="text-2xl font-bold">2h 15m</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <History className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Companies</p>
                  <p className="text-2xl font-bold">8</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Search Visitor History</CardTitle>
            <CardDescription>Find past visitor records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 mb-6">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by visitor name, company, or host..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-md"
              />
            </div>

            <div className="space-y-4">
              {filteredHistory.map((visitor) => (
                <div key={visitor.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="text-center min-w-[80px]">
                      <p className="text-sm font-medium">
                        {new Date(visitor.check_in_time).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(visitor.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium">{visitor.visitor_name}</p>
                      <p className="text-sm text-muted-foreground">{visitor.company}</p>
                      <p className="text-xs text-muted-foreground">Host: {visitor.host_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-sm font-medium">{visitor.purpose}</p>
                      <p className="text-xs text-muted-foreground">
                        Duration: {calculateDuration(visitor.check_in_time, visitor.check_out_time)}
                      </p>
                    </div>
                    <Badge variant="outline">
                      Badge {visitor.badge_number}
                    </Badge>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </ReceptionLayout>
  );
};

export default ReceptionHistoryPage;