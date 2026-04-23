import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Clock, MapPin, Search, CalendarPlus, FileText, CreditCard, ArrowRight, Shield, CalendarCheck } from 'lucide-react';
import { format, parseISO, isAfter } from 'date-fns';
import { Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRolePrompt } from '@/hooks/useRolePrompt';

const statusColors: Record<string, string> = {
  confirmed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  completed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  no_show: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
};

const paymentStatusColors: Record<string, string> = {
  paid: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  unpaid: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  refunded: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
};

const categoryIcons: Record<string, string> = {
  meeting_room: '🏢',
  training_room: '📚',
  private_office: '🏠',
  coworking: '💻',
};

const BookingsPage: React.FC = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['customer-bookings', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('resource_bookings')
        .select(`
          id,
          resource_id,
          start_date,
          end_date,
          start_time,
          end_time,
          duration_type,
          status,
          guest_name,
          total_amount,
          payment_status,
          booking_reference,
          invoice_id,
          covered_by_plan,
          notes,
          created_at,
          workspace_resources (
            id, name, service_category, location_id
          )
        `)
        .or(`created_by.eq.${user.id},guest_email.eq.${user.email}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const now = new Date();
  const upcoming = (bookings || []).filter((b: any) => {
    try {
      return isAfter(parseISO(b.start_date), now) && !['cancelled', 'completed', 'no_show'].includes(b.status);
    } catch { return false; }
  });
  const past = (bookings || []).filter((b: any) => {
    try {
      return !isAfter(parseISO(b.start_date), now) || ['completed', 'cancelled', 'no_show'].includes(b.status);
    } catch { return true; }
  });

  const filterBookings = (list: any[]) => {
    return list.filter((b: any) => {
      const matchesSearch = !search || 
        b.booking_reference?.toLowerCase().includes(search.toLowerCase()) ||
        (b.workspace_resources as any)?.name?.toLowerCase().includes(search.toLowerCase()) ||
        b.guest_name?.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  };

  const BookingRow = ({ booking }: { booking: any }) => {
    const resource = booking.workspace_resources as any;
    const category = resource?.service_category || 'meeting_room';
    
    return (
      <Link to={`/app/bookings/${booking.id}`} className="block">
        <div className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm hover:bg-muted/50 transition-colors cursor-pointer shadow-sm">
          <div className="text-2xl">{categoryIcons[category] || '📅'}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium truncate">{resource?.name || 'Resource'}</p>
              {booking.booking_reference && (
                <span className="text-xs text-muted-foreground font-mono">#{booking.booking_reference}</span>
              )}
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {format(parseISO(booking.start_date), 'MMM d, yyyy')}
              </span>
              {booking.start_time && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {booking.start_time.substring(0, 5)}
                  {booking.end_time && ` – ${booking.end_time.substring(0, 5)}`}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {booking.total_amount > 0 && (
              <span className="text-sm font-medium">
                ₦{Number(booking.total_amount).toLocaleString('en-NG')}
              </span>
            )}
            <Badge className={paymentStatusColors[booking.payment_status] || paymentStatusColors.unpaid}>
              {booking.payment_status}
            </Badge>
            <Badge className={statusColors[booking.status] || 'bg-muted text-muted-foreground'}>
              {booking.status}
            </Badge>
            {booking.invoice_id && (
              <FileText className="h-4 w-4 text-muted-foreground" />
            )}
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </Link>
    );
  };

  const RoleAwareEmptyState = ({ type }: { type: 'upcoming' | 'past' }) => {
    const prompt = useRolePrompt({
      module: 'bookings',
      state: type === 'upcoming' ? 'empty' : 'live',
      crossSell: type === 'upcoming',
    });

    return (
      <div className="text-center py-12 space-y-4">
        <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
          <CalendarPlus className="h-8 w-8 text-muted-foreground" />
        </div>
        <div>
          <p className="font-medium">
            {prompt.title || (type === 'past' ? 'No past bookings' : 'No bookings yet')}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {prompt.body}
          </p>
        </div>
        {type === 'upcoming' && prompt.ctas && prompt.ctas.length > 0 && (
          <div className="flex items-center justify-center gap-2">
            {prompt.ctas.map((cta) => (
              <Button key={cta.href} asChild variant={cta.kind === 'secondary' ? 'outline' : 'default'}>
                <Link to={cta.href}>{cta.label}</Link>
              </Button>
            ))}
          </div>
        )}
        {type === 'upcoming' && (
          <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Shield className="h-3 w-3" />
            <span>All bookings are confirmed instantly and synced in real-time.</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Gradient Hero Header */}
      <div className="rounded-2xl border border-border/50 bg-gradient-to-r from-primary/10 via-secondary/5 to-background p-6 backdrop-blur-sm shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
              <CalendarCheck className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                My Bookings
              </h1>
              <p className="text-muted-foreground">View and manage your workspace bookings</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {upcoming.length > 0 && (
              <Badge variant="secondary">{upcoming.length} upcoming</Badge>
            )}
            <Button asChild>
              <Link to="/book">
                <CalendarPlus className="h-4 w-4 mr-2" />
                Book a Space
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by reference, name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="upcoming">
        <TabsList className="bg-muted/50 backdrop-blur-sm">
          <TabsTrigger value="upcoming" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Calendar className="h-4 w-4" />
            Upcoming ({upcoming.length})
          </TabsTrigger>
          <TabsTrigger value="past" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
            <Clock className="h-4 w-4" />
            History ({past.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-3 mt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />)}
            </div>
          ) : filterBookings(upcoming).length > 0 ? (
            filterBookings(upcoming).map((b: any) => <BookingRow key={b.id} booking={b} />)
          ) : (
            <RoleAwareEmptyState type="upcoming" />
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-3 mt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />)}
            </div>
          ) : filterBookings(past).length > 0 ? (
            filterBookings(past).map((b: any) => <BookingRow key={b.id} booking={b} />)
          ) : (
            <RoleAwareEmptyState type="past" />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BookingsPage;
