
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, MapPin, Phone, Briefcase, Building2, Edit } from 'lucide-react';
import { MemberProfile } from '@/services/workspace/community/memberService';

interface MemberProfileCardProps {
  memberProfile: MemberProfile | null;
}

const MemberProfileCard = ({ memberProfile }: MemberProfileCardProps) => {
  if (!memberProfile) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Complete Your Profile</h3>
            <p className="text-muted-foreground mb-4">
              Set up your member profile to connect with the community
            </p>
            <Button>Create Profile</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Member Profile
          </CardTitle>
          <Button variant="outline" size="sm">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Profile Header */}
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={memberProfile.avatar_url} />
            <AvatarFallback className="text-lg">
              {getInitials(memberProfile.display_name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="text-xl font-semibold">{memberProfile.display_name}</h3>
            {memberProfile.position && memberProfile.company && (
              <p className="text-muted-foreground">
                {memberProfile.position} at {memberProfile.company}
              </p>
            )}
            <div className="flex gap-2 mt-2">
              <Badge variant="default" className="capitalize">
                {memberProfile.membership_type} Member
              </Badge>
              <Badge 
                variant={memberProfile.availability_status === 'available' ? 'default' : 'secondary'}
              >
                {memberProfile.availability_status}
              </Badge>
            </div>
          </div>
        </div>

        {/* Bio */}
        {memberProfile.bio && (
          <div>
            <h4 className="font-medium mb-2">About</h4>
            <p className="text-muted-foreground">{memberProfile.bio}</p>
          </div>
        )}

        {/* Contact Information */}
        <div className="grid grid-cols-1 gap-3">
          {memberProfile.location && (
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>{memberProfile.location}</span>
            </div>
          )}
          {memberProfile.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{memberProfile.phone}</span>
            </div>
          )}
          {memberProfile.industry && (
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              <span>{memberProfile.industry}</span>
            </div>
          )}
          {memberProfile.company && (
            <div className="flex items-center gap-2 text-sm">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span>{memberProfile.company}</span>
            </div>
          )}
        </div>

        {/* Interests */}
        {memberProfile.interests && memberProfile.interests.length > 0 && (
          <div>
            <h4 className="font-medium mb-2">Interests</h4>
            <div className="flex flex-wrap gap-2">
              {memberProfile.interests.map((interest, index) => (
                <Badge key={index} variant="outline">
                  {interest}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Member Stats */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{memberProfile.credits_balance}</p>
            <p className="text-sm text-muted-foreground">Credits</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{memberProfile.total_visits}</p>
            <p className="text-sm text-muted-foreground">Visits</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{memberProfile.total_hours_used}h</p>
            <p className="text-sm text-muted-foreground">Hours</p>
          </div>
        </div>

        {/* Networking Status */}
        {memberProfile.is_available_for_networking && (
          <div className="flex items-center justify-center p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
            <Badge variant="default" className="bg-green-600">
              Available for Networking
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MemberProfileCard;
