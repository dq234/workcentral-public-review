
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { enhancedCache } from '@/utils/performance/enhancedCache';
import { memoryCache } from '@/utils/cache/cacheUtils';

export const PerformanceMonitoringPanel: React.FC = () => {
  const [cacheStats, setCacheStats] = useState<any>({});
  const [performanceMetrics, setPerformanceMetrics] = useState<any>({});

  useEffect(() => {
    const updateStats = () => {
      setCacheStats({
        api: enhancedCache.getStats('api'),
        user: enhancedCache.getStats('user'),
        analytics: enhancedCache.getStats('analytics'),
        overall: memoryCache.getStats(),
      });

      // Get performance metrics if available
      if ('performance' in window && performance.getEntriesByType) {
        const navigation = performance.getEntriesByType('navigation')[0] as any;
        const paint = performance.getEntriesByType('paint');
        
        setPerformanceMetrics({
          domContentLoaded: navigation?.domContentLoadedEventEnd - navigation?.domContentLoadedEventStart,
          loadComplete: navigation?.loadEventEnd - navigation?.loadEventStart,
          firstPaint: paint.find(p => p.name === 'first-paint')?.startTime,
          firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime,
        });
      }
    };

    updateStats();
    const interval = setInterval(updateStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const clearCache = () => {
    memoryCache.clear();
    setCacheStats({});
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Performance Monitoring</CardTitle>
          <Button variant="outline" size="sm" onClick={clearCache}>
            Clear Cache
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="cache" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="cache">Cache Stats</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>
          
          <TabsContent value="cache" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(cacheStats).map(([namespace, stats]: [string, any]) => (
                <Card key={namespace}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm capitalize">{namespace} Cache</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Entries:</span>
                      <Badge variant="secondary">{stats?.totalEntries || stats?.size || 0}</Badge>
                    </div>
                    {stats?.totalHits && (
                      <div className="flex justify-between">
                        <span className="text-sm">Total Hits:</span>
                        <Badge variant="secondary">{stats.totalHits}</Badge>
                      </div>
                    )}
                    {stats?.hitRate && (
                      <div className="flex justify-between">
                        <span className="text-sm">Hit Rate:</span>
                        <Badge variant={stats.hitRate > 0.7 ? "default" : "destructive"}>
                          {(stats.hitRate * 100).toFixed(1)}%
                        </Badge>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="performance" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(performanceMetrics).map(([metric, value]: [string, any]) => (
                <div key={metric} className="flex justify-between items-center p-2 border rounded">
                  <span className="text-sm capitalize">{metric.replace(/([A-Z])/g, ' $1')}</span>
                  <Badge variant={value < 100 ? "default" : value < 1000 ? "secondary" : "destructive"}>
                    {typeof value === 'number' ? `${value.toFixed(2)}ms` : 'N/A'}
                  </Badge>
                </div>
              ))}
            </div>
            
            <div className="text-xs text-muted-foreground">
              <p>Performance metrics are updated every 5 seconds.</p>
              <p>Green badges indicate good performance, red badges indicate potential issues.</p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
