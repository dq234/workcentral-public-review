import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface VoAddon {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  addon_type: string;
  price_monthly: number;
  currency: string;
}

interface AddOnsSectionProps {
  subscriptionId: string;
}

const formatPrice = (amount: number) => `₦${amount.toLocaleString()}`;

const categoryLabels: Record<string, string> = {
  meeting: 'Meeting',
  phone: 'Phone',
  mail: 'Mail',
  compliance: 'Compliance',
  courier: 'Courier',
};

const AddOnsSection: React.FC<AddOnsSectionProps> = ({ subscriptionId }) => {
  const [addons, setAddons] = useState<VoAddon[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  useEffect(() => {
    const fetchAddons = async () => {
      const { data, error } = await supabase
        .from('vo_addons')
        .select('id, name, slug, description, category, addon_type, price_monthly, currency')
        .eq('is_active', true)
        .order('display_order');

      if (!error && data) {
        setAddons(data as VoAddon[]);
      }
      setLoading(false);
    };
    fetchAddons();
  }, []);

  const handlePurchase = async (addon: VoAddon) => {
    setPurchasing(addon.id);
    try {
      const { data, error } = await supabase.functions.invoke('vo-purchase-addon', {
        body: {
          subscriptionId,
          addonId: addon.id,
          gateway: 'paystack',
          callbackUrl: `${window.location.origin}/app/virtual-office?addon_paid=true`
        }
      });

      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Purchase failed');

      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        toast.success('Add-on purchase initiated!');
      }
    } catch (error: any) {
      console.error('Addon purchase error:', error);
      toast.error(error.message || 'Failed to purchase add-on');
    } finally {
      setPurchasing(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (addons.length === 0) {
    return <p className="text-sm text-muted-foreground">No add-ons available at the moment.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {addons.map((addon) => (
        <div
          key={addon.id}
          className="flex items-start justify-between p-4 border rounded-lg"
        >
          <div className="flex-1 mr-4">
            <div className="flex items-center gap-2 mb-1">
              <p className="font-medium">{addon.name}</p>
              <Badge variant="outline" className="text-xs">
                {categoryLabels[addon.category] || addon.category}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-2">{addon.description}</p>
            <p className="text-sm font-semibold">
              {formatPrice(addon.price_monthly)}
              {addon.addon_type === 'recurring' ? '/month' : ' (one-time)'}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={purchasing === addon.id}
            onClick={() => handlePurchase(addon)}
          >
            {purchasing === addon.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <ShoppingCart className="h-4 w-4 mr-1" />
                Buy
              </>
            )}
          </Button>
        </div>
      ))}
    </div>
  );
};

export default AddOnsSection;
