
import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend 
} from 'recharts';

interface PerformanceData {
  month: string;
  performance: number;
  target: number;
}

interface EmployeePerformanceChartProps {
  employeeId: string;
}

const EmployeePerformanceChart: React.FC<EmployeePerformanceChartProps> = ({ employeeId }) => {
  // In a real app, this data would be fetched based on employeeId
  const performanceData: PerformanceData[] = [
    { month: 'Jan', performance: 3.8, target: 3.5 },
    { month: 'Feb', performance: 3.9, target: 3.5 },
    { month: 'Mar', performance: 4.2, target: 3.7 },
    { month: 'Apr', performance: 4.5, target: 3.8 },
    { month: 'May', performance: 4.3, target: 4.0 },
    { month: 'Jun', performance: 4.6, target: 4.0 },
    { month: 'Jul', performance: 4.4, target: 4.0 },
    { month: 'Aug', performance: 4.7, target: 4.2 },
    { month: 'Sep', performance: 4.5, target: 4.2 },
    { month: 'Oct', performance: 4.8, target: 4.2 },
    { month: 'Nov', performance: 4.6, target: 4.2 },
    { month: 'Dec', performance: 4.9, target: 4.3 },
  ];
  
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={performanceData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis domain={[3, 5]} ticks={[3, 3.5, 4, 4.5, 5]} />
        <Tooltip 
          formatter={(value) => [`${value} / 5`, '']}
          contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
        />
        <Legend />
        <Line 
          type="monotone" 
          dataKey="performance" 
          stroke="#8884d8" 
          strokeWidth={2} 
          activeDot={{ r: 8 }} 
          name="Performance Rating"
        />
        <Line 
          type="monotone" 
          dataKey="target" 
          stroke="#82ca9d" 
          strokeWidth={2} 
          strokeDasharray="5 5" 
          name="Target Rating"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default EmployeePerformanceChart;
