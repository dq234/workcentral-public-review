
import React from 'react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Building2, Mail, Phone, Users } from 'lucide-react';
import { virtualOfficeAddOns, BILLING_MONTHS } from '@/components/virtual-office/constants';
import { BillingCycle } from '@/components/virtual-office/types';

interface WizardAddOnsProps {
  selectedAddOns: string[];
  billingCycle: BillingCycle;
  onAddOnsChange: (addOns: string[]) => void;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
};

const getCategoryIcon = (category?: string) => {
  switch (category) {
    case 'meeting':
      return Building2;
    case 'mail':
      return Mail;
    case 'phone':
      return Phone;
    case 'business':
      return Users;
    default:
      return Building2;
  }
};

const WizardAddOns: React.FC<WizardAddOnsProps> = ({
  selectedAddOns,
  billingCycle,
  onAddOnsChange
}) => {
  const toggleAddOn = (addOnId: string) => {
    if (selectedAddOns.includes(addOnId)) {
      onAddOnsChange(selectedAddOns.filter(id => id !== addOnId));
    } else {
      onAddOnsChange([...selectedAddOns, addOnId]);
    }
  };

  const getAddOnPrice = (basePrice: number) => {
    return basePrice * BILLING_MONTHS[billingCycle];
  };

  const groupedAddOns = virtualOfficeAddOns.reduce((acc, addOn) => {
    const category = addOn.category || 'business';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(addOn);
    return acc;
  }, {} as Record<string, typeof virtualOfficeAddOns>);

  const categoryLabels: Record<string, string> = {
    meeting: 'Meeting & Workspace',
    mail: 'Mail Services',
    phone: 'Phone & Communication',
    business: 'Business Services'
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <p className="text-muted-foreground">
          Enhance your virtual office with these optional add-ons. Skip this step if you don't need any extras.
        </p>
      </div>

      {Object.entries(groupedAddOns).map(([category, addOns]) => {
        const Icon = getCategoryIcon(category);
        
        return (
          <div key={category} className="space-y-3">
            <div className="flex items-center gap-2">
              <Icon className="h-5 w-5 text-primary" />
              <h3 className="font-medium">{categoryLabels[category]}</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {addOns.map((addOn) => {
                const isSelected = selectedAddOns.includes(addOn.id);
                const totalPrice = getAddOnPrice(addOn.price);
                
                return (
                  <Card
                    key={addOn.id}
                    className={`p-4 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-primary ring-2 ring-primary/20 bg-primary/5'
                        : 'hover:border-primary/50'
                    }`}
                    onClick={() => toggleAddOn(addOn.id)}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id={addOn.id}
                        checked={isSelected}
                        onCheckedChange={() => toggleAddOn(addOn.id)}
                        className="mt-1"
                      />
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Label
                            htmlFor={addOn.id}
                            className="font-medium cursor-pointer text-sm leading-tight"
                          >
                            {addOn.name}
                          </Label>
                          <div className="text-right shrink-0">
                            <p className="font-semibold text-primary text-sm">
                              {formatPrice(totalPrice)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {billingCycle === 'monthly' ? '/mo' : `/${billingCycle.slice(0, 2)}`}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {addOn.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}

      {selectedAddOns.length > 0 && (
        <div className="bg-muted rounded-lg p-4 mt-6">
          <p className="text-sm">
            <span className="font-medium">{selectedAddOns.length} add-on(s) selected</span>
            {' - '}
            Total add-ons cost:{' '}
            <span className="font-bold text-primary">
              {formatPrice(
                selectedAddOns.reduce((sum, id) => {
                  const addOn = virtualOfficeAddOns.find(a => a.id === id);
                  return sum + (addOn ? getAddOnPrice(addOn.price) : 0);
                }, 0)
              )}
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default WizardAddOns;
