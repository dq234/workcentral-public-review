
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, Calendar, Send, TrendingUp, Users, DollarSign } from 'lucide-react';

const BoardReports: React.FC = () => {
  const reportTemplates = [
    {
      title: 'Monthly Executive Summary',
      description: 'Comprehensive overview for board meetings',
      lastGenerated: '2024-01-15',
      type: 'executive',
      icon: <FileText className="h-4 w-4" />
    },
    {
      title: 'Financial Performance Report',
      description: 'Revenue, costs, and profitability analysis',
      lastGenerated: '2024-01-14',
      type: 'financial',
      icon: <DollarSign className="h-4 w-4" />
    },
    {
      title: 'Growth & KPI Dashboard',
      description: 'Key metrics and performance indicators',
      lastGenerated: '2024-01-13',
      type: 'growth',
      icon: <TrendingUp className="h-4 w-4" />
    },
    {
      title: 'Customer & Market Analysis',
      description: 'User behavior and market trends',
      lastGenerated: '2024-01-12',
      type: 'market',
      icon: <Users className="h-4 w-4" />
    }
  ];

  const quickStats = [
    { label: 'Revenue Growth', value: '23.5%', trend: 'up' },
    { label: 'Active Users', value: '12,847', trend: 'up' },
    { label: 'Customer Satisfaction', value: '4.8/5', trend: 'up' },
    { label: 'Market Share', value: '15.2%', trend: 'up' }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Board-Ready Reports
        </CardTitle>
        <CardDescription>
          One-click generation of executive summaries and presentations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Stats for Board */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Executive Summary Stats</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickStats.map((stat, index) => (
              <div key={index} className="p-3 border rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                <div className="text-lg font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
                <div className="text-xs text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Trending up
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Report Templates */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Available Reports</h4>
          <div className="space-y-3">
            {reportTemplates.map((report, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                    {report.icon}
                  </div>
                  <div>
                    <h5 className="font-medium">{report.title}</h5>
                    <p className="text-xs text-muted-foreground">{report.description}</p>
                    <p className="text-xs text-blue-600">Last generated: {report.lastGenerated}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                  <Button size="sm">
                    <Send className="h-4 w-4 mr-1" />
                    Generate
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scheduled Reports */}
        <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border">
          <h4 className="font-semibold text-green-900 mb-2 flex items-center">
            <Calendar className="h-4 w-4 mr-2" />
            Automated Board Reporting
          </h4>
          <p className="text-sm text-green-800 mb-3">
            Monthly executive reports are automatically generated on the 15th of each month and sent to board members.
          </p>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              Configure Schedule
            </Button>
            <Button variant="outline" size="sm">
              Manage Recipients
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BoardReports;
