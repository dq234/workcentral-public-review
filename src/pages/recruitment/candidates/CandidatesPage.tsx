
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, 
  Plus, 
  Filter, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase,
  FileText,
  Users
} from 'lucide-react';
import { useRecruitmentAuth } from '@/hooks/recruitment/useRecruitmentAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import ResumeParser from '@/components/recruitment/ai/ResumeParser';

interface Candidate {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  skills: string[];
  experience_years?: number;
  education?: string;
  notes?: string;
  status: string;
  created_at: string;
}

const CandidatesPage = () => {
  const { profile } = useRecruitmentAuth();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('list');

  useEffect(() => {
    fetchCandidates();
  }, [profile?.workspace_id]);

  const fetchCandidates = async () => {
    if (!profile?.workspace_id) return;

    try {
      const { data, error } = await supabase
        .from('candidates')
        .select('*')
        .eq('workspace_id', profile.workspace_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCandidates(data || []);
    } catch (error) {
      console.error('Error fetching candidates:', error);
      toast.error('Failed to fetch candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleParsedResume = async (parsedData: any) => {
    if (!profile?.workspace_id) return;

    try {
      const candidateData = {
        workspace_id: profile.workspace_id,
        user_id: profile.id,
        first_name: parsedData.personalInfo.name.split(' ')[0] || '',
        last_name: parsedData.personalInfo.name.split(' ').slice(1).join(' ') || '',
        email: parsedData.personalInfo.email,
        phone: parsedData.personalInfo.phone,
        skills: parsedData.skills,
        experience_years: parsedData.experience.length,
        education: parsedData.education.map((edu: any) => 
          `${edu.degree} from ${edu.institution} (${edu.year})`
        ).join('; '),
        notes: `Professional Summary: ${parsedData.summary}\n\nWork Experience:\n${
          parsedData.experience.map((exp: any) => 
            `${exp.title} at ${exp.company} (${exp.duration}): ${exp.description}`
          ).join('\n\n')
        }`,
        status: 'new'
      };

      const { data, error } = await supabase
        .from('candidates')
        .insert(candidateData)
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setCandidates(prev => [data, ...prev]);
        setActiveTab('list');
        toast.success('Candidate profile created from resume');
      }
    } catch (error) {
      console.error('Error creating candidate:', error);
      toast.error('Failed to create candidate profile');
    }
  };

  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = 
      candidate.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.skills?.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || candidate.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'screening': return 'bg-yellow-100 text-yellow-800';
      case 'interviewed': return 'bg-purple-100 text-purple-800';
      case 'hired': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Candidates</h1>
          <p className="text-gray-600">Manage your candidate pipeline</p>
        </div>
        <Button onClick={() => setActiveTab('parser')}>
          <FileText className="h-4 w-4 mr-2" />
          Parse Resume
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="list">
            <Users className="h-4 w-4 mr-2" />
            Candidate List
          </TabsTrigger>
          <TabsTrigger value="parser">
            <FileText className="h-4 w-4 mr-2" />
            Resume Parser
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search candidates..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="new">New</option>
                  <option value="screening">Screening</option>
                  <option value="interviewed">Interviewed</option>
                  <option value="hired">Hired</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Candidates List */}
          <div className="grid gap-4">
            {filteredCandidates.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Candidates Found</h3>
                  <p className="text-gray-600 mb-4">
                    {searchTerm || statusFilter !== 'all' 
                      ? 'No candidates match your current filters.' 
                      : 'Start building your candidate pipeline by parsing resumes or adding candidates manually.'
                    }
                  </p>
                  <Button onClick={() => setActiveTab('parser')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Parse Resume
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filteredCandidates.map((candidate) => (
                <Card key={candidate.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback>
                            {candidate.first_name[0]}{candidate.last_name[0]}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">
                              {candidate.first_name} {candidate.last_name}
                            </h3>
                            <Badge className={getStatusColor(candidate.status)}>
                              {candidate.status}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                            <span className="flex items-center gap-1">
                              <Mail className="h-4 w-4" />
                              {candidate.email}
                            </span>
                            {candidate.phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="h-4 w-4" />
                                {candidate.phone}
                              </span>
                            )}
                            {candidate.experience_years && (
                              <span className="flex items-center gap-1">
                                <Briefcase className="h-4 w-4" />
                                {candidate.experience_years} years experience
                              </span>
                            )}
                          </div>

                          {candidate.skills && candidate.skills.length > 0 && (
                            <div className="mb-3">
                              <div className="flex flex-wrap gap-1">
                                {candidate.skills.slice(0, 8).map((skill) => (
                                  <Badge key={skill} variant="outline" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                                {candidate.skills.length > 8 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{candidate.skills.length - 8} more
                                  </Badge>
                                )}
                              </div>
                            </div>
                          )}

                          {candidate.education && (
                            <p className="text-sm text-gray-600 mb-2">
                              <strong>Education:</strong> {candidate.education}
                            </p>
                          )}

                          <p className="text-xs text-gray-500">
                            Added {new Date(candidate.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          View Profile
                        </Button>
                        <Button size="sm">
                          Contact
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="parser">
          <ResumeParser onParsed={handleParsedResume} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CandidatesPage;
