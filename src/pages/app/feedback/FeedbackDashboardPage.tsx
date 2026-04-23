import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, FileSpreadsheet, Settings, BarChart3 } from 'lucide-react';
import { FeedbackFilters } from '@/components/feedback/dashboard/FeedbackFilters';
import { FeedbackTable } from '@/components/feedback/dashboard/FeedbackTable';
import { FeedbackCharts } from '@/components/feedback/dashboard/FeedbackCharts';
import { EmailReportsSettings } from '@/components/feedback/dashboard/EmailReportsSettings';
import { useInternalCRUD } from '@/hooks/useInternalCRUD';
import { exportToCSV, exportToExcel, prepareFeedbackDataForExport } from '@/lib/exportUtils';
import { toast } from 'sonner';
import { format } from 'date-fns';

export interface FeedbackFilters {
  serviceType: string;
  personType: string;
  rating: string;
  dateRange: { from: Date | undefined; to: Date | undefined };
}

interface ServiceFeedback {
  id: string;
  service_type: string;
  person_type: string;
  overall_rating: number;
  likelihood_recommend: number;
  positive_feedback: string;
  improvement_suggestions: string;
  contact_email: string;
  submission_method: string;
  created_at: string;
}

const FeedbackDashboardPage = () => {
  const [filters, setFilters] = useState<FeedbackFilters>({
    serviceType: 'all',
    personType: 'all',
    rating: 'all',
    dateRange: { from: undefined, to: undefined },
  });

  const { data: allFeedback, loading } = useInternalCRUD<ServiceFeedback, any>(
    'service_feedback',
    'service_feedback',
    { skipWorkspaceFilter: true }
  );

  // Apply filters
  const filteredFeedback = allFeedback.filter((feedback) => {
    if (filters.serviceType !== 'all' && feedback.service_type !== filters.serviceType) {
      return false;
    }
    if (filters.personType !== 'all' && feedback.person_type !== filters.personType) {
      return false;
    }
    if (filters.rating !== 'all') {
      const rating = parseInt(filters.rating);
      if (feedback.overall_rating !== rating) {
        return false;
      }
    }
    if (filters.dateRange.from || filters.dateRange.to) {
      const feedbackDate = new Date(feedback.created_at);
      if (filters.dateRange.from && feedbackDate < filters.dateRange.from) {
        return false;
      }
      if (filters.dateRange.to && feedbackDate > filters.dateRange.to) {
        return false;
      }
    }
    return true;
  });

  const handleExportCSV = () => {
    if (!filteredFeedback.length) {
      toast.error('No data to export');
      return;
    }
    const exportData = prepareFeedbackDataForExport(filteredFeedback);
    const filename = `feedback-export-${format(new Date(), 'yyyy-MM-dd-HHmmss')}`;
    exportToCSV(exportData, filename);
    toast.success('Feedback data exported to CSV');
  };

  const handleExportExcel = () => {
    if (!filteredFeedback.length) {
      toast.error('No data to export');
      return;
    }
    const exportData = prepareFeedbackDataForExport(filteredFeedback);
    const filename = `feedback-export-${format(new Date(), 'yyyy-MM-dd-HHmmss')}`;
    exportToExcel(exportData, filename, 'Feedback Data');
    toast.success('Feedback data exported to Excel');
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Feedback Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            View and analyze customer feedback across all services
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleExportCSV}
            disabled={loading || !filteredFeedback.length}
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={handleExportExcel}
            disabled={loading || !filteredFeedback.length}
          >
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      <Tabs defaultValue="analytics" className="space-y-6">
        <TabsList>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="email-reports" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Email Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="space-y-6">
          <FeedbackFilters filters={filters} onFiltersChange={setFilters} />
          <FeedbackCharts data={filteredFeedback} loading={loading} />
          <Card className="p-6">
            <FeedbackTable data={filteredFeedback} loading={loading} />
          </Card>
        </TabsContent>

        <TabsContent value="email-reports">
          <EmailReportsSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FeedbackDashboardPage;
