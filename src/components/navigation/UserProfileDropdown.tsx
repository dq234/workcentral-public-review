import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { LogOut, Settings, User, CreditCard, Bell, Shield, Target, Activity } from 'lucide-react';
import { toast } from 'sonner';

const UserProfileDropdown: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Detect current portal from URL
  const getCurrentPortal = () => {
    const path = location.pathname;
    if (path.startsWith('/super-admin')) return 'super-admin';
    if (path.startsWith('/app/admin')) return 'admin';
    if (path.startsWith('/internal')) return 'internal';
    if (path.startsWith('/app')) return 'app';
    return 'app'; // Default fallback
  };

  const currentPortal = getCurrentPortal();

  if (!user) return null;

  const userInitials = user.email?.slice(0, 2).toUpperCase() || 'U';

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out successfully");
      navigate('/auth');
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error("Error signing out");
    }
  };

  const handleProfile = () => {
    navigate(`/${currentPortal}/profile`);
  };

  const handleSettings = () => {
    navigate(`/${currentPortal}/settings`);
  };

  const handleSubscription = () => {
    navigate(`/${currentPortal}/subscription`);
  };

  const handleNotifications = () => {
    navigate(`/${currentPortal}/notifications`);
  };

  const handleSecurity = () => {
    navigate(`/${currentPortal}/settings?tab=security`);
  };

  const handleGoals = () => {
    navigate(`/${currentPortal}/goals`);
  };

  const handleActivity = () => {
    navigate(`/${currentPortal}/activity`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {userInitials}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">
              {user.user_metadata?.full_name || 'User'}
            </p>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleProfile}>
          <User className="mr-2 h-4 w-4" />
          My Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleGoals}>
          <Target className="mr-2 h-4 w-4" />
          Personal Goals
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleActivity}>
          <Activity className="mr-2 h-4 w-4" />
          Activity Log
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSubscription}>
          <CreditCard className="mr-2 h-4 w-4" />
          My Subscription
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleNotifications}>
          <Bell className="mr-2 h-4 w-4" />
          Notifications
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleSecurity}>
          <Shield className="mr-2 h-4 w-4" />
          Security
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSettings}>
          <Settings className="mr-2 h-4 w-4" />
          Account Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserProfileDropdown;