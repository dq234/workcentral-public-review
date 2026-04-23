
import React, { useState } from 'react';
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from 'react-router-dom';
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Eye, LogIn, LogOut, Home, LayoutDashboard, Minimize, Maximize, BookOpen, Settings, Users } from "lucide-react";

const LoginStatusDebugger: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [isMinimized, setIsMinimized] = useState(false);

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

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  return (
    <Card className={`fixed bottom-4 right-4 z-50 ${isMinimized ? 'w-48' : 'w-80'} shadow-lg transition-all duration-300`}>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg">View Debugger</CardTitle>
          <CardDescription>
            {!isMinimized && `Current status: ${user ? 'Logged In' : 'Guest'}`}
          </CardDescription>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleMinimize} 
          className="h-8 w-8"
        >
          {isMinimized ? <Maximize className="h-4 w-4" /> : <Minimize className="h-4 w-4" />}
        </Button>
      </CardHeader>
      
      {!isMinimized && (
        <>
          <CardContent className="pb-2">
            {user ? (
              <div className="text-sm mb-4">
                <p className="font-medium">Logged in as:</p>
                <p className="truncate text-muted-foreground">{user.email}</p>
                <p className="text-xs text-muted-foreground mt-1">User ID: {user.id.substring(0, 8)}...</p>
              </div>
            ) : (
              <div className="text-sm mb-4">
                <p>You are browsing as a guest.</p>
                <p className="text-muted-foreground">Sign in to see authenticated views.</p>
              </div>
            )}
            
            <div className="space-y-2">
              <p className="text-sm font-medium">Dashboard Views:</p>
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full text-xs" 
                  onClick={() => navigate('/')}
                >
                  <Home className="mr-1 h-3 w-3" />
                  Landing Page
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full text-xs" 
                  onClick={() => navigate('/virtual-office')}
                >
                  <Eye className="mr-1 h-3 w-3" />
                  Virtual Office
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full text-xs" 
                  onClick={() => navigate('/dashboard')}
                  disabled={!user}
                >
                  <LayoutDashboard className="mr-1 h-3 w-3" />
                  User Dashboard
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full text-xs" 
                  onClick={() => navigate('/services')}
                >
                  <LayoutDashboard className="mr-1 h-3 w-3" />
                  Services
                </Button>
              </div>
              
              {user && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Admin Views:</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full text-xs" 
                      onClick={() => navigate('/app/admin')}
                    >
                      <Settings className="mr-1 h-3 w-3" />
                      Admin Portal
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full text-xs" 
                      onClick={() => navigate('/app/admin/dashboard')}
                    >
                      <LayoutDashboard className="mr-1 h-3 w-3" />
                      Admin Dashboard
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full text-xs" 
                      onClick={() => navigate('/app/admin/courses')}
                    >
                      <BookOpen className="mr-1 h-3 w-3" />
                      LMS Courses
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full text-xs" 
                      onClick={() => navigate('/app/admin/users')}
                    >
                      <Users className="mr-1 h-3 w-3" />
                      User Management
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter className="pt-0">
            {user ? (
              <Button 
                variant="destructive" 
                className="w-full" 
                size="sm"
                onClick={handleSignOut}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            ) : (
              <Button 
                variant="default" 
                className="w-full" 
                size="sm"
                onClick={() => navigate('/auth')}
              >
                <LogIn className="mr-2 h-4 w-4" />
                Sign In
              </Button>
            )}
          </CardFooter>
        </>
      )}
    </Card>
  );
};

export default LoginStatusDebugger;
