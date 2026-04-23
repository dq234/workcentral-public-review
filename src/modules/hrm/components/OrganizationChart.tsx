import React, { useMemo, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ChevronDown, 
  ChevronRight, 
  Users, 
  Search, 
  ZoomIn, 
  ZoomOut, 
  Maximize2,
  Mail,
  Phone,
  Building2
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface Employee {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  department: string;
  position: string;
  position_title?: string;
  manager_id?: string;
  employment_status: string;
}

interface OrgNode extends Employee {
  children: OrgNode[];
  isExpanded: boolean;
  level: number;
}

const OrganizationChart: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);

  // Fetch employees with manager relationships
  const { data: employees = [], isLoading } = useQuery({
    queryKey: ['employees_org_chart'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .in('employment_status', ['full_time', 'part_time', 'contract', 'intern'])
        .order('department');
      if (error) throw error;
      return data as Employee[];
    },
  });

  // Build hierarchical tree structure
  const orgTree = useMemo(() => {
    const employeeMap = new Map<string, OrgNode>();
    
    // Initialize all employees as nodes
    employees.forEach(emp => {
      employeeMap.set(emp.id, {
        ...emp,
        children: [],
        isExpanded: expandedNodes.has(emp.id),
        level: 0,
      });
    });

    // Find root nodes (no manager or manager not in list)
    const roots: OrgNode[] = [];
    
    employees.forEach(emp => {
      const node = employeeMap.get(emp.id)!;
      
      if (!emp.manager_id || !employeeMap.has(emp.manager_id)) {
        roots.push(node);
      } else {
        const parent = employeeMap.get(emp.manager_id);
        if (parent) {
          parent.children.push(node);
        }
      }
    });

    // Calculate levels
    const setLevels = (node: OrgNode, level: number) => {
      node.level = level;
      node.children.forEach(child => setLevels(child, level + 1));
    };
    roots.forEach(root => setLevels(root, 0));

    // Sort roots by department and position
    roots.sort((a, b) => {
      if (a.department !== b.department) return a.department.localeCompare(b.department);
      return a.position.localeCompare(b.position);
    });

    return roots;
  }, [employees, expandedNodes]);

  // Toggle node expansion
  const toggleExpand = useCallback((nodeId: string) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  }, []);

  // Expand all nodes
  const expandAll = useCallback(() => {
    setExpandedNodes(new Set(employees.map(e => e.id)));
  }, [employees]);

  // Collapse all nodes
  const collapseAll = useCallback(() => {
    setExpandedNodes(new Set());
  }, []);

  // Filter nodes based on search
  const matchesSearch = (node: OrgNode): boolean => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      node.first_name.toLowerCase().includes(term) ||
      node.last_name.toLowerCase().includes(term) ||
      node.department.toLowerCase().includes(term) ||
      node.position.toLowerCase().includes(term) ||
      node.email.toLowerCase().includes(term)
    );
  };

  // Render individual node
  const renderNode = (node: OrgNode, depth: number = 0) => {
    const hasChildren = node.children.length > 0;
    const isExpanded = expandedNodes.has(node.id);
    const isSelected = selectedNode === node.id;
    const matches = matchesSearch(node);

    if (!matches && !node.children.some(c => matchesSearch(c))) {
      return null;
    }

    return (
      <div key={node.id} className="select-none">
        <div
          className={cn(
            "flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md",
            isSelected ? "border-primary bg-primary/5 shadow-md" : "border-border bg-card",
            !matches && "opacity-50"
          )}
          style={{ marginLeft: `${depth * 24}px` }}
          onClick={() => setSelectedNode(isSelected ? null : node.id)}
        >
          {hasChildren && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(node.id);
              }}
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          )}
          {!hasChildren && <div className="w-6" />}

          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-primary/10 text-primary">
              {node.first_name[0]}{node.last_name[0]}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="font-medium truncate">
              {node.first_name} {node.last_name}
            </div>
            <div className="text-sm text-muted-foreground truncate">
              {node.position_title || node.position}
            </div>
          </div>

          <Badge variant="outline" className="hidden md:flex">
            {node.department}
          </Badge>

          {hasChildren && (
            <Badge variant="secondary" className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {node.children.length}
            </Badge>
          )}
        </div>

        {/* Expanded details */}
        {isSelected && (
          <div
            className="mt-2 p-4 bg-muted/50 rounded-lg border space-y-2"
            style={{ marginLeft: `${depth * 24 + 32}px` }}
          >
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <a href={`mailto:${node.email}`} className="text-primary hover:underline">
                {node.email}
              </a>
            </div>
            {node.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{node.phone}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span>{node.department}</span>
            </div>
          </div>
        )}

        {/* Children */}
        {isExpanded && hasChildren && (
          <div className="mt-2 space-y-2">
            {node.children.map(child => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  // Calculate statistics
  const stats = useMemo(() => {
    const departments = new Set(employees.map(e => e.department));
    const managers = employees.filter(e => employees.some(emp => emp.manager_id === e.id));
    const maxDepth = Math.max(...orgTree.map(function getDepth(node: OrgNode): number {
      if (node.children.length === 0) return 1;
      return 1 + Math.max(...node.children.map(getDepth));
    }), 0);

    return {
      totalEmployees: employees.length,
      departments: departments.size,
      managers: managers.length,
      maxDepth,
    };
  }, [employees, orgTree]);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{stats.totalEmployees}</div>
            <div className="text-sm text-muted-foreground">Total Employees</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{stats.departments}</div>
            <div className="text-sm text-muted-foreground">Departments</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{stats.managers}</div>
            <div className="text-sm text-muted-foreground">Managers</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{stats.maxDepth}</div>
            <div className="text-sm text-muted-foreground">Hierarchy Levels</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Chart */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Organization Chart
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button variant="outline" size="sm" onClick={expandAll}>
                <Maximize2 className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={collapseAll}>
                Collapse
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-2" style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}>
              {orgTree.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No employees found. Add employees to see the organization chart.</p>
                </div>
              ) : (
                orgTree.map(node => renderNode(node))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Zoom controls */}
      <div className="fixed bottom-6 right-6 flex items-center gap-2 bg-background/80 backdrop-blur-sm p-2 rounded-lg border shadow-lg">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setZoom(prev => Math.max(50, prev - 10))}
          disabled={zoom <= 50}
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium w-12 text-center">{zoom}%</span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setZoom(prev => Math.min(150, prev + 10))}
          disabled={zoom >= 150}
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default OrganizationChart;
