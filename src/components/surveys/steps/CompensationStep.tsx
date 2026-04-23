import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Info, DollarSign, TrendingUp, Calculator } from 'lucide-react';
import { CURRENCIES, getSalaryRangesForCurrency, detectCurrencyFromLocation } from '@/constants/recruitment/currencies';
import type { CompensationStepProps } from '@/types/recruitment';


const DEPARTMENT_MULTIPLIERS = {
  'Technology': 1.2,
  'Finance': 1.15,
  'Sales': 1.1,
  'Executive': 1.3,
  'Legal': 1.25,
  'Marketing': 1.0,
  'Human Resources': 0.95,
  'Operations': 0.9,
  'Customer Service': 0.85,
  'Other': 1.0
};

const EMPLOYMENT_TYPE_ADJUSTMENTS = {
  'Full-time': 1.0,
  'Contract': 1.15,
  'Part-time': 0.6,
  'Freelance': 1.2,
  'Internship': 0.3
};

const CompensationStep: React.FC<CompensationStepProps> = ({
  formData,
  updateFormData,
  errors
}) => {
  // Auto-detect currency from location
  const suggestedCurrency = useMemo(() => {
    if (formData.location) {
      return detectCurrencyFromLocation(formData.location);
    }
    return 'USD';
  }, [formData.location]);

  // Set default currency if not set
  React.useEffect(() => {
    if (!formData.currency && suggestedCurrency) {
      updateFormData({ currency: suggestedCurrency });
    }
  }, [suggestedCurrency, formData.currency, updateFormData]);

  // Calculate enhanced salary ranges
  const enhancedSalaryData = useMemo(() => {
    const currency = formData.currency || 'USD';
    const baseSalaryRanges = getSalaryRangesForCurrency(currency, formData.seniority);
    const currencyInfo = CURRENCIES[currency];
    
    // Get department multiplier
    const deptMultiplier = DEPARTMENT_MULTIPLIERS[formData.department as keyof typeof DEPARTMENT_MULTIPLIERS] || 1.0;
    
    // Get employment type adjustment
    const empTypeAdjustment = EMPLOYMENT_TYPE_ADJUSTMENTS[formData.employmentType as keyof typeof EMPLOYMENT_TYPE_ADJUSTMENTS] || 1.0;
    
    // Calculate market insights
    const marketAdjustment = deptMultiplier * empTypeAdjustment;
    let marketInsight = '';
    
    if (marketAdjustment > 1.1) {
      marketInsight = '📈 Above market average - this combination typically pays premium rates';
    } else if (marketAdjustment < 0.9) {
      marketInsight = '📊 Below market average - consider highlighting other benefits';
    } else {
      marketInsight = '✅ Market competitive - this is a standard rate for this role';
    }

    return {
      ranges: baseSalaryRanges,
      currency: currencyInfo,
      marketInsight,
      multiplier: marketAdjustment
    };
  }, [formData.currency, formData.seniority, formData.department, formData.employmentType]);

  // Salary progression path
  const salaryProgression = useMemo(() => {
    if (!formData.currency) return [];
    
    const currency = CURRENCIES[formData.currency];
    return [
      { level: 'Entry Level', range: currency.salaryRanges.junior },
      { level: 'Mid Level', range: currency.salaryRanges.mid },
      { level: 'Senior Level', range: currency.salaryRanges.senior },
      { level: 'Executive', range: currency.salaryRanges.executive }
    ];
  }, [formData.currency]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Compensation & Benefits
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Currency Selection - FIRST */}
        <div className="space-y-2">
          <Label htmlFor="currency" className="flex items-center gap-2">
            Currency *
            {formData.location && (
              <Badge variant="outline" className="text-xs">
                Auto-detected: {suggestedCurrency}
              </Badge>
            )}
          </Label>
          <Select 
            value={formData.currency} 
            onValueChange={(value) => updateFormData({ currency: value })}
          >
            <SelectTrigger className={errors.currency ? 'border-destructive' : ''}>
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(CURRENCIES).map((currency) => (
                <SelectItem key={currency.code} value={currency.code}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono">{currency.symbol}</span>
                    <span>{currency.name}</span>
                    <span className="text-muted-foreground">({currency.country})</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.currency && (
            <p className="text-sm text-destructive">{errors.currency}</p>
          )}
        </div>

        {/* Salary Range Selection */}
        {formData.currency && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                Expected Salary Range *
                <Badge variant="secondary" className="text-xs">
                  {enhancedSalaryData.currency.symbol} {enhancedSalaryData.currency.name}
                </Badge>
              </Label>
              
              {/* Market Insight */}
              <div className="p-3 bg-muted/50 rounded-lg border">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{enhancedSalaryData.marketInsight}</p>
                    <p className="text-xs text-muted-foreground">
                      Based on {formData.department} department, {formData.seniority} level, and {formData.employmentType} employment
                    </p>
                  </div>
                </div>
              </div>

              <RadioGroup 
                value={formData.salaryRange} 
                onValueChange={(value) => updateFormData({ salaryRange: value })}
                className="space-y-3"
              >
                {(Array.isArray(enhancedSalaryData.ranges) ? enhancedSalaryData.ranges : [enhancedSalaryData.ranges]).map((range, index) => (
                  <div key={index} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/30">
                    <RadioGroupItem value={range} id={`salary-${index}`} />
                    <Label htmlFor={`salary-${index}`} className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{range}</span>
                        {formData.seniority && (
                          <Badge variant="outline" className="text-xs">
                            {formData.seniority.includes('Entry') ? 'Entry Level' :
                             formData.seniority.includes('Mid') ? 'Mid Level' :
                             formData.seniority.includes('Senior') ? 'Senior Level' : 'Executive'}
                          </Badge>
                        )}
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
              
              {errors.salaryRange && (
                <p className="text-sm text-destructive">{errors.salaryRange}</p>
              )}
            </div>

            {/* Salary Progression Path */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Career Progression Path
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {salaryProgression.map((item, index) => (
                  <div key={index} className="p-3 border rounded-lg text-center">
                    <p className="text-xs font-medium text-muted-foreground mb-1">{item.level}</p>
                    <p className="text-sm font-mono">{item.range}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Additional Benefits */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                Additional Benefits
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="benefits">Benefits Package</Label>
                  <Select 
                    value={formData.benefits} 
                    onValueChange={(value) => updateFormData({ benefits: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select benefits level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Basic">Basic (Health insurance)</SelectItem>
                      <SelectItem value="Standard">Standard (Health, Dental, Vision)</SelectItem>
                      <SelectItem value="Comprehensive">Comprehensive (Health, Dental, Vision, 401k)</SelectItem>
                      <SelectItem value="Premium">Premium (Full package + perks)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="equity">Equity/Stock Options</Label>
                  <Select 
                    value={formData.equity} 
                    onValueChange={(value) => updateFormData({ equity: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Equity offering" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="None">No equity</SelectItem>
                      <SelectItem value="Minimal">Minimal equity (0.01-0.1%)</SelectItem>
                      <SelectItem value="Standard">Standard equity (0.1-0.5%)</SelectItem>
                      <SelectItem value="Significant">Significant equity (0.5%+)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default React.memo(CompensationStep);