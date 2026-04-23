import React, { useEffect, useState } from 'react';
import { useWebVitals } from '@/hooks/useWebVitals';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Activity, Zap, Clock, Eye, Wifi } from 'lucide-react';

interface PerformanceMetrics {
  lcp: number | null;
  fid: number | null;
  cls: number | null;
  fcp: number | null;
  ttfb: number | null;
}

interface PerformanceAlert {
  metric: string;
  value: number;
  threshold: number;
  severity: 'warning' | 'error';
  timestamp: number;
}

export const PerformanceMonitor: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    lcp: null,
    fid: null,
    cls: null,
    fcp: null,
    ttfb: null
  });

  const [alerts, setAlerts] = useState<PerformanceAlert[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  useWebVitals((metric) => {
    setMetrics(prev => ({
      ...prev,
      [metric.name.toLowerCase()]: metric.value
    }));

    // Check for performance alerts
    checkPerformanceThresholds(metric.name, metric.value);
  });

  const checkPerformanceThresholds = (metric: string, value: number) => {
    const thresholds = {
      LCP: 2500,
      FID: 100,
      CLS: 0.1,
      FCP: 1800,
      TTFB: 800
    };

    const threshold = thresholds[metric as keyof typeof thresholds];
    if (threshold && value > threshold) {
      const severity = value > threshold * 1.5 ? 'error' : 'warning';
      
      setAlerts(prev => [
        ...prev.slice(-4), // Keep only last 5 alerts
        {
          metric,
          value,
          threshold,
          severity,
          timestamp: Date.now()
        }
      ]);
    }
  };

  const getMetricRating = (metric: string, value: number | null): 'good' | 'needs-improvement' | 'poor' => {
    if (value === null) return 'good';

    const thresholds = {
      lcp: { good: 2500, poor: 4000 },
      fid: { good: 100, poor: 300 },
      cls: { good: 0.1, poor: 0.25 },
      fcp: { good: 1800, poor: 3000 },
      ttfb: { good: 800, poor: 1800 }
    };

    const threshold = thresholds[metric as keyof typeof thresholds];
    if (!threshold) return 'good';

    if (value <= threshold.good) return 'good';
    if (value <= threshold.poor) return 'needs-improvement';
    return 'poor';
  };

  const getRatingColor = (rating: string): string => {
    switch (rating) {
      case 'good': return 'text-green-600';
      case 'needs-improvement': return 'text-yellow-600';
      case 'poor': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getRatingBadgeVariant = (rating: string): 'default' | 'secondary' | 'destructive' => {
    switch (rating) {
      case 'good': return 'default';
      case 'needs-improvement': return 'secondary';
      case 'poor': return 'destructive';
      default: return 'default';
    }
  };

  const getProgressValue = (metric: string, value: number | null): number => {
    if (value === null) return 0;

    const maxValues = {
      lcp: 4000,
      fid: 300,
      cls: 0.25,
      fcp: 3000,
      ttfb: 1800
    };

    const maxValue = maxValues[metric as keyof typeof maxValues];
    return Math.min((value / maxValue) * 100, 100);
  };

  const formatValue = (metric: string, value: number | null): string => {
    if (value === null) return '-';
    
    if (metric === 'cls') {
      return value.toFixed(3);
    }
    
    return `${Math.round(value)}ms`;
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'lcp': return <Eye className="h-4 w-4" />;
      case 'fid': return <Zap className="h-4 w-4" />;
      case 'cls': return <Activity className="h-4 w-4" />;
      case 'fcp': return <Clock className="h-4 w-4" />;
      case 'ttfb': return <Wifi className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getMetricDescription = (metric: string): string => {
    switch (metric) {
      case 'lcp': return 'Largest Contentful Paint - Loading performance';
      case 'fid': return 'First Input Delay - Interactivity';
      case 'cls': return 'Cumulative Layout Shift - Visual stability';
      case 'fcp': return 'First Contentful Paint - Perceived loading';
      case 'ttfb': return 'Time to First Byte - Server response';
      default: return 'Performance metric';
    }
  };

  // Toggle visibility with keyboard shortcut
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key === 'P') {
        setIsVisible(prev => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, []);

  if (!isVisible) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsVisible(true)}
          className="bg-primary text-primary-foreground p-2 rounded-full shadow-lg hover:bg-primary/90 transition-colors"
          title="Show Performance Monitor (Ctrl+Shift+P)"
        >
          <Activity className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80">
      <Card className="border-2 shadow-xl">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Performance Monitor</CardTitle>
            <button
              onClick={() => setIsVisible(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              ×
            </button>
          </div>
          <CardDescription className="text-xs">
            Real-time Web Vitals monitoring
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-3">
          {Object.entries(metrics).map(([metric, value]) => {
            const rating = getMetricRating(metric, value);
            const progressValue = getProgressValue(metric, value);
            
            return (
              <div key={metric} className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getMetricIcon(metric)}
                    <span className="text-xs font-medium uppercase">{metric}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs ${getRatingColor(rating)}`}>
                      {formatValue(metric, value)}
                    </span>
                    <Badge 
                      variant={getRatingBadgeVariant(rating)}
                      className="text-xs py-0 px-1"
                    >
                      {rating === 'needs-improvement' ? 'Fair' : rating}
                    </Badge>
                  </div>
                </div>
                <Progress 
                  value={progressValue} 
                  className="h-1"
                  title={getMetricDescription(metric)}
                />
              </div>
            );
          })}

          {alerts.length > 0 && (
            <div className="border-t pt-2 mt-2">
              <p className="text-xs font-medium text-muted-foreground mb-1">Recent Alerts</p>
              <div className="space-y-1">
                {alerts.slice(-2).map((alert, index) => (
                  <div key={index} className="text-xs p-1 rounded border-l-2 border-l-destructive bg-destructive/5">
                    <span className="font-medium">{alert.metric}</span> exceeded threshold:
                    <span className="ml-1">{formatValue(alert.metric.toLowerCase(), alert.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PerformanceMonitor;