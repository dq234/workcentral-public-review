import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Calendar, MessageCircle, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const StickyCtaBar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const query = location.search; // preserve UTM

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 bg-background/95 backdrop-blur-md border-t shadow-[0_-4px_20px_-4px_hsl(var(--foreground)/0.08)] py-3 px-4">
      <div className="container mx-auto flex items-center justify-center gap-3 max-w-lg">
        {/* Primary */}
        <Button size="sm" className="flex-1 font-semibold" asChild>
          <Link to={`/book${query}`}>
            <Calendar className="mr-1.5 h-4 w-4" />
            Book Now
          </Link>
        </Button>

        {/* Secondary — WhatsApp */}
        <Button size="sm" variant="outline" className="flex-1 font-semibold" asChild>
          <a
            href="https://wa.me/2349162157000?text=Hi%2C%20I%27m%20interested%20in%20WorkCentral%20services."
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="mr-1.5 h-4 w-4" />
            Talk to Sales
          </a>
        </Button>

        {/* Tertiary — auth-aware */}
        {user ? (
          <Button size="sm" variant="secondary" className="flex-1 font-semibold" asChild>
            <Link to="/app/my-services">
              <LayoutDashboard className="mr-1.5 h-4 w-4" />
              My Services
            </Link>
          </Button>
        ) : (
          <Button size="sm" variant="secondary" className="flex-1 font-semibold" asChild>
            <Link to={`/contact${query ? query + '&intent=quote' : '?intent=quote'}`}>
              Get a Quote
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
};

export default StickyCtaBar;
