
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import AddSalesRepModal from './AddSalesRepModal';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  CheckCircle2, 
  XCircle, 
  Clock 
} from "lucide-react";

export interface SalesRep {
  id: string;
  name: string;
  avatar?: string;
  email: string;
  region: string;
  closed: number;
  pipeline: number;
  activity: number;
  streak: number;
  status: 'active' | 'inactive' | 'pending';
  performance: 'up' | 'down' | 'neutral';
  lastActive: string;
}

interface SalesRepTableProps {
  data: any[];
}

export const SalesRepTable: React.FC<SalesRepTableProps> = ({ data }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="secondary">Active</Badge>;
      case 'inactive':
        return <Badge variant="outline">Inactive</Badge>;
      case 'pending':
        return <Badge variant="outline">Pending</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPerformanceIndicator = (performance: string) => {
    switch (performance) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Sales Representatives</CardTitle>
          <Button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2"
          >
            <UserPlus className="h-4 w-4" />
            Add Sales Rep
          </Button>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sales Rep</TableHead>
            <TableHead>Region</TableHead>
            <TableHead className="text-right">Closed</TableHead>
            <TableHead className="text-right">Pipeline</TableHead>
            <TableHead className="text-center">Activity</TableHead>
            <TableHead className="text-center">Streak</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead className="text-right">Last Active</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((rep) => (
            <TableRow key={rep.id}>
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={rep.avatar} alt={rep.name} />
                    <AvatarFallback>{rep.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div>{rep.name}</div>
                    <div className="text-xs text-muted-foreground">{rep.email}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>{rep.region || "Unknown"}</TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  {formatCurrency(rep.closed || 0)}
                  {getPerformanceIndicator(rep.performance || "neutral")}
                </div>
              </TableCell>
              <TableCell className="text-right">{formatCurrency(rep.pipeline || 0)}</TableCell>
              <TableCell className="text-center">
                {(rep.activity || 0) > 70 ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500 inline" />
                ) : (rep.activity || 0) < 30 ? (
                  <XCircle className="h-4 w-4 text-red-500 inline" />
                ) : (
                  <Clock className="h-4 w-4 text-amber-500 inline" />
                )}
                <span className="ml-1 text-xs">{rep.activity || 0}%</span>
              </TableCell>
              <TableCell className="text-center">
                <Badge 
                  variant={rep.streak > 5 ? "secondary" : "outline"}
                  className="bg-slate-100 dark:bg-slate-800"
                >
                  {rep.streak || 0} day{rep.streak !== 1 ? 's' : ''}
                </Badge>
              </TableCell>
              <TableCell className="text-center">
                {getStatusBadge(rep.status || "inactive")}
              </TableCell>
              <TableCell className="text-right">
                <div className="text-xs text-muted-foreground">{rep.lastActive || "Unknown"}</div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      <AddSalesRepModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
      />
    </>
  );
};
