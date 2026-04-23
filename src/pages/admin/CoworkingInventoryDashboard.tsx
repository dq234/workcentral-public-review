import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Armchair, CalendarDays, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { useCoworkingInventoryDashboard } from '@/hooks/coworking/useCoworkingInventoryDashboard';
import { useTenant } from '@/contexts/TenantContext';
import { cn } from '@/lib/utils';

const CoworkingInventoryDashboard: React.FC = () => {
  const { tenantId } = useTenant();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const { data: inventory, isLoading, refetch, dataUpdatedAt } = useCoworkingInventoryDashboard(selectedDate, tenantId);

  const totalCapacity = inventory?.reduce((s, i) => s + (i.total_capacity ?? 0), 0) ?? 0;
  const totalReserved = inventory?.reduce((s, i) => s + (i.reserved_count ?? 0), 0) ?? 0;
  const totalAvailable = totalCapacity - totalReserved;
  const occupancyPct = totalCapacity > 0 ? Math.round((totalReserved / totalCapacity) * 100) : 0;

  const getOccupancyColor = (pct: number) => {
    if (pct >= 90) return 'text-destructive';
    if (pct >= 70) return 'text-orange-500';
    return 'text-emerald-600';
  };

  return (
    <>
      <Helmet>
        <title>Coworking Inventory | Admin</title>
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2.5">
              <Armchair className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Coworking Inventory</h1>
              <p className="text-sm text-muted-foreground">Real-time seat availability per hub</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <CalendarDays className="h-4 w-4" />
                  {format(selectedDate, 'EEE, MMM d yyyy')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(d) => d && setSelectedDate(d)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryCard label="Total Capacity" value={totalCapacity} loading={isLoading} />
          <SummaryCard label="Reserved" value={totalReserved} loading={isLoading} className="text-orange-600" />
          <SummaryCard label="Available" value={totalAvailable} loading={isLoading} className="text-emerald-600" />
          <Card className="shadow-lg">
            <CardContent className="pt-5 pb-4">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Occupancy</p>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <>
                  <p className={cn('text-2xl font-bold', getOccupancyColor(occupancyPct))}>{occupancyPct}%</p>
                  <Progress value={occupancyPct} className="mt-2 h-2" />
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Per-location table */}
        <Card className="shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Per-Location Breakdown</CardTitle>
              {dataUpdatedAt > 0 && (
                <span className="text-xs text-muted-foreground">
                  Updated {format(new Date(dataUpdatedAt), 'HH:mm:ss')}
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : !inventory?.length ? (
              <p className="text-muted-foreground text-sm py-8 text-center">No locations with capacity found.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hub</TableHead>
                    <TableHead className="text-right">Capacity</TableHead>
                    <TableHead className="text-right">Reserved</TableHead>
                    <TableHead className="text-right">Available</TableHead>
                    <TableHead className="text-right">Occupancy</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventory.map((loc) => {
                    const pct = loc.total_capacity > 0
                      ? Math.round((loc.reserved_count / loc.total_capacity) * 100)
                      : 0;

                    return (
                      <TableRow key={loc.location_id}>
                        <TableCell className="font-medium">{loc.location_name}</TableCell>
                        <TableCell className="text-right tabular-nums">{loc.total_capacity}</TableCell>
                        <TableCell className="text-right tabular-nums">{loc.reserved_count}</TableCell>
                        <TableCell className={cn('text-right tabular-nums font-semibold', getOccupancyColor(pct))}>
                          {loc.available_count}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Progress value={pct} className="h-2 w-16" />
                            <span className={cn('text-xs tabular-nums font-medium w-8 text-right', getOccupancyColor(pct))}>
                              {pct}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {loc.error ? (
                            <Badge variant="destructive" className="gap-1">
                              <AlertTriangle className="h-3 w-3" /> Error
                            </Badge>
                          ) : loc.is_available ? (
                            <Badge variant="outline" className="gap-1 border-emerald-500 text-emerald-600">
                              <CheckCircle2 className="h-3 w-3" /> Open
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="gap-1">Full</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

const SummaryCard = ({ label, value, loading, className }: { label: string; value: number; loading: boolean; className?: string }) => (
  <Card className="shadow-lg">
    <CardContent className="pt-5 pb-4">
      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{label}</p>
      {loading ? <Skeleton className="h-8 w-16" /> : <p className={cn('text-2xl font-bold', className)}>{value}</p>}
    </CardContent>
  </Card>
);

export default CoworkingInventoryDashboard;
