
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import DepartmentChart from './DepartmentChart';
import { HRStats } from '../types';

interface DepartmentsTabProps {
  stats: HRStats;
}

const DepartmentsTab: React.FC<DepartmentsTabProps> = ({ stats }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DepartmentChart stats={stats} />
        
        <Card>
          <CardContent className="pt-6">
            <h3 className="text-lg font-medium mb-4">Department Leaders</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b">
                <div>
                  <div className="font-medium">Engineering</div>
                  <div className="text-sm text-muted-foreground">Sarah Wilson</div>
                </div>
                <div className="text-sm text-muted-foreground">{stats.departments["Engineering"] || 0} members</div>
              </div>
              <div className="flex items-center justify-between pb-2 border-b">
                <div>
                  <div className="font-medium">Marketing</div>
                  <div className="text-sm text-muted-foreground">Jane Smith</div>
                </div>
                <div className="text-sm text-muted-foreground">{stats.departments["Marketing"] || 0} members</div>
              </div>
              <div className="flex items-center justify-between pb-2 border-b">
                <div>
                  <div className="font-medium">Finance</div>
                  <div className="text-sm text-muted-foreground">Robert Johnson</div>
                </div>
                <div className="text-sm text-muted-foreground">{stats.departments["Finance"] || 0} members</div>
              </div>
              <div className="flex items-center justify-between pb-2 border-b">
                <div>
                  <div className="font-medium">Human Resources</div>
                  <div className="text-sm text-muted-foreground">Emily Davis</div>
                </div>
                <div className="text-sm text-muted-foreground">{stats.departments["Human Resources"] || 0} members</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <h3 className="text-lg font-medium mb-4">Department Performance</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">Engineering</span>
                  <span className="text-sm font-medium">92%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">Marketing</span>
                  <span className="text-sm font-medium">87%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '87%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">Finance</span>
                  <span className="text-sm font-medium">95%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '95%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">Human Resources</span>
                  <span className="text-sm font-medium">89%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '89%' }}></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium">Department Budget Allocation</h3>
            <Select defaultValue="current">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Budget period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">Current Quarter</SelectItem>
                <SelectItem value="previous">Previous Quarter</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <div>
                  <div className="font-medium">Engineering</div>
                  <div className="text-sm text-muted-foreground">Software Development & IT</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium">$250,000</div>
                <div className="text-sm text-muted-foreground">35% of total</div>
              </div>
            </div>
            <div className="flex items-center justify-between pb-2 border-b">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <div>
                  <div className="font-medium">Marketing</div>
                  <div className="text-sm text-muted-foreground">Digital & Traditional</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium">$150,000</div>
                <div className="text-sm text-muted-foreground">21% of total</div>
              </div>
            </div>
            <div className="flex items-center justify-between pb-2 border-b">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <div>
                  <div className="font-medium">Finance</div>
                  <div className="text-sm text-muted-foreground">Accounting & Planning</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium">$120,000</div>
                <div className="text-sm text-muted-foreground">17% of total</div>
              </div>
            </div>
            <div className="flex items-center justify-between pb-2 border-b">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div>
                  <div className="font-medium">Human Resources</div>
                  <div className="text-sm text-muted-foreground">Recruiting & Operations</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium">$100,000</div>
                <div className="text-sm text-muted-foreground">14% of total</div>
              </div>
            </div>
            <div className="flex items-center justify-between pb-2 border-b">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div>
                  <div className="font-medium">Sales</div>
                  <div className="text-sm text-muted-foreground">Business Development</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium">$90,000</div>
                <div className="text-sm text-muted-foreground">13% of total</div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end mt-6">
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Total Budget</div>
              <div className="text-lg font-bold">$710,000</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DepartmentsTab;
