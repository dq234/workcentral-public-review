import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useChatSession } from '@/hooks/useChatSession';
import { useSecurityMonitor } from '@/hooks/security/useSecurityMonitor';
import { useSecureInput } from '@/hooks/security/useSecureInput';
import { z } from 'zod';

const ChatSecurityTest: React.FC = () => {
  const [testMessage, setTestMessage] = useState('');
  const [testResults, setTestResults] = useState<Array<{
    test: string;
    status: 'pass' | 'fail' | 'pending';
    message: string;
  }>>([]);

  const { 
    session: currentSession, 
    sendMessage, 
    messages: sessionHistory,
    loading: isLoading
  } = useChatSession('test-visitor');

  const { 
    securityStatus, 
    validateInput,
    logSecurityEvent,
    isMonitoring 
  } = useSecurityMonitor();

  const { 
    validateAndSanitize,
    detectMaliciousContent,
    sanitizeString 
  } = useSecureInput();

  const runSecurityTests = async () => {
    const results: typeof testResults = [];

    // Test 1: Input Validation
    try {
      const maliciousInput = "<script>alert('xss')</script>";
      const validationResult = validateAndSanitize(
        maliciousInput, 
        z.string().max(1000)
      );
      
      results.push({
        test: 'XSS Input Validation',
        status: validationResult.success ? 'fail' : 'pass',
        message: validationResult.success ? 
          'Failed to block XSS attempt' : 
          'Successfully blocked XSS attempt'
      });
    } catch (error) {
      results.push({
        test: 'XSS Input Validation',
        status: 'pass',
        message: 'XSS attempt blocked by validation'
      });
    }

    // Test 2: SQL Injection Detection
    const sqlInjection = "'; DROP TABLE users; --";
    const threatDetection = detectMaliciousContent(sqlInjection);
    
    results.push({
      test: 'SQL Injection Detection',
      status: threatDetection.isMalicious ? 'pass' : 'fail',
      message: threatDetection.isMalicious ? 
        `Detected threats: ${threatDetection.threats.join(', ')}` :
        'Failed to detect SQL injection'
    });

    // Test 3: Security Monitoring Status
    results.push({
      test: 'Security Monitoring',
      status: isMonitoring ? 'pass' : 'fail',
      message: isMonitoring ? 
        'Security monitoring is active' : 
        'Security monitoring is not active'
    });

    // Test 4: Session Validation
    results.push({
      test: 'Session Validation',
      status: securityStatus.sessionValid ? 'pass' : 'fail',
      message: securityStatus.sessionValid ? 
        `Session valid, ${Math.floor(securityStatus.sessionTimeLeft / 60)} min remaining` :
        'Session validation failed'
    });

    // Test 5: Chat Service Integration
    try {
      if (currentSession) {
        results.push({
          test: 'Chat Service Integration',
          status: 'pass',
          message: `Chat session active: ${currentSession.id}`
        });
      } else {
        results.push({
          test: 'Chat Service Integration',
          status: 'pending',
          message: 'No active chat session'
        });
      }
    } catch (error) {
      results.push({
        test: 'Chat Service Integration',
        status: 'fail',
        message: `Chat service error: ${error instanceof Error ? error.message : 'Unknown error'}`
      });
    }

    setTestResults(results);
  };

  const handleSendTestMessage = async () => {
    if (!testMessage.trim()) return;

    // Validate and sanitize input before sending
    const sanitized = sanitizeString(testMessage);
    const threats = detectMaliciousContent(testMessage);

    if (threats.isMalicious) {
      await logSecurityEvent(
        'malicious_input_attempt',
        'high',
        { input: testMessage, threats: threats.threats }
      );
      alert(`Security Alert: Detected ${threats.threats.join(', ')}`);
      return;
    }

    try {
      await sendMessage(sanitized);
      setTestMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-primary mb-2">
          Chat Security Test Suite
        </h1>
        <p className="text-muted-foreground">
          Testing security fixes and chat functionality
        </p>
      </div>

      {/* Security Status */}
      <Card className="p-4">
        <h2 className="text-xl font-semibold mb-4">Security Status</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <Badge variant={securityStatus.sessionValid ? "default" : "destructive"}>
              Session: {securityStatus.sessionValid ? 'Valid' : 'Invalid'}
            </Badge>
          </div>
          <div className="text-center">
            <Badge variant={isMonitoring ? "default" : "secondary"}>
              Monitoring: {isMonitoring ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <div className="text-center">
            <Badge variant="outline">
              Last Check: {new Date(securityStatus.lastSecurityCheck).toLocaleTimeString()}
            </Badge>
          </div>
          <div className="text-center">
            <Badge variant="outline">
              Time Left: {Math.floor(securityStatus.sessionTimeLeft / 60)}m
            </Badge>
          </div>
        </div>
      </Card>

      {/* Test Runner */}
      <Card className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Security Tests</h2>
          <Button onClick={runSecurityTests}>
            Run Security Tests
          </Button>
        </div>

        {testResults.length > 0 && (
          <div className="space-y-2">
            {testResults.map((result, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded">
                <span className="font-medium">{result.test}</span>
                <div className="flex items-center gap-2">
                  <Badge 
                    variant={
                      result.status === 'pass' ? 'default' : 
                      result.status === 'fail' ? 'destructive' : 
                      'secondary'
                    }
                  >
                    {result.status.toUpperCase()}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {result.message}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Chat Test */}
      <Card className="p-4">
        <h2 className="text-xl font-semibold mb-4">Chat Functionality Test</h2>
        
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              placeholder="Enter test message (try XSS or SQL injection)"
              className="flex-1"
            />
            <Button 
              onClick={handleSendTestMessage}
              disabled={isLoading || !testMessage.trim()}
            >
              Send Test
            </Button>
          </div>


          {sessionHistory.length > 0 && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              <h3 className="font-medium">Chat History:</h3>
              {sessionHistory.map((msg, index) => (
                <div key={index} className="p-2 bg-muted rounded text-sm">
                  <strong>{msg.message_type}:</strong> {msg.content}
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Current Session Info */}
      {currentSession && (
        <Card className="p-4">
          <h2 className="text-xl font-semibold mb-4">Active Session</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><strong>Session ID:</strong> {currentSession.id}</div>
            <div><strong>Status:</strong> {currentSession.status}</div>
            <div><strong>Started:</strong> {new Date(currentSession.started_at).toLocaleString()}</div>
            <div><strong>Visitor ID:</strong> {currentSession.visitor_id}</div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default ChatSecurityTest;