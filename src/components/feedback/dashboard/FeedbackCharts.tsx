import { Card } from '@/components/ui/card';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useMemo } from 'react';
import { format, startOfWeek, parseISO } from 'date-fns';

interface FeedbackChartsProps {
  data: any[];
  loading: boolean;
}

const COLORS = ['#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#3B82F6', '#EF4444'];

export const FeedbackCharts = ({ data, loading }: FeedbackChartsProps) => {
  // Process data for charts
  const chartData = useMemo(() => {
    if (!data.length) return { timeline: [], byService: [], byRating: [], npsDistribution: [] };

    // Timeline data (weekly)
    const timelineMap = new Map<string, { date: string; count: number; avgRating: number; totalRating: number }>();
    
    data.forEach((feedback) => {
      const weekStart = startOfWeek(parseISO(feedback.created_at));
      const weekKey = format(weekStart, 'MMM dd');
      
      if (!timelineMap.has(weekKey)) {
        timelineMap.set(weekKey, { date: weekKey, count: 0, avgRating: 0, totalRating: 0 });
      }
      
      const entry = timelineMap.get(weekKey)!;
      entry.count += 1;
      entry.totalRating += feedback.overall_experience;
      entry.avgRating = parseFloat((entry.totalRating / entry.count).toFixed(1));
    });

    const timeline = Array.from(timelineMap.values()).sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // By service type
    const serviceMap = new Map<string, number>();
    data.forEach((feedback) => {
      const service = feedback.service_type;
      serviceMap.set(service, (serviceMap.get(service) || 0) + 1);
    });

    const byService = Array.from(serviceMap.entries()).map(([name, count]) => ({
      name: name.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      count,
    }));

    // By rating
    const ratingMap = new Map<number, number>();
    data.forEach((feedback) => {
      const rating = feedback.overall_experience;
      ratingMap.set(rating, (ratingMap.get(rating) || 0) + 1);
    });

    const byRating = [1, 2, 3, 4, 5].map((rating) => ({
      rating: `${rating} ⭐`,
      count: ratingMap.get(rating) || 0,
    }));

    // NPS Distribution
    const npsMap = new Map<string, number>();
    data.forEach((feedback) => {
      const nps = feedback.likelihood_recommend;
      let category = 'Detractor';
      if (nps >= 9) category = 'Promoter';
      else if (nps >= 7) category = 'Passive';
      
      npsMap.set(category, (npsMap.get(category) || 0) + 1);
    });

    const npsDistribution = Array.from(npsMap.entries()).map(([name, value]) => ({
      name,
      value,
    }));

    return { timeline, byService, byRating, npsDistribution };
  }, [data]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6 h-80 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Timeline Chart */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Feedback Trends Over Time</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData.timeline}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" />
            <YAxis yAxisId="left" className="text-xs" />
            <YAxis yAxisId="right" orientation="right" className="text-xs" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
            />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="count"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              name="Submissions"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="avgRating"
              stroke="hsl(var(--chart-2))"
              strokeWidth={2}
              name="Avg Rating"
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* By Service Type */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Feedback by Service Type</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData.byService}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" className="text-xs" angle={-45} textAnchor="end" height={80} />
            <YAxis className="text-xs" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
            />
            <Bar dataKey="count" fill="hsl(var(--primary))" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Rating Distribution */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Rating Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData.byRating}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="rating" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
            />
            <Bar dataKey="count" fill="hsl(var(--chart-2))" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* NPS Distribution */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">NPS Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData.npsDistribution}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.npsDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
};
