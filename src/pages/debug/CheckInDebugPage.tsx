import React, { useState } from 'react';
import { CheckInTest } from '@/components/debug/CheckInTest';
import { QRCheckoutTest } from '@/components/debug/QRCheckoutTest';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export const CheckInDebugPage: React.FC = () => {
  const [activeTest, setActiveTest] = useState<'checkin' | 'qrcheckout'>('checkin');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Visitor Management System Diagnostics
          </h1>
          <p className="text-gray-600">
            Test and diagnose visitor management functionality
          </p>
        </div>

        {/* Test Selection */}
        <Card className="max-w-2xl mx-auto mb-6">
          <CardContent className="p-4">
            <div className="flex space-x-4 justify-center">
              <Button
                variant={activeTest === 'checkin' ? 'default' : 'outline'}
                onClick={() => setActiveTest('checkin')}
              >
                Check-in Test
              </Button>
              <Button
                variant={activeTest === 'qrcheckout' ? 'default' : 'outline'}
                onClick={() => setActiveTest('qrcheckout')}
              >
                QR Checkout Test
              </Button>
            </div>
          </CardContent>
        </Card>
        
        {/* Active Test Component */}
        {activeTest === 'checkin' ? (
          <CheckInTest 
            onSuccess={(result) => {
              console.log('Check-in test completed successfully:', result);
            }}
          />
        ) : (
          <QRCheckoutTest />
        )}
      </div>
    </div>
  );
};