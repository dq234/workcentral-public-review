import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, BookOpen, Award, Mail } from 'lucide-react';

interface ProfileUser {
  id: string;
  fullName: string;
  email: string | null;
  avatarUrl: string | null;
  enrolledCourses: number;
  completedCourses: number;
  certificates: number;
  bio: string;
}

interface ProfileSummaryProps {
  user: ProfileUser;
}

const ProfileSummary: React.FC<ProfileSummaryProps> = ({ user }) => {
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
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Profile Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Profile Picture and Basic Info */}
        <div className="flex flex-col items-center text-center space-y-3">
          <Avatar className="h-20 w-20">
            <AvatarImage src={user.avatarUrl || ''} alt={user.fullName} />
            <AvatarFallback className="text-lg bg-primary text-primary-foreground">
              {getInitials(user.fullName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-xl font-semibold">{user.fullName}</h3>
            <div className="flex items-center gap-1 text-muted-foreground mt-1">
              <Mail className="h-4 w-4" />
              <span className="text-sm">{user.email}</span>
            </div>
          </div>
        </div>

        {/* Bio */}
        {user.bio && (
          <div>
            <h4 className="font-medium mb-2">About</h4>
            <p className="text-sm text-muted-foreground">{user.bio}</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4">
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Enrolled Courses</span>
            </div>
            <Badge variant="secondary">{user.enrolledCourses}</Badge>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Completed Courses</span>
            </div>
            <Badge variant="default" className="bg-green-600">
              {user.completedCourses}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium">Certificates</span>
            </div>
            <Badge variant="default" className="bg-yellow-600">
              {user.certificates}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfileSummary;