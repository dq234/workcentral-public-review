import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useCustomerWorkspaces } from "@/hooks/workspace/useCustomerWorkspaces";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Plus, 
  Check, 
  Settings, 
  Building, 
  Users, 
  Search,
  Filter,
  BarChart3
} from "lucide-react";
import { CreateWorkspaceDialog } from "@/components/workspaces/CreateWorkspaceDialog";

export const EnhancedWorkspacesList = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [newWorkspaceDescription, setNewWorkspaceDescription] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("my-workspaces");
  
  const { 
    workspaces, 
    activeWorkspace, 
    isLoading, 
    createWorkspace, 
    switchWorkspace 
  } = useWorkspace();

  const { customerWorkspaces, workspaceStats } = useCustomerWorkspaces();

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    createWorkspace.mutate(
      { 
        name: newWorkspaceName,
        description: newWorkspaceDescription,
      },
      {
        onSuccess: () => {
          setIsOpen(false);
          setNewWorkspaceName("");
          setNewWorkspaceDescription("");
        },
      }
    );
  };

  const filteredMyWorkspaces = workspaces?.filter(workspace =>
    workspace.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    workspace.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const filteredCustomerWorkspaces = customerWorkspaces.filter(workspace =>
    workspace.workspace_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    workspace.business_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center">
          <div className="text-lg">Loading workspaces...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Workspaces</h1>
          <p className="text-muted-foreground">
            Manage your workspaces and customer environments
          </p>
        </div>
        <CreateWorkspaceDialog />
      </div>

      {/* Statistics Cards */}
      {workspaceStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Workspaces</CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{workspaces?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Customer Workspaces</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{workspaceStats.customer_workspaces}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Workspaces</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{workspaceStats.total_workspaces}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Workspaces</CardTitle>
              <Check className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{workspaceStats.active_workspaces}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search */}
      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search workspaces..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="my-workspaces">My Workspaces</TabsTrigger>
          <TabsTrigger value="customer-workspaces">Customer Workspaces</TabsTrigger>
          <TabsTrigger value="all-workspaces">All Workspaces</TabsTrigger>
        </TabsList>

        <TabsContent value="my-workspaces" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredMyWorkspaces.map((workspace) => (
              <Card
                key={workspace.id}
                className={`cursor-pointer hover:shadow-md transition-shadow ${
                  workspace.id === activeWorkspace?.id
                    ? "border-2 border-primary"
                    : ""
                }`}
              >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg">{workspace.name}</CardTitle>
                  <Building className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <CardDescription className="mb-4">
                    {workspace.description || 'No description available'}
                  </CardDescription>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>Role: {(workspace as any).role || 'Member'}</span>
                    </div>
                    <div className="flex gap-2">
                      {workspace.id === activeWorkspace?.id ? (
                        <>
                          <Badge variant="default">Active</Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/workspaces/${workspace.id}/settings`)}
                          >
                            <Settings className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => switchWorkspace.mutate(workspace.id)}
                          disabled={switchWorkspace.isPending}
                        >
                          Switch
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {/* Create new workspace card */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Card className="cursor-pointer hover:shadow-md transition-shadow border-dashed">
                  <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                    <Plus className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Create New Workspace</h3>
                    <p className="text-sm text-muted-foreground">
                      Set up a new workspace for your team
                    </p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Workspace</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateWorkspace} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Workspace Name</Label>
                    <Input
                      id="name"
                      value={newWorkspaceName}
                      onChange={(e) => setNewWorkspaceName(e.target.value)}
                      placeholder="Enter workspace name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newWorkspaceDescription}
                      onChange={(e) => setNewWorkspaceDescription(e.target.value)}
                      placeholder="Enter workspace description"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={createWorkspace.isPending}
                  >
                    {createWorkspace.isPending ? 'Creating...' : 'Create Workspace'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </TabsContent>

        <TabsContent value="customer-workspaces" className="space-y-4">
          <div className="grid gap-4">
            {filteredCustomerWorkspaces.map((workspace) => (
              <Card key={workspace.workspace_id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {workspace.workspace_name}
                        <Badge variant="secondary">Customer</Badge>
                      </CardTitle>
                      <CardDescription>
                        {workspace.business_name || 'No business name'}
                      </CardDescription>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <div>Contact: {workspace.contact_person || 'N/A'}</div>
                      <div>Email: {workspace.customer_email || 'N/A'}</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Created: {new Date(workspace.created_at).toLocaleDateString()}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/workspaces/${workspace.workspace_id}`)}
                    >
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="all-workspaces" className="space-y-4">
          <div className="text-center py-8">
            <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">All Workspaces View</h3>
            <p className="text-muted-foreground">
              This view would show all workspaces with advanced filtering and management options.
              Available for super admins and system administrators.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};