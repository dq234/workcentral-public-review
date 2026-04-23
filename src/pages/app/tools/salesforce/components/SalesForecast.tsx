
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown } from 'lucide-react';

const SalesForecast: React.FC = () => {
  const forecasts = [
    { month: "January", value: 42500, trend: "up" },
    { month: "February", value: 38200, trend: "down" },
    { month: "March", value: 45600, trend: "up" },
    { month: "April", value: 47800, trend: "up" },
  ];

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">Revenue Forecast (Q1)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {forecasts.map((forecast, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="font-medium">{forecast.month}</div>
              <div className="flex items-center space-x-2">
                <div className="text-lg font-bold">${forecast.value.toLocaleString()}</div>
                <div className={`p-1 rounded-full ${
                  forecast.trend === 'up' ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {forecast.trend === 'up' ? (
                    <TrendingUp className="h-4 w-4 text-green-800" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-800" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 pt-4 border-t">
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">Projected Q1 Total</div>
            <div className="text-xl font-bold text-primary">$174,100</div>
          </div>
          <div className="flex items-center mt-1">
            <div className="text-xs px-1.5 py-0.5 rounded-full bg-green-100 text-green-800">
              +8.5% vs. Last Quarter
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SalesForecast;
