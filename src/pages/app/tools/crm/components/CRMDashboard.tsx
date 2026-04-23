
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, DollarSign, TrendingUp, Calendar } from 'lucide-react';
import { useContacts } from '../hooks/useContacts';

const CRMDashboard: React.FC = () => {
  const { contacts, stats } = useContacts();

  const dashboardStats = [
    {
      title: 'Total Contacts',
      value: contacts.length,
      icon: Users,
      color: 'text-blue-600'
    },
    {
      title: 'Active Leads',
      value: contacts.filter(c => c.status === 'lead').length,
      icon: TrendingUp,
      color: 'text-green-600'
    },
    {
      title: 'Customers',
      value: contacts.filter(c => c.status === 'customer').length,
      icon: DollarSign,
      color: 'text-purple-600'
    },
    {
      title: 'This Month',
      value: contacts.filter(c => {
        const contactDate = new Date(c.created_at);
        const now = new Date();
        return contactDate.getMonth() === now.getMonth() && 
               contactDate.getFullYear() === now.getFullYear();
      }).length,
      icon: Calendar,
      color: 'text-orange-600'
    }
  ];

  const recentContacts = contacts
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">CRM Dashboard</h2>
        <p className="text-muted-foreground">Overview of your customer relationships</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Contacts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentContacts.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{contact.name}</p>
                    <p className="text-sm text-muted-foreground">{contact.company}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                      contact.status === 'customer' ? 'bg-green-100 text-green-800' :
                      contact.status === 'lead' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {contact.status}
                    </span>
                  </div>
                </div>
              ))}
              {recentContacts.length === 0 && (
                <p className="text-center text-muted-foreground py-4">No contacts yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(stats).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <span className="capitalize">{status.replace('_', ' ')}</span>
                  <span className="font-semibold">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CRMDashboard;
