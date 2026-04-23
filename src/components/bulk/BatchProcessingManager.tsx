import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Zap, Play, Pause, Square, RotateCcw, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useBatchProcessing } from '@/hooks/bulk/useBatchProcessing';

interface BatchJob {
  id: string;
  name: string;
  type: 'email_batch' | 'document_process' | 'data_import' | 'status_update' | 'report_generation';
  status: 'pending' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  total: number;
  processed: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  error?: string;
  priority: 'low' | 'medium' | 'high';
}

const BatchProcessingManager: React.FC = () => {
  const { toast } = useToast();
  const { 
    jobs,
    createBatchJob,
    pauseJob,
    resumeJob,
    cancelJob,
    retryJob,
    isLoading 
  } = useBatchProcessing();

  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'running': return <Play className="h-4 w-4 text-blue-500" />;
      case 'paused': return <Pause className="h-4 w-4 text-orange-500" />;
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled': return <Square className="h-4 w-4 text-gray-500" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'running': return 'bg-blue-500';
      case 'paused': return 'bg-orange-500';
      case 'completed': return 'bg-green-500';
      case 'failed': return 'bg-red-500';
      case 'cancelled': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredJobs = jobs.filter(job => {
    const statusMatch = filterStatus === 'all' || job.status === filterStatus;
    const typeMatch = filterType === 'all' || job.type === filterType;
    return statusMatch && typeMatch;
  });

  const handleJobAction = async (job: BatchJob, action: 'pause' | 'resume' | 'cancel' | 'retry') => {
    try {
      switch (action) {
        case 'pause':
          await pauseJob(job.id);
          toast({ title: "Job Paused", description: `${job.name} has been paused` });
          break;
        case 'resume':
          await resumeJob(job.id);
          toast({ title: "Job Resumed", description: `${job.name} has been resumed` });
          break;
        case 'cancel':
          await cancelJob(job.id);
          toast({ title: "Job Cancelled", description: `${job.name} has been cancelled` });
          break;
        case 'retry':
          await retryJob(job.id);
          toast({ title: "Job Retried", description: `${job.name} has been queued for retry` });
          break;
      }
    } catch (error) {
      toast({
        title: "Action Failed",
        description: `Failed to ${action} job`,
        variant: "destructive"
      });
    }
  };

  const handleCreateJob = async (type: BatchJob['type']) => {
    try {
      await createBatchJob({
        name: `New ${type.replace('_', ' ')} Job`,
        type,
        priority: 'medium',
        data: { items: [], settings: {} }
      });
      
      toast({
        title: "Job Created",
        description: "New batch job has been created and queued"
      });
    } catch (error) {
      toast({
        title: "Creation Failed",
        description: "Failed to create batch job",
        variant: "destructive"
      });
    }
  };

  const formatDuration = (startTime?: string, endTime?: string) => {
    if (!startTime) return '-';
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    const duration = Math.floor((end.getTime() - start.getTime()) / 1000);
    
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;
    
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  return (
    <div className="space-y-6">
      {/* Job Creation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Create New Batch Job
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button 
              onClick={() => handleCreateJob('email_batch')} 
              variant="outline" 
              size="sm"
              disabled={isLoading}
            >
              Email Batch
            </Button>
            <Button 
              onClick={() => handleCreateJob('document_process')} 
              variant="outline" 
              size="sm"
              disabled={isLoading}
            >
              Document Processing
            </Button>
            <Button 
              onClick={() => handleCreateJob('data_import')} 
              variant="outline" 
              size="sm"
              disabled={isLoading}
            >
              Data Import
            </Button>
            <Button 
              onClick={() => handleCreateJob('status_update')} 
              variant="outline" 
              size="sm"
              disabled={isLoading}
            >
              Status Update
            </Button>
            <Button 
              onClick={() => handleCreateJob('report_generation')} 
              variant="outline" 
              size="sm"
              disabled={isLoading}
            >
              Report Generation
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Filter by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Filter by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="email_batch">Email Batch</SelectItem>
                <SelectItem value="document_process">Document Processing</SelectItem>
                <SelectItem value="data_import">Data Import</SelectItem>
                <SelectItem value="status_update">Status Update</SelectItem>
                <SelectItem value="report_generation">Report Generation</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      {/* Jobs List */}
      <Card>
        <CardHeader>
          <CardTitle>Batch Jobs ({filteredJobs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredJobs.map((job) => (
              <div key={job.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(job.status)}
                    <div>
                      <h4 className="font-medium">{job.name}</h4>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant="outline" className="capitalize">
                          {job.type.replace('_', ' ')}
                        </Badge>
                        <Badge className={getPriorityColor(job.priority)}>
                          {job.priority} priority
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {job.status === 'running' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleJobAction(job, 'pause')}
                        disabled={isLoading}
                      >
                        <Pause className="h-3 w-3" />
                      </Button>
                    )}
                    {job.status === 'paused' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleJobAction(job, 'resume')}
                        disabled={isLoading}
                      >
                        <Play className="h-3 w-3" />
                      </Button>
                    )}
                    {(job.status === 'running' || job.status === 'paused' || job.status === 'pending') && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleJobAction(job, 'cancel')}
                        disabled={isLoading}
                      >
                        <Square className="h-3 w-3" />
                      </Button>
                    )}
                    {job.status === 'failed' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleJobAction(job, 'retry')}
                        disabled={isLoading}
                      >
                        <RotateCcw className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>

                {job.status === 'running' && (
                  <div className="space-y-2">
                    <Progress value={job.progress} className="w-full" />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{job.processed} / {job.total} processed</span>
                      <span>{job.progress}% complete</span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Created:</span>
                    <div>{new Date(job.createdAt).toLocaleDateString()}</div>
                  </div>
                  {job.startedAt && (
                    <div>
                      <span className="text-muted-foreground">Started:</span>
                      <div>{new Date(job.startedAt).toLocaleDateString()}</div>
                    </div>
                  )}
                  {job.completedAt && (
                    <div>
                      <span className="text-muted-foreground">Completed:</span>
                      <div>{new Date(job.completedAt).toLocaleDateString()}</div>
                    </div>
                  )}
                  <div>
                    <span className="text-muted-foreground">Duration:</span>
                    <div>{formatDuration(job.startedAt, job.completedAt)}</div>
                  </div>
                </div>

                {job.error && (
                  <div className="bg-red-50 border border-red-200 rounded p-2">
                    <div className="text-sm text-red-800">
                      <strong>Error:</strong> {job.error}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {filteredJobs.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No batch jobs found matching the current filters.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BatchProcessingManager;