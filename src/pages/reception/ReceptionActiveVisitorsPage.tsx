import React, { useState } from 'react';
import ReceptionLayout from './ReceptionLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Search, Filter, LogOut } from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';

const ReceptionActiveVisitorsPage: React.FC = () => {
  const { getActiveVisitors, checkOutVisitor } = useReceptionData();
  const [searchTerm, setSearchTerm] = useState('');
  const activeVisitors = getActiveVisitors();

  const filteredVisitors = activeVisitors.filter(visitor =>
    `${visitor.first_name} ${visitor.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (visitor.company || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <ReceptionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Active Visitors</h1>
            <p className="text-muted-foreground">Currently checked-in visitors ({activeVisitors.length})</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search visitors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Active</p>
                  <p className="text-2xl font-bold">{activeVisitors.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">VIP Guests</p>
                  <p className="text-2xl font-bold">
                    {activeVisitors.filter(v => v.visitor_type === 'vip').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Interviews</p>
                  <p className="text-2xl font-bold">
                    {activeVisitors.filter(v => v.visitor_type === 'interview').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Business</p>
                  <p className="text-2xl font-bold">
                    {activeVisitors.filter(v => v.visitor_type === 'business').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Active Visitor List</CardTitle>
            <CardDescription>Manage currently checked-in visitors</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredVisitors.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{searchTerm ? 'No visitors match your search' : 'No active visitors'}</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Host</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Check-in Time</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVisitors.map((visitor) => (
                    <TableRow key={visitor.id}>
                      <TableCell className="font-medium">
                        {visitor.first_name} {visitor.last_name}
                      </TableCell>
                      <TableCell>{visitor.company || 'N/A'}</TableCell>
                      <TableCell>{visitor.host_name}</TableCell>
                      <TableCell>
                        <Badge variant={visitor.visitor_type === 'vip' ? 'destructive' : 'default'}>
                          {visitor.visitor_type || 'General'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {visitor.check_in_time ? 
                          new Date(visitor.check_in_time).toLocaleTimeString() : 
                          'N/A'}
                      </TableCell>
                      <TableCell>
                        {visitor.check_in_time ? 
                          `${Math.round((Date.now() - new Date(visitor.check_in_time).getTime()) / (1000 * 60))} min` : 
                          'N/A'}
                      </TableCell>
                      <TableCell>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => checkOutVisitor(visitor.id)}
                        >
                          <LogOut className="h-4 w-4 mr-1" />
                          Check Out
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </ReceptionLayout>
  );
};

export default ReceptionActiveVisitorsPage;