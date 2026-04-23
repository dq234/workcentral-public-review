
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Database, Calendar, Mail, Users, BarChart, CreditCard, FileText, MessageCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface DigitalToolsSelectionProps {
  onSelect: (selectedTools: string[]) => void;
}

export const DigitalToolsSelection: React.FC<DigitalToolsSelectionProps> = ({ onSelect }) => {
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  const digitalTools = [
    {
      id: 'crm',
      name: 'Customer Relationship Management',
      description: 'Manage customer interactions and relationships',
      icon: <Users className="h-10 w-10 p-2 text-blue-600 bg-blue-100 rounded-lg" />,
      features: [
        'Contact management',
        'Sales pipeline tracking',
        'Email integration',
        'Task management',
        'Reporting and analytics'
      ],
      price: 15000,
      category: 'sales'
    },
    {
      id: 'project_management',
      name: 'Project Management',
      description: 'Plan, track, and manage business projects efficiently',
      icon: <Calendar className="h-10 w-10 p-2 text-purple-600 bg-purple-100 rounded-lg" />,
      features: [
        'Task assignments',
        'Project timeline views',
        'File sharing',
        'Team collaboration',
        'Progress tracking'
      ],
      price: 12000,
      category: 'operations'
    },
    {
      id: 'email_marketing',
      name: 'Email Marketing',
      description: 'Create and send professional email campaigns',
      icon: <Mail className="h-10 w-10 p-2 text-green-600 bg-green-100 rounded-lg" />,
      features: [
        'Campaign builder',
        'Contact segmentation',
        'Email templates',
        'Performance analytics',
        'Automation workflows'
      ],
      price: 10000,
      category: 'marketing'
    },
    {
      id: 'accounting',
      name: 'Accounting & Invoicing',
      description: 'Manage finances, invoicing, and expenses',
      icon: <CreditCard className="h-10 w-10 p-2 text-amber-600 bg-amber-100 rounded-lg" />,
      features: [
        'Invoice creation',
        'Expense tracking',
        'Financial reporting',
        'Tax preparation',
        'Bank reconciliation'
      ],
      price: 18000,
      category: 'finance'
    },
    {
      id: 'analytics',
      name: 'Business Analytics',
      description: 'Gain insights into your business performance',
      icon: <BarChart className="h-10 w-10 p-2 text-indigo-600 bg-indigo-100 rounded-lg" />,
      features: [
        'Interactive dashboards',
        'Custom reporting',
        'Data visualization',
        'Performance metrics',
        'Trend analysis'
      ],
      price: 20000,
      category: 'operations'
    },
    {
      id: 'document_management',
      name: 'Document Management',
      description: 'Store, manage, and share business documents',
      icon: <FileText className="h-10 w-10 p-2 text-red-600 bg-red-100 rounded-lg" />,
      features: [
        'Document storage',
        'Version control',
        'Access permissions',
        'Document sharing',
        'Searchable archives'
      ],
      price: 8000,
      category: 'operations'
    },
    {
      id: 'customer_support',
      name: 'Customer Support',
      description: 'Manage customer inquiries and support tickets',
      icon: <MessageCircle className="h-10 w-10 p-2 text-teal-600 bg-teal-100 rounded-lg" />,
      features: [
        'Ticket management',
        'Knowledge base',
        'Live chat',
        'Customer feedback',
        'Service level metrics'
      ],
      price: 15000,
      category: 'customer'
    },
    {
      id: 'database',
      name: 'Custom Database',
      description: 'Build and manage custom databases for your business',
      icon: <Database className="h-10 w-10 p-2 text-orange-600 bg-orange-100 rounded-lg" />,
      features: [
        'Custom data fields',
        'Form builder',
        'Data import/export',
        'Reporting tools',
        'API access'
      ],
      price: 25000,
      category: 'data'
    }
  ];

  const toggleTool = (toolId: string) => {
    setSelectedTools(prev => {
      if (prev.includes(toolId)) {
        return prev.filter(id => id !== toolId);
      } else {
        return [...prev, toolId];
      }
    });
  };

  const handleContinue = () => {
    onSelect(selectedTools);
  };

  const calculateTotalPrice = () => {
    return digitalTools
      .filter(tool => selectedTools.includes(tool.id))
      .reduce((total, tool) => total + tool.price, 0);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Select Digital Workspace Tools</CardTitle>
          <CardDescription>
            Choose the tools that will help your business operate more efficiently
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {digitalTools.map((tool) => (
              <div
                key={tool.id}
                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                  selectedTools.includes(tool.id) ? 'border-primary bg-primary/5' : ''
                }`}
                onClick={() => toggleTool(tool.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="shrink-0">
                    {tool.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">{tool.name}</h3>
                        <p className="text-sm text-muted-foreground">{tool.description}</p>
                      </div>
                      <Checkbox
                        checked={selectedTools.includes(tool.id)}
                        onCheckedChange={() => toggleTool(tool.id)}
                        className="h-5 w-5"
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <Badge variant="outline" className="text-xs">
                        ₦{tool.price.toLocaleString()}/month
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {tool.category}
                      </Badge>
                    </div>
                    <ul className="mt-3 space-y-1">
                      {tool.features.slice(0, 3).map((feature, idx) => (
                        <li key={idx} className="text-sm flex items-start">
                          <span className="text-primary mr-1">•</span> {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {selectedTools.length > 0 && (
            <div className="mt-6 p-4 border rounded-lg bg-muted/40">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-medium">Selected Tools ({selectedTools.length})</h3>
                  <p className="text-sm text-muted-foreground">Bundle savings applied at checkout</p>
                </div>
                <div className="text-right">
                  <div className="font-bold">₦{calculateTotalPrice().toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">per month</div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            onClick={handleContinue}
            disabled={selectedTools.length === 0}
          >
            {selectedTools.length > 0 ? 'Continue With Selected Tools' : 'Skip This Step'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};
