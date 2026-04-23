
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  ReferenceLine 
} from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface IncomeData {
  month: string;
  income: number;
  expenses: number;
  profit?: number;
}

interface IncomeChartProps {
  data: IncomeData[];
}

const IncomeChart: React.FC<IncomeChartProps> = ({ data }) => {
  const [timeRange, setTimeRange] = useState('6months');
  
  // Calculate profit for each month
  const processedData = data.map(item => ({
    ...item,
    profit: item.income - item.expenses
  }));
  
  // Apply time range filtering
  const getFilteredData = () => {
    if (timeRange === '3months') {
      return processedData.slice(-3);
    } else if (timeRange === '6months') {
      return processedData.slice(-6);
    } else if (timeRange === '12months') {
      return processedData.slice(-12);
    }
    return processedData;
  };
  
  const filteredData = getFilteredData();
  
  return (
    <Card className="col-span-1 md:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Income vs Expenses</CardTitle>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Time Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3months">Last 3 Months</SelectItem>
            <SelectItem value="6months">Last 6 Months</SelectItem>
            <SelectItem value="12months">Last 12 Months</SelectItem>
            <SelectItem value="all">All Time</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={filteredData}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value) => [`$${value}`, '']} 
                labelFormatter={(label) => `Month: ${label}`}
                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
              />
              <Legend />
              <ReferenceLine y={0} stroke="#000" />
              <Bar dataKey="income" fill="#4ade80" name="Income" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="#f87171" name="Expenses" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" fill="#60a5fa" name="Profit" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default IncomeChart;
