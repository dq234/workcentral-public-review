
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, AlertTriangle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ComplianceItem {
  name: string;
  status: 'complete' | 'incomplete' | 'warning';
  description: string;
  action?: string;
  actionUrl?: string;
}

export const GoogleMerchantCompliance: React.FC = () => {
  const complianceItems: ComplianceItem[] = [
    {
      name: 'Business Information',
      status: 'complete',
      description: '#5 Alhaji Tokan St, Alaka Estate, Surulere, Lagos — +2347043303377',
    },
    {
      name: 'Website Verification',
      status: 'incomplete',
      description: 'Domain ownership needs verification in Google Merchant Center',
      action: 'Verify Domain',
      actionUrl: 'https://merchants.google.com'
    },
    {
      name: 'Product Feed',
      status: 'warning',
      description: 'Service catalog created but needs to be uploaded to GMC',
      action: 'Upload Feed',
      actionUrl: '/product-feed.txt'
    },
    {
      name: 'Return Policy',
      status: 'incomplete',
      description: 'Service cancellation and refund policy needs to be published',
      action: 'Create Policy',
      actionUrl: '/terms-of-service'
    },
    {
      name: 'Privacy Policy',
      status: 'complete',
      description: 'Privacy policy is accessible and compliant',
    },
    {
      name: 'Contact Information',
      status: 'complete',
      description: 'Customer service contact details are clearly displayed',
    },
    {
      name: 'Structured Data',
      status: 'complete',
      description: 'Organization and LocalBusiness schema implemented',
    },
    {
      name: 'SSL Certificate',
      status: 'complete',
      description: 'Website is secure with valid HTTPS certificate',
    }
  ];

  const getStatusIcon = (status: ComplianceItem['status']) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'incomplete':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: ComplianceItem['status']) => {
    switch (status) {
      case 'complete':
        return <Badge variant="default" className="bg-green-500">Complete</Badge>;
      case 'incomplete':
        return <Badge variant="destructive">Incomplete</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="bg-yellow-500 text-white">Action Needed</Badge>;
    }
  };

  const completedItems = complianceItems.filter(item => item.status === 'complete').length;
  const completionPercentage = Math.round((completedItems / complianceItems.length) * 100);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Google Merchant Center Compliance
            <Badge variant="outline">{completionPercentage}% Complete</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {complianceItems.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(item.status)}
                  <div>
                    <h4 className="font-medium">{item.name}</h4>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusBadge(item.status)}
                  {item.action && item.actionUrl && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={item.actionUrl} target="_blank" rel="noopener noreferrer">
                        {item.action}
                        <ExternalLink className="h-4 w-4 ml-1" />
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Next Steps for Google Merchant Center</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <h4 className="font-medium text-blue-900 dark:text-blue-100">1. Update Google Merchant Center Account</h4>
              <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                Change your website URL from the old domain to workcentral.io and verify ownership.
              </p>
            </div>
            
            <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <h4 className="font-medium text-green-900 dark:text-green-100">2. Upload Product Feed</h4>
              <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                Use the generated service catalog to create your product feed in GMC.
              </p>
            </div>
            
            <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
              <h4 className="font-medium text-yellow-900 dark:text-yellow-100">3. Update Google Business Profile</h4>
              <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                Ensure your GBP reflects the new website URL and current service offerings.
              </p>
            </div>
            
            <div className="p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
              <h4 className="font-medium text-purple-900 dark:text-purple-100">4. Monitor Performance</h4>
              <p className="text-sm text-purple-700 dark:text-purple-300 mt-1">
                Track your GMC performance and address any policy violations promptly.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
