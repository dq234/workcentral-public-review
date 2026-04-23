import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FileText, Download, Clock, CheckCircle } from 'lucide-react';

interface DocumentRequestAnalyticsProps {
  filters: any;
}

export const DocumentRequestAnalytics: React.FC<DocumentRequestAnalyticsProps> = ({ filters }) => {
  const documentData = [
    { month: 'Jan', cac: 15, utility: 8, tenancy: 3 },
    { month: 'Feb', cac: 18, utility: 12, tenancy: 2 },
    { month: 'Mar', cac: 22, utility: 15, tenancy: 4 },
    { month: 'Apr', cac: 19, utility: 11, tenancy: 1 },
    { month: 'May', cac: 25, utility: 18, tenancy: 5 },
    { month: 'Jun', cac: 21, utility: 14, tenancy: 3 }
  ];

  const documentTypes = [
    { name: 'CAC Letters', value: 120, color: '#3B82F6' },
    { name: 'Utility Bills', value: 78, color: '#10B981' },
    { name: 'Tenancy Agreements', value: 18, color: '#F59E0B' },
    { name: 'Address Verifications', value: 34, color: '#EF4444' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Documents</p>
                <p className="text-2xl font-bold">250</p>
                <p className="text-xs text-green-600">+15% this month</p>
              </div>
              <FileText className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Processing</p>
                <p className="text-2xl font-bold">2.3h</p>
                <p className="text-xs text-green-600">-20% faster</p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-2xl font-bold">98.5%</p>
                <p className="text-xs text-green-600">+1.2%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Downloads</p>
                <p className="text-2xl font-bold">1,847</p>
                <p className="text-xs text-blue-600">+28% this month</p>
              </div>
              <Download className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Document Requests by Month</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={documentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="cac" fill="#3B82F6" name="CAC Letters" />
                <Bar dataKey="utility" fill="#10B981" name="Utility Bills" />
                <Bar dataKey="tenancy" fill="#F59E0B" name="Tenancy Agreements" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Document Type Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={documentTypes}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {documentTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};