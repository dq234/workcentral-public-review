import React, { useMemo, useCallback, useState } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Search, 
  Users, 
  Mail, 
  Phone, 
  Building2,
  X,
  Download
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

// Custom node component for employees
const EmployeeNode = ({ data }: { data: Employee & { isHighlighted?: boolean; onClick: () => void } }) => {
  const getDepartmentColor = (dept: string) => {
    const colors: Record<string, string> = {
      'Engineering': 'bg-blue-500/10 border-blue-500/30 text-blue-700',
      'Marketing': 'bg-purple-500/10 border-purple-500/30 text-purple-700',
      'Sales': 'bg-green-500/10 border-green-500/30 text-green-700',
      'HR': 'bg-orange-500/10 border-orange-500/30 text-orange-700',
      'Finance': 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700',
      'Operations': 'bg-cyan-500/10 border-cyan-500/30 text-cyan-700',
      'Design': 'bg-pink-500/10 border-pink-500/30 text-pink-700',
      'Executive': 'bg-amber-500/10 border-amber-500/30 text-amber-700',
    };
    return colors[dept] || 'bg-muted border-border text-foreground';
  };

  return (
    <div 
      className={cn(
        "bg-card border-2 rounded-lg p-4 min-w-[200px] shadow-lg cursor-pointer transition-all hover:shadow-xl",
        data.isHighlighted ? "ring-2 ring-primary border-primary" : "border-border"
      )}
      onClick={data.onClick}
    >
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
            {data.first_name[0]}{data.last_name[0]}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="font-semibold truncate text-foreground">
            {data.first_name} {data.last_name}
          </div>
          <div className="text-sm text-muted-foreground truncate">
            {data.position_title || data.position}
          </div>
        </div>
      </div>
      <Badge 
        variant="outline" 
        className={cn("mt-2 text-xs", getDepartmentColor(data.department))}
      >
        {data.department}
      </Badge>
    </div>
  );
};

const nodeTypes = {
  employee: EmployeeNode,
};

const VisualOrgChart: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  // Fetch employees
  const { data: employees = [], isLoading } = useQuery({
    queryKey: ['employees_visual_org_chart'],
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

  // Build nodes and edges
  const { initialNodes, initialEdges } = useMemo(() => {
    if (employees.length === 0) return { initialNodes: [], initialEdges: [] };

    const employeeMap = new Map(employees.map(e => [e.id, e]));
    
    // Find roots (no manager or manager not in list)
    const roots = employees.filter(e => !e.manager_id || !employeeMap.has(e.manager_id));
    
    // Build tree structure to calculate positions
    interface TreeNode {
      employee: Employee;
      children: TreeNode[];
    }
    
    const buildTree = (emp: Employee): TreeNode => ({
      employee: emp,
      children: employees
        .filter(e => e.manager_id === emp.id)
        .map(buildTree),
    });

    const trees = roots.map(buildTree);

    // Calculate positions
    const nodes: Node[] = [];
    const edges: Edge[] = [];
    
    const NODE_WIDTH = 220;
    const NODE_HEIGHT = 100;
    const HORIZONTAL_GAP = 40;
    const VERTICAL_GAP = 120;

    const calculateSubtreeWidth = (node: TreeNode): number => {
      if (node.children.length === 0) return NODE_WIDTH;
      return node.children.reduce((sum, child) => sum + calculateSubtreeWidth(child) + HORIZONTAL_GAP, -HORIZONTAL_GAP);
    };

    const positionNode = (node: TreeNode, x: number, y: number) => {
      const matchesSearch = searchTerm ? 
        `${node.employee.first_name} ${node.employee.last_name} ${node.employee.department} ${node.employee.position}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) : false;

      nodes.push({
        id: node.employee.id,
        type: 'employee',
        position: { x, y },
        data: { 
          ...node.employee, 
          isHighlighted: matchesSearch,
          onClick: () => setSelectedEmployee(node.employee)
        },
      });

      if (node.children.length === 0) return;

      const totalWidth = calculateSubtreeWidth(node);
      let currentX = x - totalWidth / 2 + NODE_WIDTH / 2;

      node.children.forEach(child => {
        const childWidth = calculateSubtreeWidth(child);
        const childX = currentX + childWidth / 2 - NODE_WIDTH / 2;
        
        edges.push({
          id: `${node.employee.id}-${child.employee.id}`,
          source: node.employee.id,
          target: child.employee.id,
          type: 'smoothstep',
          animated: false,
          style: { stroke: 'hsl(var(--muted-foreground))', strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: 'hsl(var(--muted-foreground))' },
        });

        positionNode(child, childX, y + NODE_HEIGHT + VERTICAL_GAP);
        currentX += childWidth + HORIZONTAL_GAP;
      });
    };

    // Position all trees side by side
    let startX = 0;
    trees.forEach(tree => {
      const treeWidth = calculateSubtreeWidth(tree);
      positionNode(tree, startX + treeWidth / 2, 0);
      startX += treeWidth + HORIZONTAL_GAP * 2;
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [employees, searchTerm]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes when data changes
  React.useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  // Stats
  const stats = useMemo(() => {
    const departments = new Set(employees.map(e => e.department));
    const managers = employees.filter(e => employees.some(emp => emp.manager_id === e.id));
    return {
      totalEmployees: employees.length,
      departments: departments.size,
      managers: managers.length,
    };
  }, [employees]);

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
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{stats.totalEmployees}</div>
            <div className="text-sm text-muted-foreground">Employees</div>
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
      </div>

      {/* Chart */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Interactive Organization Chart
            </CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[600px] w-full">
            {employees.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No employees found. Add employees to see the organization chart.</p>
                </div>
              </div>
            ) : (
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodeTypes={nodeTypes}
                fitView
                fitViewOptions={{ padding: 0.2 }}
                minZoom={0.1}
                maxZoom={2}
              >
                <Background color="hsl(var(--muted-foreground))" gap={20} size={1} />
                <Controls />
                <MiniMap 
                  nodeColor={() => 'hsl(var(--primary))'}
                  maskColor="hsl(var(--background) / 0.8)"
                />
              </ReactFlow>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Selected Employee Detail Panel */}
      {selectedEmployee && (
        <Card className="fixed bottom-6 right-6 w-80 shadow-xl z-50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Employee Details</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setSelectedEmployee(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Avatar className="h-14 w-14">
                <AvatarFallback className="bg-primary/10 text-primary text-lg">
                  {selectedEmployee.first_name[0]}{selectedEmployee.last_name[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-semibold text-lg">
                  {selectedEmployee.first_name} {selectedEmployee.last_name}
                </div>
                <div className="text-sm text-muted-foreground">
                  {selectedEmployee.position_title || selectedEmployee.position}
                </div>
              </div>
            </div>
            
            <div className="space-y-2 pt-2 border-t">
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span>{selectedEmployee.department}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${selectedEmployee.email}`} className="text-primary hover:underline truncate">
                  {selectedEmployee.email}
                </a>
              </div>
              {selectedEmployee.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedEmployee.phone}</span>
                </div>
              )}
            </div>
            
            <Badge className="mt-2">
              {selectedEmployee.employment_status.replace('_', ' ')}
            </Badge>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default VisualOrgChart;
