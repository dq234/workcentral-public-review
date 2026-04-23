
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Clock, CreditCard, CheckCircle } from 'lucide-react';
import { useEnhancedBookingSystem, ServiceAccess } from '@/hooks/useEnhancedBookingSystem';

interface EnhancedServiceAccessGuardProps {
  serviceTypeId: string;
  usageHours?: number;
  children: React.ReactNode;
  onPaymentRequired?: (accessInfo: ServiceAccess) => void;
}

export const EnhancedServiceAccessGuard: React.FC<EnhancedServiceAccessGuardProps> = ({
  serviceTypeId,
  usageHours = 1,
  children,
  onPaymentRequired
}) => {
  const { checkServiceAccess } = useEnhancedBookingSystem();
  const [accessInfo, setAccessInfo] = useState<ServiceAccess | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
  }, [serviceTypeId, usageHours]);

  const checkAccess = async () => {
    setLoading(true);
    try {
      console.log('Checking access for service:', serviceTypeId, 'hours:', usageHours);
      const result = await checkServiceAccess(serviceTypeId, usageHours);
      console.log('Access result:', result);
      setAccessInfo(result);
    } catch (error) {
      console.error('Error checking access:', error);
      setAccessInfo({
        allowed: false,
        reason: 'Error checking access',
        requires_payment: false
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentClick = () => {
    if (accessInfo && onPaymentRequired) {
      onPaymentRequired(accessInfo);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span>Checking access permissions...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!accessInfo?.allowed) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <span>Access Required</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {accessInfo?.reason || 'Access denied'}
            </AlertDescription>
          </Alert>

          {accessInfo?.requires_payment && (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="text-sm">Additional payment required</span>
                {accessInfo.addon_price && (
                  <Badge variant="secondary">
                    ₦{accessInfo.addon_price.toLocaleString()}/{usageHours}h
                  </Badge>
                )}
              </div>
              
              <Button 
                onClick={handlePaymentClick}
                className="w-full"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Proceed with Payment
              </Button>
            </div>
          )}

          {!accessInfo?.requires_payment && (
            <Alert>
              <AlertDescription>
                Please contact support to upgrade your plan for access to this service.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Access Granted</span>
            </div>
            <Badge variant="outline">
              {accessInfo.reason}
            </Badge>
          </div>
          
          {accessInfo.quota_limit && (
            <div className="mt-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3 inline mr-1" />
              Usage: {accessInfo.current_usage || 0}h / {accessInfo.quota_limit}h this month
            </div>
          )}
        </CardContent>
      </Card>
      
      {children}
    </div>
  );
};
