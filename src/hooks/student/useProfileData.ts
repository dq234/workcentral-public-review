
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface ProfileFormData {
  fullName: string;
  email: string;
  bio: string;
  receiveEmailNotifications: boolean;
  receiveCourseMaterials: boolean;
}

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

export const useProfileData = () => {
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<ProfileFormData>({
    fullName: '',
    email: '',
    bio: '',
    receiveEmailNotifications: true,
    receiveCourseMaterials: true
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);

        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) {
          setLoading(false);
          return;
        }

        const [{ data: profile }, { data: enrollments } ] = await Promise.all([
          supabase
            .from('profiles')
            .select('first_name, last_name, avatar_url, bio')
            .eq('id', authUser.id)
            .maybeSingle(),
          supabase
            .from('enrollments')
            .select('status')
            .eq('user_id', authUser.id)
        ]);

        const fullName = profile
          ? [(profile as any)?.first_name, (profile as any)?.last_name].filter(Boolean).join(' ') || 'User'
          : (authUser.user_metadata?.full_name || 'User');

        const enrolledCourses = enrollments?.length ?? 0;
        const completedCourses = (enrollments || []).filter((e: any) => e.status === 'completed').length;

        setUser({
          id: authUser.id,
          fullName,
          email: authUser.email,
          avatarUrl: (profile as any)?.avatar_url ?? null,
          enrolledCourses,
          completedCourses,
          certificates: 0,
          bio: (profile as any)?.bio ?? ''
        });

        setFormData({
          fullName,
          email: authUser.email || '',
          bio: (profile as any)?.bio ?? '',
          receiveEmailNotifications: true,
          receiveCourseMaterials: true
        });

        setLoading(false);
      } catch (error) {
        console.error("Error fetching user profile:", error);
        toast.error("Failed to load user profile");
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleUpdateProfile = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return;

      const [firstName, ...rest] = formData.fullName.trim().split(' ');
      const lastName = rest.join(' ');

      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: firstName || null,
          last_name: lastName || null,
          bio: formData.bio || null,
        })
        .eq('id', authUser.id);

      if (error) throw error;
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    }
  };

  return {
    user,
    loading,
    formData,
    handleInputChange,
    handleSwitchChange,
    handleUpdateProfile
  };
};
