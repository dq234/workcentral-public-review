import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Star, TrendingUp, Calendar } from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

export const PerformanceManagement: React.FC = () => {
  const {
    employees,
    performanceReviews,
    isLoading
  } = useComprehensiveHR();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newReview, setNewReview] = useState({
    employee_id: '',
    reviewer_id: '',
    review_period_start: '',
    review_period_end: '',
    review_type: 'annual',
    overall_rating: '',
    strengths: '',
    areas_for_improvement: '',
    development_plan: ''
  });

  const overdueReviews = performanceReviews.filter(review => {
    const endDate = new Date(review.period_end);
    return endDate < new Date() && review.status !== 'completed';
  });

  const handleCreateReview = async () => {
    try {
      // Note: createPerformanceReview function needs to be implemented in useComprehensiveHR
      console.log('Creating performance review:', {
        ...newReview,
        overall_rating: newReview.overall_rating ? parseInt(newReview.overall_rating) : undefined,
        goals_achievement: [],
        competency_ratings: {},
        review_status: 'draft'
      });
      
      setNewReview({
        employee_id: '',
        reviewer_id: '',
        review_period_start: '',
        review_period_end: '',
        review_type: 'annual',
        overall_rating: '',
        strengths: '',
        areas_for_improvement: '',
        development_plan: ''
      });
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Error creating performance review:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'draft': return 'secondary';
      case 'in_review': return 'outline';
      default: return 'secondary';
    }
  };

  const getRatingStars = (rating?: number) => {
    if (!rating) return 'N/A';
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-4 w-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
      />
    ));
  };

  if (isLoading) {
    return <div>Loading performance management...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performanceReviews.length}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Reviews</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {performanceReviews.filter(r => r.status === 'completed').length}
            </div>
            <p className="text-xs text-muted-foreground">This year</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Reviews</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueReviews.length}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {performanceReviews.length > 0 
                ? (performanceReviews
                    .filter(r => r.overall_score)
                    .reduce((sum, r) => sum + (r.overall_score || 0), 0) / 
                   performanceReviews.filter(r => r.overall_score).length).toFixed(1)
                : 'N/A'
              }
            </div>
            <p className="text-xs text-muted-foreground">Out of 5</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Performance Reviews</CardTitle>
              <CardDescription>Manage employee performance reviews and evaluations</CardDescription>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Review
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create Performance Review</DialogTitle>
                  <DialogDescription>
                    Start a new performance review for an employee
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="employee">Employee</Label>
                      <Select value={newReview.employee_id} onValueChange={(value) => setNewReview(prev => ({ ...prev, employee_id: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select employee" />
                        </SelectTrigger>
                        <SelectContent>
                          {employees.map((emp) => (
                            <SelectItem key={emp.id} value={emp.id}>
                              {emp.first_name} {emp.last_name} ({emp.id})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="reviewer">Reviewer</Label>
                      <Select value={newReview.reviewer_id} onValueChange={(value) => setNewReview(prev => ({ ...prev, reviewer_id: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select reviewer" />
                        </SelectTrigger>
                        <SelectContent>
                          {employees.map((emp) => (
                            <SelectItem key={emp.id} value={emp.id}>
                              {emp.first_name} {emp.last_name} ({emp.position})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="review_type">Review Type</Label>
                      <Select value={newReview.review_type} onValueChange={(value) => setNewReview(prev => ({ ...prev, review_type: value }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="annual">Annual Review</SelectItem>
                          <SelectItem value="quarterly">Quarterly Review</SelectItem>
                          <SelectItem value="probationary">Probationary Review</SelectItem>
                          <SelectItem value="mid_year">Mid-Year Review</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="overall_rating">Overall Rating (1-5)</Label>
                      <Select value={newReview.overall_rating} onValueChange={(value) => setNewReview(prev => ({ ...prev, overall_rating: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select rating" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 - Needs Improvement</SelectItem>
                          <SelectItem value="2">2 - Below Expectations</SelectItem>
                          <SelectItem value="3">3 - Meets Expectations</SelectItem>
                          <SelectItem value="4">4 - Exceeds Expectations</SelectItem>
                          <SelectItem value="5">5 - Outstanding</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="period_start">Review Period Start</Label>
                      <Input
                        id="period_start"
                        type="date"
                        value={newReview.review_period_start}
                        onChange={(e) => setNewReview(prev => ({ ...prev, review_period_start: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="period_end">Review Period End</Label>
                      <Input
                        id="period_end"
                        type="date"
                        value={newReview.review_period_end}
                        onChange={(e) => setNewReview(prev => ({ ...prev, review_period_end: e.target.value }))}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="strengths">Strengths</Label>
                    <Textarea
                      id="strengths"
                      value={newReview.strengths}
                      onChange={(e) => setNewReview(prev => ({ ...prev, strengths: e.target.value }))}
                      placeholder="What are the employee's key strengths?"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="areas_for_improvement">Areas for Improvement</Label>
                    <Textarea
                      id="areas_for_improvement"
                      value={newReview.areas_for_improvement}
                      onChange={(e) => setNewReview(prev => ({ ...prev, areas_for_improvement: e.target.value }))}
                      placeholder="What areas need improvement?"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="development_plan">Development Plan</Label>
                    <Textarea
                      id="development_plan"
                      value={newReview.development_plan}
                      onChange={(e) => setNewReview(prev => ({ ...prev, development_plan: e.target.value }))}
                      placeholder="What is the development plan for this employee?"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateReview} disabled={false}>
                    Create Review
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Reviewer</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {performanceReviews.map((review) => {
                const employee = employees.find(emp => emp.id === review.employee_id);
                const reviewer = employees.find(emp => emp.id === review.reviewer_id);
                return (
                  <TableRow key={review.id}>
                    <TableCell>
                      {employee ? `${employee.first_name} ${employee.last_name}` : 'Unknown'}
                    </TableCell>
                    <TableCell>
                      {reviewer ? `${reviewer.first_name} ${reviewer.last_name}` : 'Unknown'}
                    </TableCell>
                    <TableCell className="capitalize">{review.review_period.replace('_', ' ')}</TableCell>
                    <TableCell>
                      {new Date(review.period_start).toLocaleDateString()} - {' '}
                      {new Date(review.period_end).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {getRatingStars(review.overall_score)}
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {review.overall_score || 'N/A'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusColor(review.status)}>
                        {review.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(review.created_at).toLocaleDateString()}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {performanceReviews.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No performance reviews found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};