import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, BookOpen, Users, ArrowRight } from 'lucide-react';

export const LMSDirectAccess: React.FC = () => {
  return (
    <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
      <CardHeader>
        <div className="flex items-center space-x-2">
          <GraduationCap className="h-6 w-6 text-primary" />
          <CardTitle className="text-xl">Recraft Learning Platform</CardTitle>
        </div>
        <CardDescription>
          Professional development and training solutions powered by WorkCentral
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex items-center space-x-3 p-3 bg-background/60 rounded-lg">
            <BookOpen className="h-5 w-5 text-primary flex-shrink-0" />
            <div>
              <p className="font-medium text-sm">Browse Courses</p>
              <p className="text-xs text-muted-foreground">Explore our catalog</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-3 bg-background/60 rounded-lg">
            <Users className="h-5 w-5 text-primary flex-shrink-0" />
            <div>
              <p className="font-medium text-sm">Join Community</p>
              <p className="text-xs text-muted-foreground">Connect & learn</p>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <Link to="/learn" className="flex-1">
            <Button variant="default" className="w-full" size="sm">
              <GraduationCap className="mr-2 h-4 w-4" />
              Start Learning
            </Button>
          </Link>
          <Link to="/courses" className="flex-1">
            <Button variant="outline" className="w-full" size="sm">
              Browse Courses
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};