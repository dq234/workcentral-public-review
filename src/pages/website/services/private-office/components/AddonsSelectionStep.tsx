import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Wifi, Monitor, Users, Phone, Coffee, Shield } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface AddonsSelectionStepProps {
  selectedAddons: string[];
  termMonths: number;
  onAddonsChange: (addons: string[]) => void;
}

interface Addon {
  id: string;
  code: string;
  name: string;
  description: string | null;
  price_monthly: number;
  is_active: boolean;
}

const ADDON_ICONS: Record<string, React.ReactNode> = {
  'internet_upgrade': <Wifi className="h-5 w-5" />,
  'signage': <Monitor className="h-5 w-5" />,
  'extra_access_cards': <Users className="h-5 w-5" />,
  'phone_line': <Phone className="h-5 w-5" />,
  'pantry_access': <Coffee className="h-5 w-5" />,
  'security_deposit_waiver': <Shield className="h-5 w-5" />
};

const AddonsSelectionStep: React.FC<AddonsSelectionStepProps> = ({
  selectedAddons,
  termMonths,
  onAddonsChange
}) => {
  const [addons, setAddons] = useState<Addon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAddons = async () => {
      try {
        const { data, error } = await supabase
          .from('po_addons')
          .select('*')
          .eq('is_active', true)
          .order('unit_price');

        if (error) throw error;
        setAddons(data || []);
      } catch (err) {
        console.error('Error fetching addons:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAddons();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(price);
  };

  const calculateAddonTotal = (addon: Addon) => {
    return addon.price_monthly * termMonths;
  };

  const toggleAddon = (code: string) => {
    if (selectedAddons.includes(code)) {
      onAddonsChange(selectedAddons.filter(a => a !== code));
    } else {
      onAddonsChange([...selectedAddons, code]);
    }
  };

  const totalAddonsPrice = addons
    .filter(addon => selectedAddons.includes(addon.code))
    .reduce((sum, addon) => sum + calculateAddonTotal(addon), 0);

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <Skeleton className="h-10 w-10 rounded" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-1/3 mb-2" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
                <Skeleton className="h-6 w-24" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (addons.length === 0) {
    return (
      <div className="text-center py-8 bg-muted/50 rounded-lg">
        <p className="text-muted-foreground">No add-ons available at this time.</p>
        <p className="text-sm text-muted-foreground mt-2">You can proceed to the next step.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Enhance your office experience with these optional add-ons:
      </p>

      <div className="space-y-4">
        {addons.map((addon) => {
          const isSelected = selectedAddons.includes(addon.code);
          const icon = ADDON_ICONS[addon.code] || <Shield className="h-5 w-5" />;
          const totalPrice = calculateAddonTotal(addon);

          return (
            <Card
              key={addon.id}
              className={`cursor-pointer transition-all ${
                isSelected
                  ? 'ring-2 ring-primary border-primary'
                  : 'hover:border-primary/50'
              }`}
              onClick={() => toggleAddon(addon.code)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg ${
                    isSelected ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                  }`}>
                    {icon}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{addon.name}</h4>
                    </div>
                    {addon.description && (
                      <p className="text-sm text-muted-foreground">{addon.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold">{formatPrice(totalPrice)}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatPrice(addon.price_monthly)}/mo × {termMonths}
                      </p>
                    </div>
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleAddon(addon.code)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {selectedAddons.length > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <span className="font-medium">Total Add-ons:</span>
              <span className="text-lg font-bold text-primary">
                {formatPrice(totalAddonsPrice)}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AddonsSelectionStep;
