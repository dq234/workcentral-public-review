import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, 
  Calendar, 
  Briefcase, 
  MessageCircle, 
  TrendingUp, 
  Star, 
  Clock,
  MapPin,
  Filter,
  Search,
  Plus
} from 'lucide-react';
import { CommunityService, CommunityMember, BusinessEvent, CollaborationProject, BusinessOpportunity } from '@/lib/community';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/currency';

interface CommunityDashboardProps {
  className?: string;
}

export function CommunityDashboard({ className = '' }: CommunityDashboardProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [events, setEvents] = useState<BusinessEvent[]>([]);
  const [projects, setProjects] = useState<CollaborationProject[]>([]);
  const [opportunities, setOpportunities] = useState<BusinessOpportunity[]>([]);
  const [communityStats, setCommunityStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCommunityData();
  }, []);

  const loadCommunityData = async () => {
    setIsLoading(true);
    try {
      const [statsResult, membersResult, eventsResult, projectsResult, opportunitiesResult] = await Promise.all([
        CommunityService.getCommunityStats(),
        CommunityService.getMembers({ limit: 12 }),
        CommunityService.getEvents({ limit: 8 }),
        CommunityService.getProjects({ limit: 8 }),
        CommunityService.getOpportunities({ limit: 8 })
      ]);

      setCommunityStats(statsResult);
      setMembers(membersResult.members);
      setEvents(eventsResult.events);
      setProjects(projectsResult.projects);
      setOpportunities(opportunitiesResult.opportunities);
    } catch (error) {
      console.error('Failed to load community data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getMembershipLevelColor = (level: string) => {
    switch (level) {
      case 'partner': return 'bg-purple-500';
      case 'enterprise': return 'bg-gold-500';
      case 'premium': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'networking': return 'bg-green-500';
      case 'workshop': return 'bg-blue-500';
      case 'conference': return 'bg-purple-500';
      case 'webinar': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading community...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-7xl space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Community Hub</h1>
          <p className="text-muted-foreground mt-1">
            Connect, collaborate, and grow with the WorkCentral business ecosystem
          </p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Create Event
        </Button>
      </div>

      {/* Community Stats */}
      {communityStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{communityStats.totalMembers.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Total Members</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Calendar className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{communityStats.totalEvents.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Events This Month</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Briefcase className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{communityStats.totalProjects.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Active Projects</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{communityStats.totalOpportunities.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Business Opportunities</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Featured Events */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                Featured Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {events.filter(event => event.featured).slice(0, 3).map((event) => (
                  <div key={event.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={`text-white ${getEventTypeColor(event.type)}`}>
                        {event.type}
                      </Badge>
                      <Badge variant="outline">{event.format}</Badge>
                    </div>
                    
                    <h4 className="font-semibold mb-2">{event.title}</h4>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {event.description}
                    </p>
                    
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {event.schedule.startDate.toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {event.location?.city || 'Online'}
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {event.capacity.registered}/{event.capacity.total} registered
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Active Projects */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                Active Collaboration Projects
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projects.filter(project => project.status === 'open').slice(0, 4).map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{project.title}</h4>
                        <Badge variant="secondary">{project.type.replace('_', ' ')}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
                        {project.description}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{project.participants.current}/{project.participants.needed} participants</span>
                        <span>{project.requirements.commitment}</span>
                        <span>{project.timeline.deadline?.toLocaleDateString()}</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value="members" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search members..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="healthcare">Healthcare</SelectItem>
                <SelectItem value="manufacturing">Manufacturing</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {members.map((member) => (
              <Card key={member.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center text-white font-semibold">
                      {member.businessName?.charAt(0) || member.userId.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold truncate">{member.businessName || `Member ${member.userId}`}</h4>
                      <p className="text-sm text-muted-foreground">{member.industry}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge className={`text-white text-xs ${getMembershipLevelColor(member.membershipLevel)}`}>
                        {member.membershipLevel}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Star className="w-3 h-3" />
                        {member.socialCredits}
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {member.location.city}, {member.location.country}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {member.expertise.slice(0, 2).map((skill, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {member.expertise.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{member.expertise.length - 2}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <Button variant="outline" size="sm" className="w-full mt-3">
                    Connect
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Events Tab */}
        <TabsContent value="events" className="space-y-4">
          <div className="flex items-center gap-4">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Event
            </Button>
            <div className="flex items-center gap-2">
              <Select>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="networking">Networking</SelectItem>
                  <SelectItem value="workshop">Workshop</SelectItem>
                  <SelectItem value="conference">Conference</SelectItem>
                  <SelectItem value="webinar">Webinar</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Formats</SelectItem>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                  <SelectItem value="in_person">In Person</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {events.map((event) => (
              <Card key={event.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={`text-white ${getEventTypeColor(event.type)}`}>
                          {event.type}
                        </Badge>
                        <Badge variant="outline">{event.format}</Badge>
                        {event.featured && <Badge variant="secondary">Featured</Badge>}
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{event.title}</h3>
                      <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
                        {event.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{event.schedule.startDate.toLocaleDateString()} at {event.schedule.startDate.toLocaleTimeString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{event.location?.venue || event.location?.city || 'Online Event'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{event.capacity.registered} registered • {event.capacity.total - event.capacity.registered} spots left</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t">
                    <div className="text-sm">
                      {event.pricing.free ? (
                        <Badge variant="secondary">Free</Badge>
                      ) : (
                        <span className="font-semibold">
                          {formatPrice(event.pricing.memberPrice || 0, event.pricing.currency as any)}
                        </span>
                      )}
                    </div>
                    <Button variant="outline">
                      {event.status === 'live' ? 'Join Now' : 'Register'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Projects Tab */}
        <TabsContent value="projects" className="space-y-4">
          <div className="flex items-center gap-4">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Start Project
            </Button>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="business_partnership">Partnership</SelectItem>
                <SelectItem value="joint_venture">Joint Venture</SelectItem>
                <SelectItem value="skill_exchange">Skill Exchange</SelectItem>
                <SelectItem value="mentorship">Mentorship</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            {projects.map((project) => (
              <Card key={project.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{project.title}</h3>
                        <Badge variant="secondary">{project.type.replace('_', ' ')}</Badge>
                        <Badge 
                          variant={project.status === 'open' ? 'default' : 'outline'}
                          className={project.status === 'open' ? 'bg-green-500' : ''}
                        >
                          {project.status}
                        </Badge>
                      </div>
                      
                      <p className="text-muted-foreground mb-4 line-clamp-2">
                        {project.description}
                      </p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Participants:</span>
                          <p className="font-medium">{project.participants.current}/{project.participants.needed}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Commitment:</span>
                          <p className="font-medium">{project.requirements.commitment.replace('_', ' ')}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Duration:</span>
                          <p className="font-medium">{project.requirements.duration || 'Flexible'}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Applications:</span>
                          <p className="font-medium">{project.participants.applications}</p>
                        </div>
                      </div>

                      <div className="mt-4">
                        <span className="text-sm text-muted-foreground">Required Skills:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {project.requirements.skills.slice(0, 3).map((skill, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {project.requirements.skills.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{project.requirements.skills.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="ml-4">
                      <Button variant="outline">
                        {project.status === 'open' ? 'Apply' : 'View Details'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Opportunities Tab */}
        <TabsContent value="opportunities" className="space-y-4">
          <div className="flex items-center gap-4">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Post Opportunity
            </Button>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="investment">Investment</SelectItem>
                <SelectItem value="partnership">Partnership</SelectItem>
                <SelectItem value="acquisition">Acquisition</SelectItem>
                <SelectItem value="licensing">Licensing</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            {opportunities.map((opportunity) => (
              <Card key={opportunity.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{opportunity.title}</h3>
                        <Badge variant="secondary">{opportunity.type.replace('_', ' ')}</Badge>
                        {opportunity.featured && <Badge className="bg-gold-500">Featured</Badge>}
                        {opportunity.confidentiality.nda_required && (
                          <Badge variant="outline">NDA Required</Badge>
                        )}
                      </div>
                      
                      <p className="text-muted-foreground mb-4 line-clamp-2">
                        {opportunity.description}
                      </p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                        <div>
                          <span className="text-muted-foreground">Industry:</span>
                          <p className="font-medium">{opportunity.details.industry.join(', ')}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Stage:</span>
                          <p className="font-medium capitalize">{opportunity.details.stage}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Funding:</span>
                          <p className="font-medium">
                            {opportunity.details.funding.seeking 
                              ? `${formatPrice(opportunity.details.funding.seeking, opportunity.details.funding.currency as any)} seeking`
                              : `${formatPrice(opportunity.details.funding.offering || 0, opportunity.details.funding.currency as any)} offering`
                            }
                          </p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Applications:</span>
                          <p className="font-medium">{opportunity.applications.count}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>By {opportunity.poster.businessName}</span>
                        <span>•</span>
                        <span>{opportunity.details.timeline}</span>
                        <span>•</span>
                        <span>{opportunity.createdAt.toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="ml-4">
                      <Button variant="outline">
                        {opportunity.applications.status === 'open' ? 'Apply' : 'View Details'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default CommunityDashboard;