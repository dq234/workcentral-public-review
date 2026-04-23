
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Plus, UserMinus, Search } from 'lucide-react';
import { useCompanySubscription } from '@/hooks/useCompanySubscription';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const CompanySeatManagement: React.FC = () => {
  const { 
    subscription, 
    seatAssignments, 
    getAvailableSeats, 
    assignSeat, 
    unassignSeat, 
    isUserAssigned 
  } = useCompanySubscription();
  const [searchEmail, setSearchEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAssignSeat = async () => {
    if (!searchEmail.trim()) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (getAvailableSeats() <= 0) {
      toast.error('No available seats. Please upgrade your plan.');
      return;
    }

    setLoading(true);
    try {
      // Find user by email
      const { data: user } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', searchEmail.trim())
        .single();

      if (!user) {
        toast.error('User not found. Please check the email address.');
        return;
      }

      if (isUserAssigned(user.id)) {
        toast.error('User is already assigned a seat');
        return;
      }

      const result = await assignSeat(user.id);
      if (result.success) {
        toast.success('Seat assigned successfully');
        setSearchEmail('');
      } else {
        toast.error(result.error || 'Failed to assign seat');
      }
    } catch (error) {
      console.error('Error assigning seat:', error);
      toast.error('Failed to assign seat');
    } finally {
      setLoading(false);
    }
  };

  const handleUnassignSeat = async (userId: string, userName: string) => {
    setLoading(true);
    try {
      const result = await unassignSeat(userId);
      if (result.success) {
        toast.success(`Seat unassigned from ${userName}`);
      } else {
        toast.error(result.error || 'Failed to unassign seat');
      }
    } catch (error) {
      console.error('Error unassigning seat:', error);
      toast.error('Failed to unassign seat');
    } finally {
      setLoading(false);
    }
  };

  if (!subscription) return null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Seat Management
            <Badge variant="outline">
              {subscription.seats_used} / {subscription.seats_purchased} used
            </Badge>
          </CardTitle>
          <CardDescription>
            Assign and manage seats for your team members
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter user email to assign seat..."
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                className="pl-10"
                onKeyPress={(e) => e.key === 'Enter' && handleAssignSeat()}
              />
            </div>
            <Button 
              onClick={handleAssignSeat}
              disabled={loading || getAvailableSeats() <= 0}
            >
              <Plus className="h-4 w-4 mr-2" />
              Assign Seat
            </Button>
          </div>

          {getAvailableSeats() <= 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-md p-3">
              <p className="text-sm text-orange-800">
                No available seats. Consider upgrading your plan to add more team members.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assigned Seats</CardTitle>
          <CardDescription>
            Team members with active seat assignments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {seatAssignments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No seats assigned yet. Start by assigning seats to your team members.
            </div>
          ) : (
            <div className="space-y-3">
              {seatAssignments.map((assignment) => (
                <div key={assignment.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback>
                        {assignment.user?.first_name?.charAt(0)}
                        {assignment.user?.last_name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">
                        {assignment.user?.first_name} {assignment.user?.last_name}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {assignment.user?.email}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{assignment.seat_type}</Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUnassignSeat(
                        assignment.user_id, 
                        `${assignment.user?.first_name} ${assignment.user?.last_name}`
                      )}
                      disabled={loading}
                    >
                      <UserMinus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
