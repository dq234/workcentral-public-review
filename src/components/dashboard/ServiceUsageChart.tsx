
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ServiceData {
  name: string;
  usage: number;
  limit: number;
}

interface ServiceUsageChartProps {
  data: ServiceData[];
}

export const ServiceUsageChart: React.FC<ServiceUsageChartProps> = ({ data = [] }) => {
  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No usage data available</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="usage" fill="#3b82f6" />
        <Bar dataKey="limit" fill="#e5e7eb" />
      </BarChart>
    </ResponsiveContainer>
  );
};
