import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  Building2, Users, BookOpen, Award, ArrowLeft, 
  Edit, Plus, Mail, Globe, Calendar, CreditCard
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/contexts/TenantContext';
import { SITE_URL } from '@/config/urls';

const OrgDetailPage: React.FC = () => {
  const { orgId } = useParams<{ orgId: string }>();
  const { tenantId } = useTenant();

  // NOTE: learn_organizations has no workspace_id. RLS is the backstop.
  const { data: org, isLoading: orgLoading } = useQuery({
    queryKey: ['learn-org', orgId, tenantId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('learn_organizations')
        .select('*')
        .eq('id', orgId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!orgId && !!tenantId
  });

  const { data: members, isLoading: membersLoading } = useQuery({
    queryKey: ['learn-org-members', orgId, tenantId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('learn_org_members')
        .select(`
          *,
          profiles:user_id (
            full_name,
            email,
            avatar_url
          )
        `)
        .eq('org_id', orgId);

      if (error) throw error;
      return data;
    },
    enabled: !!orgId
  });

  const { data: license } = useQuery({
    queryKey: ['learn-org-license', orgId, tenantId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('learn_org_licenses')
        .select('*')
        .eq('org_id', orgId)
        .eq('status', 'active')
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    },
    enabled: !!orgId
  });

  if (orgLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!org) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold">Organization not found</h2>
        <Button asChild className="mt-4">
          <Link to="/app/admin/learn/orgs">Back to Organizations</Link>
        </Button>
      </div>
    );
  }

  const seatUsage = license ? (license.seats_used / license.seats_total) * 100 : 0;

  return (
    <>
      <Helmet>
        <title>{org.name} | Learning Admin</title>
        <meta name="robots" content="noindex" />
        <link rel="canonical" href={`${SITE_URL}/admin/learn/orgs/${orgId}`} />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <Link 
              to="/app/admin/learn/orgs"
              className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Organizations
            </Link>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">{org.name}</h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {org.domain && (
                    <span className="flex items-center gap-1">
                      <Globe className="h-4 w-4" />
                      {org.domain}
                    </span>
                  )}
                  {org.contact_email && (
                    <span className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      {org.contact_email}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
          <Button asChild>
            <Link to={`/admin/learn/orgs/${orgId}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Members</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{members?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">License Seats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {license?.seats_used || 0} / {license?.seats_total || 0}
              </div>
              <Progress value={seatUsage} className="mt-2 h-2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Plan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{license?.plan_name || 'No Plan'}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant={org.is_active ? 'default' : 'secondary'} className="text-base">
                {org.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="members" className="space-y-4">
          <TabsList>
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="courses">Assigned Courses</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>

          <TabsContent value="members">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Team Members</CardTitle>
                  <CardDescription>Manage organization members</CardDescription>
                </div>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Invite Member
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {membersLoading ? (
                      [1, 2, 3].map(i => (
                        <TableRow key={i}>
                          <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                          <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                          <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        </TableRow>
                      ))
                    ) : members?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8">
                          <Users className="mx-auto h-8 w-8 text-muted-foreground/50" />
                          <p className="mt-2 text-muted-foreground">No members yet</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      members?.map((member: any) => (
                        <TableRow key={member.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                                {member.profiles?.full_name?.[0] || 'U'}
                              </div>
                              <div>
                                <div className="font-medium">{member.profiles?.full_name || 'Unknown'}</div>
                                <div className="text-sm text-muted-foreground">{member.profiles?.email}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">{member.role}</Badge>
                          </TableCell>
                          <TableCell>{member.department || '-'}</TableCell>
                          <TableCell>{new Date(member.joined_at).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="courses">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Assigned Courses</CardTitle>
                  <CardDescription>Courses available to this organization</CardDescription>
                </div>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Assign Course
                </Button>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <BookOpen className="mx-auto h-8 w-8 text-muted-foreground/50" />
                  <p className="mt-2 text-muted-foreground">No courses assigned yet</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing">
            <Card>
              <CardHeader>
                <CardTitle>Billing & License</CardTitle>
                <CardDescription>Manage subscription and billing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {license ? (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Plan</p>
                        <p className="font-medium">{license.plan_name}</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Billing Cycle</p>
                        <p className="font-medium capitalize">{license.billing_cycle}</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Price per Seat</p>
                        <p className="font-medium">
                          {new Intl.NumberFormat('en-NG', {
                            style: 'currency',
                            currency: 'NGN'
                          }).format(license.price_per_seat || 0)}
                        </p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Expires</p>
                        <p className="font-medium">
                          {license.expires_at 
                            ? new Date(license.expires_at).toLocaleDateString()
                            : 'Never'
                          }
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Manage Subscription
                    </Button>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <CreditCard className="mx-auto h-8 w-8 text-muted-foreground/50" />
                    <p className="mt-2 text-muted-foreground">No active license</p>
                    <Button className="mt-4">Add License</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default OrgDetailPage;
