import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MultiPosition } from './types';
import { DollarSign, Plus, X } from 'lucide-react';

interface CompensationStepProps {
  positions: MultiPosition[];
  updatePosition: (index: number, field: keyof MultiPosition, value: string | string[]) => void;
}

const CompensationStep: React.FC<CompensationStepProps> = ({
  positions,
  updatePosition,
}) => {
  const currencies = [
    { code: 'USD', name: 'US Dollar' },
    { code: 'EUR', name: 'Euro' },
    { code: 'GBP', name: 'British Pound' },
    { code: 'CAD', name: 'Canadian Dollar' },
    { code: 'AUD', name: 'Australian Dollar' },
  ];

  const salaryRanges = [
    '30,000 - 45,000',
    '45,000 - 60,000',
    '60,000 - 75,000',
    '75,000 - 90,000',
    '90,000 - 120,000',
    '120,000 - 150,000',
    '150,000 - 200,000',
    '200,000+',
    'Competitive',
    'To be discussed'
  ];

  const benefitOptions = [
    'Health Insurance',
    'Dental Insurance',
    'Vision Insurance',
    'Life Insurance',
    '401k/Pension',
    'Paid Time Off',
    'Sick Leave',
    'Flexible Hours',
    'Remote Work',
    'Professional Development',
    'Gym Membership',
    'Stock Options',
    'Bonus Potential',
    'Company Car',
    'Meal Allowance'
  ];

  const addBenefit = (positionIndex: number, benefit: string) => {
    const currentBenefits = positions[positionIndex].benefits;
    if (!currentBenefits.includes(benefit)) {
      updatePosition(positionIndex, 'benefits', [...currentBenefits, benefit]);
    }
  };

  const removeBenefit = (positionIndex: number, benefitIndex: number) => {
    const currentBenefits = positions[positionIndex].benefits;
    updatePosition(positionIndex, 'benefits', currentBenefits.filter((_, i) => i !== benefitIndex));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Compensation & Benefits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-6">
            Define compensation packages and benefits for each position.
          </p>
        </CardContent>
      </Card>

      {positions.map((position, index) => (
        <Card key={position.id}>
          <CardHeader>
            <CardTitle className="text-lg">
              {position.title || `Position ${index + 1}`} - Compensation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`currency-${index}`}>Currency *</Label>
                <Select
                  value={position.currency}
                  onValueChange={(value) => updatePosition(index, 'currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`salary-${index}`}>Salary Range *</Label>
                <Select
                  value={position.salaryRange}
                  onValueChange={(value) => updatePosition(index, 'salaryRange', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select salary range" />
                  </SelectTrigger>
                  <SelectContent>
                    {salaryRanges.map((range) => (
                      <SelectItem key={range} value={range}>
                        {range}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`equity-${index}`}>Equity Offered</Label>
              <Select
                value={position.equityOffered}
                onValueChange={(value) => updatePosition(index, 'equityOffered', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select equity offering" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No equity</SelectItem>
                  <SelectItem value="0.1-0.5">0.1% - 0.5%</SelectItem>
                  <SelectItem value="0.5-1">0.5% - 1%</SelectItem>
                  <SelectItem value="1-2">1% - 2%</SelectItem>
                  <SelectItem value="2-5">2% - 5%</SelectItem>
                  <SelectItem value="5+">5%+</SelectItem>
                  <SelectItem value="negotiable">Negotiable</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Benefits Offered</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
                {benefitOptions.map((benefit) => (
                  <Button
                    key={benefit}
                    type="button"
                    variant={position.benefits.includes(benefit) ? "default" : "outline"}
                    size="sm"
                    onClick={() => 
                      position.benefits.includes(benefit) 
                        ? removeBenefit(index, position.benefits.indexOf(benefit))
                        : addBenefit(index, benefit)
                    }
                    className="justify-start"
                  >
                    {position.benefits.includes(benefit) ? (
                      <X className="h-3 w-3 mr-1" />
                    ) : (
                      <Plus className="h-3 w-3 mr-1" />
                    )}
                    {benefit}
                  </Button>
                ))}
              </div>
              
              {position.benefits.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {position.benefits.map((benefit, benefitIndex) => (
                    <Badge key={benefitIndex} variant="secondary" className="flex items-center gap-1">
                      {benefit}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => removeBenefit(index, benefitIndex)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CompensationStep;