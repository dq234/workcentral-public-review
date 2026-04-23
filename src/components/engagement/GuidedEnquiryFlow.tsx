/**
 * GuidedEnquiryFlow — Data-driven self-service assistant for visitors.
 * Uses authoritative room, office suite, and service data to provide
 * instant answers with real pricing, amenities, and booking CTAs.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Building2, BookOpen, Briefcase, Monitor, 
  Mail, Wrench, Users, MapPin, ExternalLink, MessageCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { rooms } from '@/data/rooms';
import { realOfficeSuites } from '@/data/workspace/office-suites';
import { SERVICES_CONTENT, LOCATIONS } from '@/data/services';
import { serviceJourneyRegistry } from '@/lib/journeys/serviceJourneyRegistry';
import type { ServiceKey } from '@/lib/journeys/serviceJourneyRegistry';

type Step = 'select-service' | 'details' | 'results';

interface ServiceOption {
  key: ServiceKey | 'talk';
  label: string;
  icon: React.ReactNode;
  description: string;
}

const SERVICE_OPTIONS: ServiceOption[] = [
  { key: 'meeting-rooms', label: 'Meeting Rooms', icon: <Building2 className="h-5 w-5" />, description: 'Hourly meeting spaces' },
  { key: 'training-rooms', label: 'Training Rooms', icon: <BookOpen className="h-5 w-5" />, description: 'Workshop & seminar halls' },
  { key: 'private-office', label: 'Private Offices', icon: <Briefcase className="h-5 w-5" />, description: 'Dedicated office suites' },
  { key: 'coworking', label: 'Coworking', icon: <Monitor className="h-5 w-5" />, description: 'Flexible desk space' },
  { key: 'virtual-office', label: 'Virtual Office', icon: <Mail className="h-5 w-5" />, description: 'Business address & mail' },
  { key: 'digital-tools', label: 'Business Tools', icon: <Wrench className="h-5 w-5" />, description: 'CRM, HR & accounting' },
  { key: 'talk', label: 'Talk to Someone', icon: <MessageCircle className="h-5 w-5" />, description: 'WhatsApp or call us' },
];

const formatPrice = (amount: number) => `₦${amount.toLocaleString()}`;

const GuidedEnquiryFlow: React.FC<{ onWhatsApp: () => void }> = ({ onWhatsApp }) => {
  const [step, setStep] = useState<Step>('select-service');
  const [selectedService, setSelectedService] = useState<ServiceKey | null>(null);
  const [groupSize, setGroupSize] = useState('');

  const handleServiceSelect = (key: ServiceKey | 'talk') => {
    if (key === 'talk') {
      onWhatsApp();
      return;
    }
    setSelectedService(key);
    // Services that don't need capacity input go straight to results
    if (['virtual-office', 'digital-tools', 'coworking'].includes(key)) {
      setStep('results');
    } else {
      setStep('details');
    }
  };

  const handleDetailsSubmit = () => {
    setStep('results');
  };

  const reset = () => {
    setStep('select-service');
    setSelectedService(null);
    setGroupSize('');
  };

  const getBookingUrl = (serviceKey: ServiceKey, resourceId?: string, locationId?: string) => {
    const spec = serviceJourneyRegistry[serviceKey];
    const baseUrl = 'https://workcentral.io';
    const path = spec.buildHref({
      serviceKey,
      resourceId,
      locationId,
    });
    return `${baseUrl}${path}`;
  };

  const renderResults = () => {
    if (!selectedService) return null;
    const size = parseInt(groupSize) || 0;

    if (selectedService === 'meeting-rooms' || selectedService === 'training-rooms') {
      const roomType = selectedService === 'meeting-rooms' ? 'meeting' : 'training';
      let matched = rooms.filter(r => r.room_type === roomType);
      if (size > 0) matched = matched.filter(r => r.capacity >= size);
      matched.sort((a, b) => a.capacity - b.capacity);

      if (matched.length === 0) {
        return (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-3">No rooms match that capacity. Try a smaller group or contact us directly.</p>
            <Button size="sm" onClick={onWhatsApp} className="bg-[#25D366] hover:bg-[#20BD5A] text-white">WhatsApp Us</Button>
          </div>
        );
      }

      return (
        <div className="space-y-3">
          {matched.slice(0, 3).map(room => (
            <div key={room.id} className="border border-border rounded-lg p-3 space-y-1.5">
              <div className="flex justify-between items-start">
                <h4 className="font-semibold text-sm">{room.name}</h4>
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{room.room_type}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="h-3 w-3" />{room.capacity} persons</span>
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{room.location_name}</span>
              </div>
              <p className="text-sm font-semibold text-primary">{formatPrice(room.hourly_rate)}/hr</p>
              <div className="flex flex-wrap gap-1">
                {room.amenities.slice(0, 4).map(a => (
                  <span key={a} className="text-[10px] bg-muted px-1.5 py-0.5 rounded">{a}</span>
                ))}
              </div>
              <a
                href={getBookingUrl(selectedService, room.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline mt-1"
              >
                Book Now <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
          <a
            href="https://workcentral.io/spaces/meeting"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-xs text-center text-primary hover:underline"
          >
            📸 View all spaces & photos →
          </a>
        </div>
      );
    }

    if (selectedService === 'private-office') {
      let matched = [...realOfficeSuites];
      if (size > 0) matched = matched.filter(s => s.capacity >= size);
      matched.sort((a, b) => a.capacity - b.capacity);

      if (matched.length === 0) {
        return (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-3">No suites match that team size. Contact us for custom solutions.</p>
            <Button size="sm" onClick={onWhatsApp} className="bg-[#25D366] hover:bg-[#20BD5A] text-white">WhatsApp Us</Button>
          </div>
        );
      }

      return (
        <div className="space-y-3">
          {matched.slice(0, 3).map(suite => (
            <div key={suite.id} className="border border-border rounded-lg p-3 space-y-1.5">
              <div className="flex justify-between items-start">
                <h4 className="font-semibold text-sm">{suite.name}</h4>
                <span className="text-xs bg-accent text-accent-foreground px-2 py-0.5 rounded-full">{suite.size}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="h-3 w-3" />{suite.capacity} persons</span>
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{suite.location_name}</span>
              </div>
              <p className="text-sm font-semibold text-primary">From {formatPrice(suite.price_monthly)}/month</p>
              <a
                href={getBookingUrl('private-office', undefined, suite.location_id)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline mt-1"
              >
                View Suite <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
          <a
            href="https://workcentral.io/spaces/private-office"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-xs text-center text-primary hover:underline"
          >
            📸 View all offices & photos →
          </a>
        </div>
      );
    }

    if (selectedService === 'coworking') {
      const pricing = SERVICES_CONTENT.physicalOffice.pricing;
      return (
        <div className="space-y-3">
          <div className="border border-border rounded-lg p-3 space-y-2">
            <h4 className="font-semibold text-sm">Coworking Plans</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span>Hot Desk</span><span className="font-semibold text-primary">{pricing.hotDesk}</span></div>
              <div className="flex justify-between"><span>Dedicated Desk</span><span className="font-semibold text-primary">{pricing.dedicatedDesk}</span></div>
            </div>
            <div className="text-xs text-muted-foreground">Available at: {LOCATIONS.map(l => l.name).join(', ')}</div>
            <a
              href={getBookingUrl('coworking')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Book a Desk <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      );
    }

    if (selectedService === 'virtual-office') {
      const pricing = SERVICES_CONTENT.virtualOffice.pricing;
      return (
        <div className="space-y-3">
          <div className="border border-border rounded-lg p-3 space-y-2">
            <h4 className="font-semibold text-sm">Virtual Office Plans</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span>Basic</span><span className="font-semibold text-primary">{pricing.basic}</span></div>
              <div className="flex justify-between"><span>Premium</span><span className="font-semibold text-primary">{pricing.premium}</span></div>
              <div className="flex justify-between"><span>Enterprise</span><span className="font-semibold text-primary">{pricing.enterprise}</span></div>
            </div>
            <p className="text-xs text-muted-foreground">Includes business address, mail handling & call forwarding</p>
            <a
              href={getBookingUrl('virtual-office')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Subscribe Now <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      );
    }

    if (selectedService === 'digital-tools') {
      const pricing = SERVICES_CONTENT.digitalTools.pricing;
      return (
        <div className="space-y-3">
          <div className="border border-border rounded-lg p-3 space-y-2">
            <h4 className="font-semibold text-sm">Digital Business Tools</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span>Starter</span><span className="font-semibold text-primary">{pricing.starter}</span></div>
              <div className="flex justify-between"><span>Professional</span><span className="font-semibold text-primary">{pricing.professional}</span></div>
              <div className="flex justify-between"><span>Enterprise</span><span className="font-semibold text-primary">{pricing.enterprise}</span></div>
            </div>
            <p className="text-xs text-muted-foreground">CRM, accounting, project management & more</p>
            <a
              href={getBookingUrl('digital-tools')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Explore Tools <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      );
    }

    return null;
  };

  const slideVariants = {
    enter: { x: 20, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -20, opacity: 0 },
  };

  return (
    <div className="flex flex-col h-full max-h-[400px]">
      {/* Back / Reset header */}
      {step !== 'select-service' && (
        <div className="flex items-center gap-2 px-4 pt-3 pb-1">
          <button onClick={step === 'details' ? () => setStep('select-service') : () => setStep('details')} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <span className="text-xs text-muted-foreground">
            {step === 'details' ? 'Tell us more' : SERVICE_OPTIONS.find(s => s.key === selectedService)?.label}
          </span>
          <button onClick={reset} className="ml-auto text-xs text-primary hover:underline">Start over</button>
        </div>
      )}

      <div className="overflow-y-auto flex-1 px-4 pb-4">
        <AnimatePresence mode="wait">
          {step === 'select-service' && (
            <motion.div key="services" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.15 }} className="space-y-2 pt-2">
              <p className="text-xs text-muted-foreground mb-2">What are you looking for?</p>
              {SERVICE_OPTIONS.map(opt => (
                <button
                  key={opt.key}
                  onClick={() => handleServiceSelect(opt.key)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-border hover:bg-accent/50 hover:border-primary/30 transition-colors text-left"
                >
                  <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                    {opt.icon}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{opt.label}</div>
                    <div className="text-[11px] text-muted-foreground">{opt.description}</div>
                  </div>
                </button>
              ))}
            </motion.div>
          )}

          {step === 'details' && (
            <motion.div key="details" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.15 }} className="space-y-4 pt-2">
              <div>
                <label className="text-sm font-medium mb-1 block">How many people?</label>
                <Input
                  type="number"
                  min={1}
                  max={200}
                  placeholder="e.g. 10"
                  value={groupSize}
                  onChange={e => setGroupSize(e.target.value)}
                  className="h-10"
                />
              </div>
              <Button onClick={handleDetailsSubmit} className="w-full" size="sm">
                Show Recommendations
              </Button>
            </motion.div>
          )}

          {step === 'results' && (
            <motion.div key="results" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.15 }} className="pt-2">
              {renderResults()}
              <div className="mt-4 pt-3 border-t border-border">
                <Button size="sm" variant="outline" className="w-full gap-2" onClick={onWhatsApp}>
                  <MessageCircle className="h-4 w-4" /> Still have questions? WhatsApp us
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default GuidedEnquiryFlow;
