import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, CalendarDays, Search, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { HUBS } from '@/constants/hubs';
import { format } from 'date-fns';

type ServiceCategory = 'meeting-room' | 'private-office';

const SERVICES = [
  { id: 'meeting-room' as ServiceCategory, label: 'Meeting Room' },
  { id: 'private-office' as ServiceCategory, label: 'Private Office' },
];

const HeroAvailabilityChecker: React.FC = () => {
  const [location, setLocation] = useState('');
  const [service, setService] = useState<ServiceCategory>('meeting-room');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ available: number } | null>(null);

  const handleCheck = async () => {
    if (!location || !date) return;
    setLoading(true);
    setResult(null);

    try {
      // Query available resources at the selected location for the date
      const { data, error } = await supabase
        .from('workspace_resources')
        .select('id, name, status')
        .eq('service_category', service)
        .eq('location_id', location)
        .eq('status', 'active');

      if (error) throw error;

      setResult({ available: data?.length ?? 0 });
    } catch {
      setResult({ available: 0 });
    } finally {
      setLoading(false);
    }
  };

  const bookingUrl = `/book?service=${service}&location=${location}&date=${date}`;

  return (
    <motion.div
      className="w-full max-w-3xl mx-auto"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
    >
      <div className="bg-card/90 backdrop-blur-md border border-border/50 rounded-2xl p-4 md:p-5 shadow-lg">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          {/* Location */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <MapPin className="h-3 w-3" /> Location
            </label>
            <select
              value={location}
              onChange={(e) => { setLocation(e.target.value); setResult(null); }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            >
              <option value="">Select location</option>
              {HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>{hub.name}</option>
              ))}
            </select>
          </div>

          {/* Service */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Search className="h-3 w-3" /> Service
            </label>
            <select
              value={service}
              onChange={(e) => { setService(e.target.value as ServiceCategory); setResult(null); }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            >
              {SERVICES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <CalendarDays className="h-3 w-3" /> Date
            </label>
            <input
              type="date"
              value={date}
              min={format(new Date(), 'yyyy-MM-dd')}
              onChange={(e) => { setDate(e.target.value); setResult(null); }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>

          {/* Check button */}
          <Button
            onClick={handleCheck}
            disabled={!location || loading}
            className="w-full"
            size="lg"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Search className="h-4 w-4 mr-2" />
                Check
              </>
            )}
          </Button>
        </div>

        {/* Results */}
        <AnimatePresence>
          {result !== null && (
            <motion.div
              className="mt-4 pt-4 border-t border-border/50"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
            >
              {result.available > 0 ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-primary">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-medium">
                      {result.available} {result.available === 1 ? 'space' : 'spaces'} available
                    </span>
                  </div>
                  <Button asChild size="sm" className="group">
                    <Link to={bookingUrl}>
                      Book Now
                      <span className="ml-1.5 group-hover:translate-x-0.5 transition-transform inline-block">→</span>
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">
                    No spaces found for this selection. Try another date or location.
                  </span>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/book">Browse All Spaces</Link>
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default HeroAvailabilityChecker;
