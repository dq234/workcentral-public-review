import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Clock, Calendar, TrendingUp, TrendingDown, Filter, Download } from 'lucide-react';
import { useProjectTimeEntries, useProjectTimeSummary } from '../hooks/useTimeTracking';
import { formatMinutesToHours, formatDateRange, getEfficiencyColor } from '../utils/timeUtils';
import { format } from 'date-fns';

interface TimeReportProps {
  projectId: string;
}

const TimeReport: React.FC<TimeReportProps> = ({ projectId }) => {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().split('T')[0];
  });
  
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const { data: timeEntries = [], isLoading: entriesLoading } = useProjectTimeEntries(
    projectId, 
    startDate, 
    endDate
  );

  const { data: timeSummary, isLoading: summaryLoading } = useProjectTimeSummary(
    projectId, 
    startDate, 
    endDate
  );

  const isLoading = entriesLoading || summaryLoading;

  const handleExport = () => {
    if (!timeEntries.length) return;

    const csvContent = [
      ['Task', 'Date', 'Duration', 'Description', 'User'].join(','),
      ...timeEntries.map(entry => [
        entry.project_tasks?.title || 'Unknown Task',
        format(new Date(entry.start_time), 'yyyy-MM-dd'),
        entry.duration_minutes ? formatMinutesToHours(entry.duration_minutes) : '0m',
        entry.description || '',
        entry.user_id // In a real app, you'd want to resolve this to a name
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `time-report-${startDate}-to-${endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Clock className="h-6 w-6 animate-spin mr-2" />
            Loading time report...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Time Report Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="text-sm font-medium">Start Date</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium">End Date</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1"
              />
            </div>
            <Button onClick={handleExport} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      {timeSummary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Logged</p>
                  <p className="text-2xl font-bold">{timeSummary.total_logged_hours}h</p>
                </div>
                <Clock className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Estimated</p>
                  <p className="text-2xl font-bold">{timeSummary.total_estimated_hours}h</p>
                </div>
                <Calendar className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Efficiency</p>
                  <p className={`text-2xl font-bold ${getEfficiencyColor(timeSummary.efficiency_rate)}`}>
                    {timeSummary.efficiency_rate}%
                  </p>
                </div>
                {timeSummary.efficiency_rate <= 100 ? (
                  <TrendingUp className="h-8 w-8 text-green-500" />
                ) : (
                  <TrendingDown className="h-8 w-8 text-red-500" />
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Time Entries Table */}
      <Card>
        <CardHeader>
          <CardTitle>Time Entries</CardTitle>
          <p className="text-sm text-muted-foreground">
            {formatDateRange(startDate, endDate)} • {timeEntries.length} entries
          </p>
        </CardHeader>
        <CardContent>
          {timeEntries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No time entries found for the selected period.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {timeEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="font-medium">
                        {entry.project_tasks?.title || 'Unknown Task'}
                      </TableCell>
                      <TableCell>
                        {format(new Date(entry.start_time), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        {entry.duration_minutes ? (
                          <Badge variant="secondary">
                            {formatMinutesToHours(entry.duration_minutes)}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-yellow-600">
                            Running
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {entry.description || 'No description'}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline"
                          className={
                            entry.project_tasks?.status === 'completed' 
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : entry.project_tasks?.status === 'in_progress'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-gray-50 text-gray-700 border-gray-200'
                          }
                        >
                          {entry.project_tasks?.status?.replace('_', ' ') || 'unknown'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TimeReport;