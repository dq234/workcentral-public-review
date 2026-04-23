
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { secureErrorHandler } from '@/utils/security/secureErrorHandler';
import { auditLogger } from '@/utils/security/auditLogger';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  context?: string;
}

interface State {
  hasError: boolean;
  errorCode?: string;
  userMessage?: string;
}

export class SecureErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true };
  }

  public async componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const context = this.props.context || 'application';
    
    // Use secure error handler to process the error
    const secureError = secureErrorHandler.handleError(
      'SYSTEM_ERROR',
      error,
      {
        action: `error_boundary_${context}`,
        timestamp: new Date()
      }
    );

    this.setState({
      errorCode: secureError.errorCode,
      userMessage: secureError.userMessage
    });

    // Log the error securely
    await auditLogger.log({
      action: 'error_boundary_triggered',
      resource_type: 'error_handling',
      details: {
        context,
        errorCode: secureError.errorCode,
        componentStack: errorInfo.componentStack?.substring(0, 500)
      },
      severity: 'high'
    });

    // Additional security check for potential attacks
    if (secureErrorHandler.isSecurityRelevantError(error)) {
      await auditLogger.log({
        action: 'security_relevant_error',
        resource_type: 'security',
        details: {
          context,
          errorType: error.name,
          potentialThreat: true
        },
        severity: 'critical'
      });
    }
  }

  private handleRetry = async () => {
    await auditLogger.log({
      action: 'error_boundary_retry',
      resource_type: 'error_handling',
      details: { context: this.props.context },
      severity: 'low'
    });

    this.setState({ 
      hasError: false, 
      errorCode: undefined, 
      userMessage: undefined 
    });
  };

  private handleReload = async () => {
    await auditLogger.log({
      action: 'error_boundary_reload',
      resource_type: 'error_handling',
      details: { context: this.props.context },
      severity: 'low'
    });

    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                Application Error
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                {this.state.userMessage || 'An unexpected error occurred. Our team has been notified.'}
              </p>
              
              {this.state.errorCode && (
                <p className="text-sm text-muted-foreground">
                  Error Code: {this.state.errorCode}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={this.handleRetry}
                  className="flex-1"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={this.handleReload}
                  className="flex-1"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Reload Page
                </Button>
                <Button variant="outline" size="sm" asChild className="flex-1">
                  <Link to="/">
                    <Home className="mr-2 h-4 w-4" />
                    Go Home
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
