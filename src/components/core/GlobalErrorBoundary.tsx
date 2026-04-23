import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';
import { logger } from '@/lib/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  level?: 'page' | 'component' | 'global';
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  errorId?: string;
}

export class GlobalErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    const errorId = crypto.randomUUID();
    return { 
      hasError: true, 
      error,
      errorId
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const errorId = this.state.errorId || crypto.randomUUID();
    
    // Log to centralized logger with telemetry
    logger.error('Error Boundary Caught Error', {
      errorId,
      errorMessage: error.message,
      errorStack: error.stack,
      componentStack: errorInfo.componentStack,
      level: this.props.level || 'component',
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString()
    });

    this.setState({ errorInfo, errorId });
  }

  private handleReload = () => {
    logger.userAction('error_boundary_reload', { errorId: this.state.errorId });
    window.location.reload();
  };

  private handleGoHome = () => {
    logger.userAction('error_boundary_home', { errorId: this.state.errorId });
    window.location.href = '/';
  };

  private handleRetry = () => {
    logger.userAction('error_boundary_retry', { errorId: this.state.errorId });
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  private handleReportBug = () => {
    logger.userAction('error_boundary_report', { errorId: this.state.errorId });
    
    // Open issue tracker or support system
    const bugReport = {
      errorId: this.state.errorId,
      message: this.state.error?.message,
      stack: this.state.error?.stack,
      url: window.location.href,
      timestamp: new Date().toISOString()
    };
    
    const mailto = `mailto:support@workcentral.com?subject=Error Report (${this.state.errorId})&body=${encodeURIComponent(JSON.stringify(bugReport, null, 2))}`;
    window.open(mailto);
  };

  public render() {
    if (this.state.hasError) {
      // Custom fallback for specific levels
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const isComponentLevel = this.props.level === 'component';
      
      return (
        <div className={`flex items-center justify-center p-8 ${isComponentLevel ? 'min-h-[200px]' : 'min-h-screen'} bg-background`}>
          <div className="text-center space-y-6 max-w-md">
            <div className="space-y-2">
              <AlertTriangle className="h-16 w-16 text-destructive mx-auto" />
              <h1 className={`${isComponentLevel ? 'text-lg' : 'text-2xl'} font-bold text-foreground`}>
                {isComponentLevel ? 'Component Error' : 'Something went wrong'}
              </h1>
              <p className="text-muted-foreground">
                {isComponentLevel 
                  ? 'This component encountered an error and cannot be displayed.'
                  : 'An unexpected error occurred. Our team has been notified.'
                }
              </p>
              
              {this.state.errorId && (
                <p className="text-xs text-muted-foreground font-mono">
                  Error ID: {this.state.errorId}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={this.handleRetry} variant="default" className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Try Again
              </Button>
              
              {!isComponentLevel && (
                <>
                  <Button onClick={this.handleReload} variant="outline" className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Reload Page
                  </Button>
                  
                  <Button onClick={this.handleGoHome} variant="outline" className="gap-2">
                    <Home className="h-4 w-4" />
                    Go Home
                  </Button>
                </>
              )}
              
              <Button onClick={this.handleReportBug} variant="ghost" className="gap-2">
                <Bug className="h-4 w-4" />
                Report Issue
              </Button>
            </div>

            {import.meta.env.DEV && this.state.error && (
              <details className="mt-6 text-left bg-muted p-4 rounded border">
                <summary className="cursor-pointer font-medium text-sm">
                  Development Error Details
                </summary>
                <div className="mt-2 space-y-2">
                  <div>
                    <strong className="text-xs">Error:</strong>
                    <pre className="text-xs text-destructive mt-1 whitespace-pre-wrap">
                      {this.state.error.message}
                    </pre>
                  </div>
                  <div>
                    <strong className="text-xs">Stack:</strong>
                    <pre className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap overflow-auto max-h-32">
                      {this.state.error.stack}
                    </pre>
                  </div>
                  {this.state.errorInfo && (
                    <div>
                      <strong className="text-xs">Component Stack:</strong>
                      <pre className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap overflow-auto max-h-32">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </div>
                  )}
                </div>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}