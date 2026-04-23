import React, { Component, ReactNode } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw, Home, Bug, Copy, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  level?: 'component' | 'page' | 'global';
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
  errorId: string;
  retryCount: number;
  showDetails: boolean;
  copied: boolean;
}

export class EnhancedErrorBoundary extends Component<Props, State> {
  private maxRetries = 3;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      errorId: '',
      retryCount: 0,
      showDetails: false,
      copied: false
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    const errorId = `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return {
      hasError: true,
      error,
      errorId
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorInfo });
    
    // Enhanced error logging
    const errorData = {
      id: this.state.errorId,
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      level: this.props.level || 'component',
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      retryCount: this.state.retryCount
    };

    console.error('Enhanced Error Boundary caught an error:', errorData);
    
    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);

    // Announce error to screen readers
    if ((window as any).announceToScreenReader) {
      (window as any).announceToScreenReader(
        `An error occurred: ${error.message}. Error recovery options are available.`
      );
    }
  }

  handleRetry = () => {
    if (this.state.retryCount < this.maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: undefined,
        errorInfo: undefined,
        retryCount: prevState.retryCount + 1,
        showDetails: false,
        copied: false
      }));
      
      toast({
        title: "Retrying...",
        description: `Attempt ${this.state.retryCount + 1} of ${this.maxRetries}`,
      });
    } else {
      toast({
        title: "Maximum retries reached",
        description: "Please refresh the page or contact support.",
        variant: "destructive"
      });
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  handleCopyError = async () => {
    const errorDetails = {
      id: this.state.errorId,
      message: this.state.error?.message,
      stack: this.state.error?.stack,
      componentStack: this.state.errorInfo?.componentStack,
      url: window.location.href,
      timestamp: new Date().toISOString()
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(errorDetails, null, 2));
      this.setState({ copied: true });
      toast({
        title: "Error details copied",
        description: "Error information has been copied to clipboard"
      });
      
      setTimeout(() => {
        this.setState({ copied: false });
      }, 2000);
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Unable to copy error details to clipboard",
        variant: "destructive"
      });
    }
  };

  handleReportBug = () => {
    const subject = encodeURIComponent(`Bug Report - Error ID: ${this.state.errorId}`);
    const body = encodeURIComponent(`
Error Details:
- ID: ${this.state.errorId}
- Message: ${this.state.error?.message}
- URL: ${window.location.href}
- Timestamp: ${new Date().toISOString()}

Steps to reproduce:
1. 
2. 
3. 

Expected behavior:


Actual behavior:


Additional context:

`);
    window.open(`mailto:support@example.com?subject=${subject}&body=${body}`);
  };

  toggleDetails = () => {
    this.setState(prevState => ({ showDetails: !prevState.showDetails }));
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const { level = 'component' } = this.props;
      const canRetry = this.state.retryCount < this.maxRetries;

      return (
        <div 
          className="min-h-screen flex items-center justify-center p-4"
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
        >
          <Alert variant="destructive" className="max-w-2xl animate-fade-in">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <AlertTitle className="text-lg font-semibold">
              {level === 'global' ? 'Application Error' : 
               level === 'page' ? 'Page Error' : 'Component Error'}
            </AlertTitle>
            <AlertDescription className="mt-3 space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Something went wrong and we're working to fix it. Your data is safe.
                </p>
                <p className="font-mono text-xs bg-muted p-2 rounded border">
                  Error ID: {this.state.errorId}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {canRetry && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={this.handleRetry}
                    className="hover-scale"
                    aria-label={`Retry (${this.maxRetries - this.state.retryCount} attempts remaining)`}
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Try Again ({this.maxRetries - this.state.retryCount} left)
                  </Button>
                )}

                {level !== 'component' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={this.handleReload}
                    className="hover-scale"
                    aria-label="Reload the entire page"
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reload Page
                  </Button>
                )}

                {level !== 'component' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={this.handleGoHome}
                    className="hover-scale"
                    aria-label="Navigate to home page"
                  >
                    <Home className="mr-2 h-4 w-4" />
                    Go Home
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={this.handleCopyError}
                  className="hover-scale"
                  aria-label="Copy error details to clipboard"
                  disabled={this.state.copied}
                >
                  {this.state.copied ? (
                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="mr-2 h-4 w-4" />
                  )}
                  {this.state.copied ? 'Copied!' : 'Copy Details'}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={this.handleReportBug}
                  className="hover-scale"
                  aria-label="Report this error to support"
                >
                  <Bug className="mr-2 h-4 w-4" />
                  Report Issue
                </Button>
              </div>

              {process.env.NODE_ENV === 'development' && (
                <div className="border-t pt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={this.toggleDetails}
                    className="text-xs"
                    aria-expanded={this.state.showDetails}
                    aria-controls="error-details"
                  >
                    {this.state.showDetails ? 'Hide' : 'Show'} Technical Details
                  </Button>
                  
                  {this.state.showDetails && (
                    <div id="error-details" className="mt-2 space-y-2">
                      <div>
                        <strong className="text-xs">Error Message:</strong>
                        <pre className="text-xs bg-muted p-2 rounded mt-1 overflow-auto">
                          {this.state.error?.message}
                        </pre>
                      </div>
                      
                      {this.state.error?.stack && (
                        <div>
                          <strong className="text-xs">Stack Trace:</strong>
                          <pre className="text-xs bg-muted p-2 rounded mt-1 overflow-auto max-h-32">
                            {this.state.error.stack}
                          </pre>
                        </div>
                      )}
                      
                      {this.state.errorInfo?.componentStack && (
                        <div>
                          <strong className="text-xs">Component Stack:</strong>
                          <pre className="text-xs bg-muted p-2 rounded mt-1 overflow-auto max-h-32">
                            {this.state.errorInfo.componentStack}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </AlertDescription>
          </Alert>
        </div>
      );
    }

    return this.props.children;
  }
}