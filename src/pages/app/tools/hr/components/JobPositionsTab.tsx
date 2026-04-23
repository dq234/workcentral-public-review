
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableHeader, 
  TableBody, 
  TableRow, 
  TableHead, 
  TableCell 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash, 
  Building,
  DollarSign,
  Briefcase,
  Check,
  AlertCircle
} from 'lucide-react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

interface JobPosition {
  id: string;
  title: string;
  department: string;
  status: 'open' | 'closed' | 'onHold';
  location: string;
  salaryRange: string;
  description: string;
  applicants: number;
  postedDate: string;
}

// Sample job positions data - in a real app, this would come from an API
const jobPositionsData: JobPosition[] = [
  {
    id: '1',
    title: 'Senior Software Engineer',
    department: 'Engineering',
    status: 'open',
    location: 'Remote',
    salaryRange: '$120,000 - $150,000',
    description: 'We are looking for an experienced software engineer to join our team and help us build scalable applications.',
    applicants: 12,
    postedDate: '2023-11-01',
  },
  {
    id: '2',
    title: 'Marketing Specialist',
    department: 'Marketing',
    status: 'open',
    location: 'New York, NY',
    salaryRange: '$70,000 - $90,000',
    description: 'Looking for a Marketing Specialist with experience in digital marketing and campaign management.',
    applicants: 8,
    postedDate: '2023-11-05',
  },
  {
    id: '3',
    title: 'Financial Analyst',
    department: 'Finance',
    status: 'closed',
    location: 'Chicago, IL',
    salaryRange: '$85,000 - $110,000',
    description: 'Seeking a Financial Analyst to join our finance team and help with financial planning and analysis.',
    applicants: 15,
    postedDate: '2023-10-15',
  },
  {
    id: '4',
    title: 'HR Coordinator',
    department: 'Human Resources',
    status: 'onHold',
    location: 'San Francisco, CA',
    salaryRange: '$60,000 - $75,000',
    description: 'Seeking an HR Coordinator to assist with recruitment, onboarding, and employee relations.',
    applicants: 6,
    postedDate: '2023-10-28',
  },
  {
    id: '5',
    title: 'Product Manager',
    department: 'Product',
    status: 'open',
    location: 'Remote',
    salaryRange: '$100,000 - $130,000',
    description: 'Looking for an experienced Product Manager to lead our product development efforts.',
    applicants: 9,
    postedDate: '2023-11-10',
  },
];

const JobPositionsTab: React.FC = () => {
  const [jobPositions, setJobPositions] = useState<JobPosition[]>(jobPositionsData);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isNewPositionDialogOpen, setIsNewPositionDialogOpen] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<JobPosition | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Filter job positions based on search query, department, and status filters
  const filteredPositions = jobPositions.filter(position => {
    const matchesSearch = searchQuery === '' || 
      position.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      position.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDepartment = filterDepartment === 'all' || position.department === filterDepartment;
    const matchesStatus = filterStatus === 'all' || position.status === filterStatus;
    return matchesSearch && matchesDepartment && matchesStatus;
  });
  
  // Get unique departments for filter dropdown
  const departments = [...new Set(jobPositions.map(position => position.department))];
  
  const handleAddPosition = (event: React.FormEvent) => {
    event.preventDefault();
    // In a real app, this would submit the form data to an API
    setIsNewPositionDialogOpen(false);
    toast.success('New job position created');
  };
  
  const handleEditPosition = (position: JobPosition) => {
    setSelectedPosition(position);
    setIsNewPositionDialogOpen(true);
  };
  
  const handleDeletePosition = (position: JobPosition) => {
    setSelectedPosition(position);
    setIsDeleteDialogOpen(true);
  };
  
  const confirmDeletePosition = () => {
    if (selectedPosition) {
      setJobPositions(prevPositions => 
        prevPositions.filter(p => p.id !== selectedPosition.id)
      );
      setIsDeleteDialogOpen(false);
      toast.success('Job position deleted');
    }
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-red-100 text-red-800';
      case 'onHold':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'open':
        return 'Open';
      case 'closed':
        return 'Closed';
      case 'onHold':
        return 'On Hold';
      default:
        return status;
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search positions..." 
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Select value={filterDepartment} onValueChange={setFilterDepartment}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map(dept => (
                <SelectItem key={dept} value={dept}>{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="onHold">On Hold</SelectItem>
            </SelectContent>
          </Select>
          
          <Dialog open={isNewPositionDialogOpen} onOpenChange={setIsNewPositionDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Position
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>{selectedPosition ? 'Edit Position' : 'Create New Position'}</DialogTitle>
                <DialogDescription>
                  {selectedPosition 
                    ? 'Edit the details of this job position.' 
                    : 'Add a new job position to your organization.'}
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleAddPosition} className="space-y-4 pt-4">
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="title" className="text-sm font-medium">Job Title</label>
                    <Input 
                      id="title" 
                      placeholder="e.g. Senior Software Engineer" 
                      defaultValue={selectedPosition?.title}
                      required 
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="department" className="text-sm font-medium">Department</label>
                      <Select defaultValue={selectedPosition?.department || "Engineering"}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Engineering">Engineering</SelectItem>
                          <SelectItem value="Marketing">Marketing</SelectItem>
                          <SelectItem value="Finance">Finance</SelectItem>
                          <SelectItem value="Human Resources">Human Resources</SelectItem>
                          <SelectItem value="Product">Product</SelectItem>
                          <SelectItem value="Sales">Sales</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="status" className="text-sm font-medium">Status</label>
                      <Select defaultValue={selectedPosition?.status || "open"}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Open</SelectItem>
                          <SelectItem value="closed">Closed</SelectItem>
                          <SelectItem value="onHold">On Hold</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="location" className="text-sm font-medium">Location</label>
                      <Input 
                        id="location" 
                        placeholder="e.g. Remote, New York, NY" 
                        defaultValue={selectedPosition?.location}
                        required 
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="salaryRange" className="text-sm font-medium">Salary Range</label>
                      <Input 
                        id="salaryRange" 
                        placeholder="e.g. $80,000 - $100,000" 
                        defaultValue={selectedPosition?.salaryRange}
                        required 
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="description" className="text-sm font-medium">Job Description</label>
                    <Textarea 
                      id="description" 
                      placeholder="Enter job description and requirements" 
                      defaultValue={selectedPosition?.description}
                      rows={5}
                      required 
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsNewPositionDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {selectedPosition ? 'Save Changes' : 'Create Position'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Position</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Salary Range</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Applicants</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPositions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                  <div className="flex flex-col items-center justify-center">
                    <Briefcase className="h-8 w-8 text-muted-foreground mb-3" />
                    <p>No job positions found</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredPositions.map((position) => (
                <TableRow key={position.id}>
                  <TableCell>
                    <div className="font-medium">{position.title}</div>
                    <div className="text-xs text-muted-foreground">Posted: {new Date(position.postedDate).toLocaleDateString()}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-muted-foreground" />
                      <span>{position.department}</span>
                    </div>
                  </TableCell>
                  <TableCell>{position.location}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{position.salaryRange}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(position.status)}>
                      {getStatusLabel(position.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>{position.applicants}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        size="icon" 
                        variant="ghost"
                        onClick={() => handleEditPosition(position)}
                      >
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost"
                        className="text-red-600 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDeletePosition(position)}
                      >
                        <Trash className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Recruitment Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">Open Positions</div>
                <Badge className="bg-green-100 text-green-800">
                  {jobPositions.filter(p => p.status === 'open').length}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">On Hold</div>
                <Badge className="bg-yellow-100 text-yellow-800">
                  {jobPositions.filter(p => p.status === 'onHold').length}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">Closed</div>
                <Badge className="bg-red-100 text-red-800">
                  {jobPositions.filter(p => p.status === 'closed').length}
                </Badge>
              </div>
            </div>
            
            <div className="pt-4 border-t">
              <h3 className="text-sm font-medium mb-3">Top Departments Hiring</h3>
              <div className="space-y-2">
                {departments
                  .map(dept => ({
                    name: dept,
                    count: jobPositions.filter(p => p.department === dept && p.status === 'open').length
                  }))
                  .sort((a, b) => b.count - a.count)
                  .slice(0, 4)
                  .map(dept => (
                    <div key={dept.name} className="flex items-center justify-between">
                      <div className="text-sm">{dept.name}</div>
                      <div className="text-sm font-medium">{dept.count} positions</div>
                    </div>
                  ))}
              </div>
            </div>
            
            <div className="pt-4 border-t">
              <h3 className="text-sm font-medium mb-3">Total Applicants</h3>
              <div className="text-2xl font-bold">
                {jobPositions.reduce((sum, pos) => sum + pos.applicants, 0)}
              </div>
              <div className="text-sm text-muted-foreground">
                Across all positions
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Recently Posted Positions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {jobPositions
                .filter(p => p.status === 'open')
                .sort((a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime())
                .slice(0, 5)
                .map(position => (
                  <div key={position.id} className="flex items-start gap-4 p-3 border rounded-md">
                    <div className="p-2 rounded-full bg-primary/10">
                      <Briefcase className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{position.title}</div>
                      <div className="text-sm text-muted-foreground">
                        {position.department} • {position.location} • {position.salaryRange}
                      </div>
                      <div className="text-sm mt-1 line-clamp-2">{position.description}</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={getStatusColor(position.status)}>
                        {getStatusLabel(position.status)}
                      </Badge>
                      <div className="text-xs text-muted-foreground">
                        {position.applicants} applicants
                      </div>
                    </div>
                  </div>
                ))}
              
              {jobPositions.filter(p => p.status === 'open').length === 0 && (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <AlertCircle className="h-12 w-12 text-muted-foreground mb-3" />
                  <h3 className="font-medium mb-1">No open positions</h3>
                  <p className="text-sm text-muted-foreground">
                    Create a new job position to start recruiting
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Job Position</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this job position? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="p-4 border rounded-md bg-red-50 my-4">
            <div className="font-medium">{selectedPosition?.title}</div>
            <div className="text-sm text-muted-foreground">{selectedPosition?.department} • {selectedPosition?.location}</div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={confirmDeletePosition}
              className="gap-2"
            >
              <Trash className="h-4 w-4" />
              Delete Position
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default JobPositionsTab;
