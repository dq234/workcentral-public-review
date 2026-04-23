
import React from 'react';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

type SidebarUserProfileProps = {
  collapsed: boolean;
};

const SidebarUserProfile: React.FC<SidebarUserProfileProps> = ({ collapsed }) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out successfully");
      navigate('/');
    } catch (error) {
      console.error("Error signing out:", error);
      toast.error("Error signing out");
    }
  };

  return (
    <div className="border-t pt-4 mt-6">
      <div className="flex items-center mb-4 px-3">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          {user?.email?.charAt(0).toUpperCase() || 'U'}
        </div>
        {!collapsed && (
          <div className="ml-3 overflow-hidden">
            <p className="text-sm font-medium truncate">
              {user?.email || 'User'}
            </p>
            <p className="text-xs text-muted-foreground">Admin</p>
          </div>
        )}
      </div>
      <Button
        variant="ghost"
        size={collapsed ? "icon" : "default"}
        onClick={handleSignOut}
        className={`${collapsed ? "w-full" : "w-full"} justify-start`}
      >
        <LogOut className="h-4 w-4 mr-2" />
        {!collapsed && <span>Sign out</span>}
      </Button>
    </div>
  );
};

export default SidebarUserProfile;
