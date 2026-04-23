
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanyDetails } from "./components/CompanyDetails";
import { InviteMemberDialog } from "./components/InviteMemberDialog";
import { PendingInvites } from "./components/PendingInvites";
import { TeamMembers } from "./components/TeamMembers";
import { CompanySubscriptionManagement } from "./CompanySubscriptionManagement";
import type { CompanyMember, Invite, Company, BusinessHours } from "./types";

export const CompanySettings = () => {
  const { user } = useAuth();

  const { data: company, isLoading: isLoadingCompany } = useQuery({
    queryKey: ["company"],
    queryFn: async () => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("company_id")
        .eq("id", user?.id)
        .single();

      if (!profile?.company_id) return null;

      const { data: companyData, error } = await supabase
        .from("companies")
        .select("*")
        .eq("id", profile.company_id)
        .single();

      if (error) throw error;

      // Type cast the business_hours to ensure it matches our BusinessHours type
      return {
        ...companyData,
        business_hours: companyData.business_hours as BusinessHours,
      } as Company;
    },
    enabled: !!user?.id,
  });

  const { data: members, isLoading: isLoadingMembers } = useQuery({
    queryKey: ["company-members", company?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("company_id", company?.id);

      if (error) throw error;
      return data as CompanyMember[];
    },
    enabled: !!company?.id,
  });

  const { data: invites, isLoading: isLoadingInvites } = useQuery({
    queryKey: ["company-invites", company?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invites")
        .select("*")
        .eq("company_id", company?.id)
        .eq("status", "pending");

      if (error) throw error;
      return data as Invite[];
    },
    enabled: !!company?.id,
  });

  if (isLoadingCompany || isLoadingMembers || isLoadingInvites) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Company Settings</h1>

      <Tabs defaultValue="details" className="space-y-6">
        <TabsList>
          <TabsTrigger value="details">Company Details</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <CompanyDetails company={company} />
        </TabsContent>

        <TabsContent value="team">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Team Members</h2>
              {user && company && (
                <InviteMemberDialog 
                  companyId={company.id}
                  userId={user.id}
                />
              )}
            </div>

            {invites && <PendingInvites invites={invites} />}
            {members && <TeamMembers members={members} />}
          </Card>
        </TabsContent>

        <TabsContent value="subscription">
          <CompanySubscriptionManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
};
