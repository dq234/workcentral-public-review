import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  MessageCircle, 
  UserPlus, 
  Search, 
  Filter,
  Star,
  Award,
  TrendingUp,
  Globe,
  Building,
  Calendar,
  MapPin,
  Mail
} from 'lucide-react';
import { CommunityService, CommunityMember } from '@/lib/community';
import { useLanguage } from '@/lib/i18n';

interface NetworkingHubProps {
  currentUserId: string;
  className?: string;
}

export function NetworkingHub({ currentUserId, className = '' }: NetworkingHubProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('discover');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterIndustry, setFilterIndustry] = useState('all');
  const [filterLocation, setFilterLocation] = useState('all');
  const [filterMembership, setFilterMembership] = useState('all');
  
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [connections, setConnections] = useState<CommunityMember[]>([]);
  const [connectionRequests, setConnectionRequests] = useState<any[]>([]);
  const [suggestedConnections, setSuggestedConnections] = useState<CommunityMember[]>([]);
  const [userCredits, setUserCredits] = useState<any>(null);
  const [achievements, setAchievements] = useState<any[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState<CommunityMember | null>(null);
  const [connectionMessage, setConnectionMessage] = useState('');
  const [showConnectionDialog, setShowConnectionDialog] = useState(false);

  useEffect(() => {
    loadNetworkingData();
  }, []);

  const loadNetworkingData = async () => {
    setIsLoading(true);
    try {
      const [
        membersResult,
        suggestionsResult,
        requestsResult,
        creditsResult,
        achievementsResult
      ] = await Promise.all([
        CommunityService.getMembers({ limit: 50 }),
        CommunityService.suggestConnections(currentUserId, {}),
        CommunityService.getConnectionRequests(currentUserId),
        CommunityService.getUserSocialCredits(currentUserId),
        CommunityService.getAchievements(currentUserId)
      ]);

      setMembers(membersResult.members);
      setSuggestedConnections(suggestionsResult);
      setConnectionRequests(requestsResult);
      setUserCredits(creditsResult);
      setAchievements(achievementsResult);
    } catch (error) {
      console.error('Failed to load networking data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendConnectionRequest = async () => {
    if (!selectedMember) return;

    try {
      await CommunityService.sendConnectionRequest(currentUserId, selectedMember.id, connectionMessage);
      setShowConnectionDialog(false);
      setConnectionMessage('');
      setSelectedMember(null);
      // Show success toast
    } catch (error) {
      console.error('Failed to send connection request:', error);
      // Show error toast
    }
  };

  const getMembershipLevelColor = (level: string) => {
    switch (level) {
      case 'partner': return 'bg-purple-500 text-white';
      case 'enterprise': return 'bg-yellow-500 text-black';
      case 'premium': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getVerificationIcon = (status: string) => {
    switch (status) {
      case 'premium_verified': return <Award className="w-4 h-4 text-yellow-500" />;
      case 'verified': return <Award className="w-4 h-4 text-blue-500" />;
      default: return null;
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'text-purple-600';
      case 'epic': return 'text-orange-500';
      case 'rare': return 'text-blue-500';
      case 'uncommon': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  const filteredMembers = members.filter(member => {
    const matchesSearch = member.businessName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.expertise.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesIndustry = filterIndustry === 'all' || member.industry === filterIndustry;
    const matchesLocation = filterLocation === 'all' || member.location.country === filterLocation;
    const matchesMembership = filterMembership === 'all' || member.membershipLevel === filterMembership;
    
    return matchesSearch && matchesIndustry && matchesLocation && matchesMembership;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading networking hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-7xl space-y-6 ${className}`}>
      {/* Header with User Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Networking Hub</h1>
          <p className="text-muted-foreground mt-1">
            Connect with business leaders and grow your professional network
          </p>
        </div>

        {userCredits && (
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="text-lg font-bold">{userCredits.total}</span>
                </div>
                <p className="text-xs text-muted-foreground">Social Credits</p>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-1">
                  <Award className="w-4 h-4 text-blue-500" />
                  <span className="text-lg font-bold">{userCredits.level}</span>
                </div>
                <p className="text-xs text-muted-foreground">Level</p>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="text-lg font-bold">{userCredits.nextLevelRequirement - userCredits.total}</span>
                </div>
                <p className="text-xs text-muted-foreground">To Next Level</p>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="discover">Discover</TabsTrigger>
          <TabsTrigger value="connections">My Network</TabsTrigger>
          <TabsTrigger value="requests">Requests ({connectionRequests.length})</TabsTrigger>
          <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        {/* Discover Tab */}
        <TabsContent value="discover" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search members, industries, skills..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                
                <Select value={filterIndustry} onValueChange={setFilterIndustry}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All Industries" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Industries</SelectItem>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="healthcare">Healthcare</SelectItem>
                    <SelectItem value="manufacturing">Manufacturing</SelectItem>
                    <SelectItem value="retail">Retail</SelectItem>
                    <SelectItem value="consulting">Consulting</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterLocation} onValueChange={setFilterLocation}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    <SelectItem value="United States">United States</SelectItem>
                    <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                    <SelectItem value="Canada">Canada</SelectItem>
                    <SelectItem value="Germany">Germany</SelectItem>
                    <SelectItem value="Singapore">Singapore</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterMembership} onValueChange={setFilterMembership}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All Memberships" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Memberships</SelectItem>
                    <SelectItem value="partner">Partners</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                    <SelectItem value="basic">Basic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Members Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMembers.map((member) => (
              <Card key={member.id} className="hover:shadow-lg transition-all duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                      {member.businessName?.charAt(0) || member.userId.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold truncate">{member.businessName || `Member ${member.userId}`}</h4>
                        {getVerificationIcon(member.verificationStatus)}
                      </div>
                      <p className="text-sm text-muted-foreground">{member.industry}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge className={getMembershipLevelColor(member.membershipLevel)}>
                        {member.membershipLevel}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Star className="w-3 h-3" />
                        {member.socialCredits}
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground space-y-1">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {member.location.city}, {member.location.country}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Joined {member.joinDate.toLocaleDateString()}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Expertise:</p>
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

                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => {
                        setSelectedMember(member);
                        setShowConnectionDialog(true);
                      }}
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Connect
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* My Network Tab */}
        <TabsContent value="connections" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {connections.map((connection) => (
              <Card key={connection.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {connection.businessName?.charAt(0) || connection.userId.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{connection.businessName || `Member ${connection.userId}`}</h4>
                      <p className="text-sm text-muted-foreground">{connection.industry}</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building className="w-4 h-4" />
                      <span>{connection.location.city}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Star className="w-4 h-4" />
                      <span>{connection.socialCredits} social credits</span>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" className="flex-1">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      Message
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Mail className="w-4 h-4 mr-1" />
                      Email
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Connection Requests Tab */}
        <TabsContent value="requests" className="space-y-4">
          {connectionRequests.map((request) => (
            <Card key={request.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {request.from.businessName?.charAt(0) || request.from.userId.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold">{request.from.businessName || `Member ${request.from.userId}`}</h4>
                      <p className="text-sm text-muted-foreground">{request.from.industry}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {request.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Decline
                    </Button>
                    <Button size="sm">
                      Accept
                    </Button>
                  </div>
                </div>
                
                {request.message && (
                  <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                    <p className="text-sm">{request.message}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Suggested Connections Tab */}
        <TabsContent value="suggestions" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {suggestedConnections.map((suggestion) => (
              <Card key={suggestion.id} className="hover:shadow-md transition-shadow border-2 border-dashed border-primary/20">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center text-white font-semibold">
                      {suggestion.businessName?.charAt(0) || suggestion.userId.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{suggestion.businessName || `Member ${suggestion.userId}`}</h4>
                      <p className="text-sm text-muted-foreground">{suggestion.industry}</p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <Badge variant="secondary" className="text-xs">
                      Suggested for you
                    </Badge>
                    <p className="text-xs text-muted-foreground">
                      Common interests in {suggestion.expertise.slice(0, 2).join(', ')}
                    </p>
                  </div>

                  <Button 
                    variant="default" 
                    size="sm" 
                    className="w-full"
                    onClick={() => {
                      setSelectedMember(suggestion);
                      setShowConnectionDialog(true);
                    }}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Connect
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-6">
          {/* Current Level Progress */}
          {userCredits && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Progress to Next Level
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Current Level: {userCredits.level}</span>
                    <span className="text-sm text-muted-foreground">
                      {userCredits.total} / {userCredits.nextLevelRequirement} credits
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3">
                    <div 
                      className="bg-primary rounded-full h-3 transition-all duration-300"
                      style={{ width: `${(userCredits.total / userCredits.nextLevelRequirement) * 100}%` }}
                    ></div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                    {Object.entries(userCredits.breakdown).map(([key, value]) => (
                      <div key={key} className="text-center">
                        <p className="font-medium">{value as number}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Achievements Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map((achievement) => (
              <Card key={achievement.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-2xl">
                      {achievement.icon}
                    </div>
                    
                    <div>
                      <h4 className="font-semibold">{achievement.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{achievement.description}</p>
                    </div>

                    <div className="flex items-center justify-between">
                      <Badge className={getRarityColor(achievement.rarity)} variant="outline">
                        {achievement.rarity}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {achievement.earnedAt.toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Connection Request Dialog */}
      <Dialog open={showConnectionDialog} onOpenChange={setShowConnectionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Connection Request</DialogTitle>
          </DialogHeader>
          
          {selectedMember && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center text-white font-semibold">
                  {selectedMember.businessName?.charAt(0) || selectedMember.userId.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold">{selectedMember.businessName || `Member ${selectedMember.userId}`}</h4>
                  <p className="text-sm text-muted-foreground">{selectedMember.industry}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Personal Message (Optional)
                </label>
                <Textarea
                  placeholder="Hi! I'd like to connect with you to explore potential collaboration opportunities..."
                  value={connectionMessage}
                  onChange={(e) => setConnectionMessage(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowConnectionDialog(false)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleSendConnectionRequest} className="flex-1">
                  Send Request
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default NetworkingHub;