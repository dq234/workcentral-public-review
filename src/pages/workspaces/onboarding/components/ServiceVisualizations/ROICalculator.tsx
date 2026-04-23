
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { ModuleRecommendation } from "../../utils/recommendations/types";

interface ROICalculatorProps {
  module: ModuleRecommendation;
  formatPrice: (price: number) => string;
}

export const ROICalculator: React.FC<ROICalculatorProps> = ({ module, formatPrice }) => {
  const [timeframe, setTimeframe] = useState(12); // Default to 12 months
  const [initialInvestment, setInitialInvestment] = useState(module.pricing.monthly * 3); // Default to 3 months worth
  
  const roiPercentage = module.roi?.value || 150; // Default to 150% if not specified
  const roiTimeframe = parseInt(module.roi?.timeframe || "12", 10); // Default to 12 months
  
  // Calculate monthly ROI data points
  const generateROIData = () => {
    const data = [];
    let cumulativeCost = initialInvestment;
    let cumulativeBenefit = 0;
    
    const monthlyBenefit = (initialInvestment * (roiPercentage / 100)) / roiTimeframe;
    
    for (let month = 0; month <= timeframe; month++) {
      if (month > 0) {
        cumulativeCost += module.pricing.monthly;
        cumulativeBenefit += monthlyBenefit;
      }
      
      data.push({
        month,
        cost: cumulativeCost,
        benefit: cumulativeBenefit,
        net: cumulativeBenefit - cumulativeCost
      });
    }
    
    return data;
  };
  
  const data = generateROIData();
  const breakEvenMonth = data.findIndex(d => d.net >= 0);
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">ROI Calculator: {module.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="timeframe">Timeframe (months): {timeframe}</Label>
          <Slider
            id="timeframe"
            min={3}
            max={24}
            step={1}
            value={[timeframe]}
            onValueChange={(value) => setTimeframe(value[0])}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="initial-investment">Initial Investment</Label>
          <Input
            id="initial-investment"
            type="number"
            value={initialInvestment}
            onChange={(e) => setInitialInvestment(Number(e.target.value))}
          />
        </div>
        
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" label={{ value: 'Months', position: 'insideBottomRight', offset: -10 }} />
              <YAxis tickFormatter={(value) => formatPrice(value)} />
              <Tooltip 
                formatter={(value: number) => formatPrice(value)}
                labelFormatter={(label) => `Month ${label}`}
              />
              <Line type="monotone" dataKey="cost" name="Total Cost" stroke="#ef4444" strokeWidth={2} />
              <Line type="monotone" dataKey="benefit" name="Total Benefit" stroke="#22c55e" strokeWidth={2} />
              <Line type="monotone" dataKey="net" name="Net Benefit" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
              {breakEvenMonth > 0 && (
                <ReferenceLine x={breakEvenMonth} stroke="green" strokeDasharray="3 3" label="Break Even" />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="bg-muted/50 p-3 rounded-lg">
          <p className="text-sm">
            {breakEvenMonth > 0 && breakEvenMonth <= timeframe
              ? `You'll break even in approximately ${breakEvenMonth} months.`
              : "You'll need a longer timeframe to see a positive return on investment."}
          </p>
          {module.roi?.description && (
            <p className="text-sm text-muted-foreground mt-2">{module.roi.description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
