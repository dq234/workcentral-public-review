import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Mail } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

interface FeedbackTableProps {
  data: any[];
  loading: boolean;
}

export const FeedbackTable = ({ data, loading }: FeedbackTableProps) => {
  const [selectedFeedback, setSelectedFeedback] = useState<any>(null);

  const getServiceLabel = (type: string) => {
    const labels: Record<string, string> = {
      virtual_office: 'Virtual Office',
      business_setup: 'Business Setup',
      physical_office: 'Physical Office',
      digital_tools: 'Digital Tools',
      recruitment: 'Recruitment',
      training: 'Training',
    };
    return labels[type] || type;
  };

  const getPersonTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      business_owner: 'Business Owner',
      freelancer: 'Freelancer',
      startup_founder: 'Startup Founder',
      corporate_employee: 'Corporate Employee',
      other: 'Other',
    };
    return labels[type] || type;
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'bg-green-500/10 text-green-700 dark:text-green-400';
    if (rating === 3) return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400';
    return 'bg-red-500/10 text-red-700 dark:text-red-400';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No feedback found matching your filters.
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Feedback Submissions ({data.length})</h2>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Person Type</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>NPS</TableHead>
                <TableHead>Impact</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((feedback) => (
                <TableRow key={feedback.id}>
                  <TableCell className="whitespace-nowrap">
                    {format(new Date(feedback.created_at), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{getServiceLabel(feedback.service_type)}</Badge>
                  </TableCell>
                  <TableCell>{getPersonTypeLabel(feedback.person_type)}</TableCell>
                  <TableCell>
                    <Badge className={getRatingColor(feedback.overall_experience)}>
                      {feedback.overall_experience}/5 ⭐
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{feedback.likelihood_recommend}/10</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{feedback.business_impact_score}/10</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {feedback.submission_method || 'form'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {feedback.contact_email ? (
                      <a
                        href={`mailto:${feedback.contact_email}`}
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        <Mail className="h-3 w-3" />
                        Email
                      </a>
                    ) : (
                      <span className="text-muted-foreground text-sm">N/A</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedFeedback(feedback)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={!!selectedFeedback} onOpenChange={() => setSelectedFeedback(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Feedback Details</DialogTitle>
          </DialogHeader>
          {selectedFeedback && (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-4 pr-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Service Type</p>
                  <p className="mt-1">{getServiceLabel(selectedFeedback.service_type)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Person Type</p>
                  <p className="mt-1">{getPersonTypeLabel(selectedFeedback.person_type)}</p>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Overall Rating</p>
                    <p className="mt-1 text-2xl font-bold">{selectedFeedback.overall_experience}/5</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">NPS Score</p>
                    <p className="mt-1 text-2xl font-bold">{selectedFeedback.likelihood_recommend}/10</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Impact Score</p>
                    <p className="mt-1 text-2xl font-bold">{selectedFeedback.business_impact_score}/10</p>
                  </div>
                </div>
                {selectedFeedback.positive_feedback && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Success Story</p>
                    <p className="mt-1 whitespace-pre-wrap">{selectedFeedback.positive_feedback}</p>
                  </div>
                )}
                {selectedFeedback.improvement_suggestions && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Improvement Suggestions</p>
                    <p className="mt-1 whitespace-pre-wrap">{selectedFeedback.improvement_suggestions}</p>
                  </div>
                )}
                {selectedFeedback.contact_email && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Contact Email</p>
                    <a
                      href={`mailto:${selectedFeedback.contact_email}`}
                      className="mt-1 text-primary hover:underline"
                    >
                      {selectedFeedback.contact_email}
                    </a>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Submitted</p>
                  <p className="mt-1">{format(new Date(selectedFeedback.created_at), 'PPpp')}</p>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
