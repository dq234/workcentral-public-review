import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { useSmartCheckIn } from '@/hooks/useSmartCheckIn';
import { 
  getWorkspaceIdSafely, 
  validateCheckInForm, 
  handleCheckInError,
  testDatabaseConnection,
  ensureWorkspaceLocationsExist
} from '@/lib/checkInFixes';

interface CheckInTestProps {
  onSuccess?: (result: any) => void;
}

export const CheckInTest: React.FC<CheckInTestProps> = ({ onSuccess }) => {
  const { smartCheckInAsync, isCheckingIn } = useSmartCheckIn();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [systemStatus, setSystemStatus] = useState<'checking' | 'ready' | 'error'>('checking');

  // Test check-in data
  const testVisitor = {
    firstName: 'Test',
    lastName: 'Visitor',
    email: 'test@example.com',
    phone: '+1234567890',
    company: 'Test Company',
    visitorType: 'business' as const,
    purposeOfVisit: 'Testing check-in functionality',
    locationId: '',
    workspaceId: '',
    hostName: 'Reception',
    hostId: ''
  };

  useEffect(() => {
    initializeSystem();
  }, []);

  const initializeSystem = async () => {
    try {
      // Test database connection
      const dbConnected = await testDatabaseConnection();
      if (!dbConnected) {
        throw new Error('Database connection failed');
      }

      // Ensure workspace locations exist
      const locationsExist = await ensureWorkspaceLocationsExist();
      if (!locationsExist) {
        throw new Error('No workspace locations configured');
      }

      // Get workspace ID
      const wsId = await getWorkspaceIdSafely();
      if (!wsId) {
        throw new Error('No workspace ID available');
      }

      setWorkspaceId(wsId);
      setSystemStatus('ready');
      
      toast({
        title: "System Ready",
        description: "Check-in system is properly configured and ready to test.",
      });

    } catch (error) {
      console.error('System initialization failed:', error);
      setSystemStatus('error');
      handleCheckInError(error, initializeSystem);
    }
  };

  const testCheckIn = async () => {
    if (!workspaceId) {
      toast({
        title: "System Not Ready", 
        description: "Please wait for system initialization to complete.",
        variant: "destructive"
      });
      return;
    }

    // Prepare test data with workspace ID
    const testData = {
      ...testVisitor,
      workspaceId
    };

    // Validate form data
    const validation = validateCheckInForm(testData);
    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      toast({
        title: "Validation Error",
        description: firstError,
        variant: "destructive"
      });
      return;
    }

    try {
      console.log('🧪 Testing check-in with data:', testData);
      
      const result = await smartCheckInAsync({
        first_name: testData.firstName,
        last_name: testData.lastName,
        email: testData.email,
        phone: testData.phone,
        company: testData.company,
        purpose_of_visit: testData.purposeOfVisit,
        visitor_type: testData.visitorType,
        host_name: testData.hostName,
        expected_duration: 60
      });

      console.log('✅ Check-in test successful:', result);
      
      toast({
        title: "✅ Check-in Test Successful!",
        description: `Test visitor ${testData.firstName} ${testData.lastName} has been checked in successfully.`,
      });

      onSuccess?.(result);

    } catch (error) {
      console.error('❌ Check-in test failed:', error);
      handleCheckInError(error, testCheckIn);
    }
  };

  const getStatusColor = () => {
    switch (systemStatus) {
      case 'ready': return 'bg-green-100 border-green-300';
      case 'error': return 'bg-red-100 border-red-300';
      default: return 'bg-yellow-100 border-yellow-300';
    }
  };

  const getStatusMessage = () => {
    switch (systemStatus) {
      case 'ready': return '✅ System Ready - All components are working correctly';
      case 'error': return '❌ System Error - Please check console for details';
      default: return '🔄 Checking System - Please wait...';
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>🧪 Check-in System Test</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* System Status */}
          <div className={`p-4 rounded-lg border-2 ${getStatusColor()}`}>
            <p className="font-medium">{getStatusMessage()}</p>
            {workspaceId && (
              <p className="text-sm text-gray-600 mt-1">
                Workspace ID: {workspaceId}
              </p>
            )}
          </div>

          {/* Test Data Display */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium mb-2">Test Visitor Data:</h3>
            <div className="text-sm space-y-1">
              <p><strong>Name:</strong> {testVisitor.firstName} {testVisitor.lastName}</p>
              <p><strong>Email:</strong> {testVisitor.email}</p>
              <p><strong>Phone:</strong> {testVisitor.phone}</p>
              <p><strong>Company:</strong> {testVisitor.company}</p>
              <p><strong>Purpose:</strong> {testVisitor.purposeOfVisit}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <Button
              onClick={testCheckIn}
              disabled={systemStatus !== 'ready' || isCheckingIn}
              className="flex-1"
            >
              {isCheckingIn ? '🔄 Testing Check-in...' : '🧪 Test Check-in'}
            </Button>
            
            <Button
              onClick={initializeSystem}
              variant="outline"
              disabled={systemStatus === 'checking'}
              className="flex-1"
            >
              {systemStatus === 'checking' ? '🔄 Initializing...' : '🔄 Reinitialize'}
            </Button>
          </div>

          {/* Debug Information */}
          <details className="text-sm">
            <summary className="cursor-pointer font-medium">Debug Information</summary>
            <div className="mt-2 p-3 bg-gray-100 rounded text-xs">
              <pre>{JSON.stringify({ workspaceId, systemStatus }, null, 2)}</pre>
            </div>
          </details>
        </CardContent>
      </Card>
    </div>
  );
};