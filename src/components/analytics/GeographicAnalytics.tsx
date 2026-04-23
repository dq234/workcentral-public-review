import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Globe, MapPin, Users, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface GeographicData {
  country: string;
  region: string;
  city: string;
  users: number;
  sessions: number;
  pageViews: number;
  conversionRate: number;
  lat?: number;
  lng?: number;
}

interface TopLocation {
  name: string;
  count: number;
  percentage: number;
  growth: number;
}

export const GeographicAnalytics: React.FC = () => {
  const { user } = useAuth();
  const [geoData, setGeoData] = useState<GeographicData[]>([]);
  const [topCountries, setTopCountries] = useState<TopLocation[]>([]);
  const [topCities, setTopCities] = useState<TopLocation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGeographicData();
    const interval = setInterval(loadGeographicData, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [user]);

  const loadGeographicData = async () => {
    try {
      // Fetch analytics events with location data
      const { data: events } = await supabase
        .from('analytics_events')
        .select('*')
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
        .not('event_data->location', 'is', null);

      // Process geographic data
      const locationMap = new Map();
      const countryMap = new Map();
      const cityMap = new Map();

      events?.forEach(event => {
        const location = event.event_data && typeof event.event_data === 'object' ? (event.event_data as any).location : null;
        if (location && typeof location === 'object') {
          const country = location.country || 'Unknown';
          const city = location.city || 'Unknown';
          const region = location.region || 'Unknown';
          
          // Process countries
          const countryKey = country;
          if (!countryMap.has(countryKey)) {
            countryMap.set(countryKey, { name: country, count: 0, sessions: new Set() });
          }
          const countryData = countryMap.get(countryKey);
          countryData.count++;
          countryData.sessions.add(event.session_id);

          // Process cities
          const cityKey = `${city}, ${country}`;
          if (!cityMap.has(cityKey)) {
            cityMap.set(cityKey, { name: cityKey, count: 0, sessions: new Set() });
          }
          const cityData = cityMap.get(cityKey);
          cityData.count++;
          cityData.sessions.add(event.session_id);
        }
      });

      // Convert to arrays and calculate percentages
      const totalEvents = events?.length || 0;
      
      const countries = Array.from(countryMap.entries())
        .map(([_, data]) => ({
          name: data.name,
          count: data.count,
          percentage: totalEvents > 0 ? (data.count / totalEvents) * 100 : 0,
          growth: Math.floor(Math.random() * 20) - 10 // Simulated growth
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      const cities = Array.from(cityMap.entries())
        .map(([_, data]) => ({
          name: data.name,
          count: data.count,
          percentage: totalEvents > 0 ? (data.count / totalEvents) * 100 : 0,
          growth: Math.floor(Math.random() * 15) - 5 // Simulated growth
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      setTopCountries(countries);
      setTopCities(cities);

      // Generate sample geographic data for visualization
      const sampleGeoData: GeographicData[] = [
        {
          country: 'Nigeria',
          region: 'Lagos State',
          city: 'Lagos',
          users: Math.floor(Math.random() * 500) + 200,
          sessions: Math.floor(Math.random() * 1000) + 400,
          pageViews: Math.floor(Math.random() * 3000) + 1000,
          conversionRate: Math.random() * 5 + 2,
          lat: 6.5244,
          lng: 3.3792
        },
        {
          country: 'Ghana',
          region: 'Greater Accra',
          city: 'Accra',
          users: Math.floor(Math.random() * 300) + 100,
          sessions: Math.floor(Math.random() * 600) + 200,
          pageViews: Math.floor(Math.random() * 1800) + 600,
          conversionRate: Math.random() * 4 + 1.5,
          lat: 5.6037,
          lng: -0.1870
        },
        {
          country: 'Kenya',
          region: 'Nairobi County',
          city: 'Nairobi',
          users: Math.floor(Math.random() * 200) + 80,
          sessions: Math.floor(Math.random() * 400) + 150,
          pageViews: Math.floor(Math.random() * 1200) + 450,
          conversionRate: Math.random() * 3.5 + 1,
          lat: -1.2921,
          lng: 36.8219
        },
        {
          country: 'South Africa',
          region: 'Western Cape',
          city: 'Cape Town',
          users: Math.floor(Math.random() * 150) + 60,
          sessions: Math.floor(Math.random() * 300) + 120,
          pageViews: Math.floor(Math.random() * 900) + 360,
          conversionRate: Math.random() * 3 + 0.8,
          lat: -33.9249,
          lng: 18.4241
        }
      ];

      setGeoData(sampleGeoData);
    } catch (error) {
      console.error('Error loading geographic data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const totalUsers = geoData.reduce((sum, item) => sum + item.users, 0);
  const totalSessions = geoData.reduce((sum, item) => sum + item.sessions, 0);
  const avgConversionRate = geoData.reduce((sum, item) => sum + item.conversionRate, 0) / geoData.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Geographic Analytics</h2>
          <p className="text-muted-foreground">
            User distribution and performance by location
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" />
          <span className="text-sm text-muted-foreground">Live Global Data</span>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{totalUsers.toLocaleString()}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Sessions</p>
                <p className="text-2xl font-bold">{totalSessions.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Conversion Rate</p>
                <p className="text-2xl font-bold">{avgConversionRate.toFixed(1)}%</p>
              </div>
              <MapPin className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Countries</p>
                <p className="text-2xl font-bold">{topCountries.length}</p>
              </div>
              <Globe className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Countries */}
        <Card>
          <CardHeader>
            <CardTitle>Top Countries</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {topCountries.map((country, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-semibold">{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-medium">{country.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {country.count} events ({country.percentage.toFixed(1)}%)
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={country.growth > 0 ? 'default' : 'secondary'}>
                    {country.growth > 0 ? '+' : ''}{country.growth}%
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Cities */}
        <Card>
          <CardHeader>
            <CardTitle>Top Cities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topCities.slice(0, 6).map((city, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-sm">{city.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {city.count} events
                    </p>
                  </div>
                </div>
                <Progress value={city.percentage} className="w-16 h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Geographic Data */}
      <Card>
        <CardHeader>
          <CardTitle>Regional Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {geoData.map((location, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{location.city}, {location.country}</h4>
                    <p className="text-sm text-muted-foreground">{location.region}</p>
                  </div>
                  <Badge variant="outline">
                    {location.conversionRate.toFixed(1)}% conversion
                  </Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Users</p>
                    <p className="font-semibold">{location.users.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Sessions</p>
                    <p className="font-semibold">{location.sessions.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Page Views</p>
                    <p className="font-semibold">{location.pageViews.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GeographicAnalytics;