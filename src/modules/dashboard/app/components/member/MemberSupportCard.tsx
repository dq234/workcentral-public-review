import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HelpCircle, Users, MessageSquare, ArrowRight, BookOpen, Headphones } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MemberSupportCard: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5" />
          Support & Community
        </CardTitle>
        <CardDescription>
          Get help and connect with other members
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 gap-3">
          <Link 
            to="/app/support" 
            className="p-4 border rounded-lg hover:bg-muted/50 transition-colors text-center"
          >
            <Headphones className="h-6 w-6 mx-auto mb-2 text-primary" />
            <p className="font-medium text-sm">Get Support</p>
            <p className="text-xs text-muted-foreground">Submit a ticket</p>
          </Link>
          
          <Link 
            to="/app/community" 
            className="p-4 border rounded-lg hover:bg-muted/50 transition-colors text-center"
          >
            <Users className="h-6 w-6 mx-auto mb-2 text-primary" />
            <p className="font-medium text-sm">Community</p>
            <p className="text-xs text-muted-foreground">Connect with members</p>
          </Link>
          
          <Link 
            to="/app/support" 
            className="p-4 border rounded-lg hover:bg-muted/50 transition-colors text-center"
          >
            <MessageSquare className="h-6 w-6 mx-auto mb-2 text-primary" />
            <p className="font-medium text-sm">Live Chat</p>
            <p className="text-xs text-muted-foreground">Chat with us</p>
          </Link>
          
          <Link 
            to="/app/support" 
            className="p-4 border rounded-lg hover:bg-muted/50 transition-colors text-center"
          >
            <BookOpen className="h-6 w-6 mx-auto mb-2 text-primary" />
            <p className="font-medium text-sm">Help Center</p>
            <p className="text-xs text-muted-foreground">Browse FAQs</p>
          </Link>
        </div>

        {/* Community CTA */}
        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">Join the Community</p>
              <p className="text-xs text-muted-foreground">
                Connect with other WorkCentral members, share ideas, and grow together.
              </p>
            </div>
            <Button size="sm" variant="ghost" asChild>
              <Link to="/app/community">
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MemberSupportCard;
