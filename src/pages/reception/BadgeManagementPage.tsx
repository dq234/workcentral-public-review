import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Printer, Shield, AlertTriangle } from "lucide-react";
import ReceptionLayout from "./ReceptionLayout";
import VisitorBadgeManager from "./components/VisitorBadgeManager";

const BadgeManagementPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const badgeStats = [
    { label: "Total Badges", value: 150, icon: Shield, color: "text-blue-600" },
    { label: "Active Badges", value: 28, icon: Shield, color: "text-green-600" },
    { label: "Available Badges", value: 122, icon: Shield, color: "text-gray-600" },
    { label: "Maintenance Required", value: 3, icon: AlertTriangle, color: "text-yellow-600" }
  ];

  return (
    <ReceptionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Badge Management</h1>
          <div className="flex gap-2">
            <Button variant="outline">
              <Printer className="h-4 w-4 mr-2" />
              Print Badges
            </Button>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Badge
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {badgeStats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.label}
                    </p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                  <stat.icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Badge Configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Badge Templates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                  <h4 className="font-medium">Standard Visitor</h4>
                  <p className="text-sm text-muted-foreground">Basic visitor badge template</p>
                </div>
                <div className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                  <h4 className="font-medium">VIP Guest</h4>
                  <p className="text-sm text-muted-foreground">Enhanced security badge</p>
                </div>
                <div className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                  <h4 className="font-medium">Contractor</h4>
                  <p className="text-sm text-muted-foreground">Long-term access badge</p>
                </div>
              </div>
              <Button className="w-full" variant="outline">
                Manage Templates
              </Button>
            </CardContent>
          </Card>

          <div className="lg:col-span-2">
            <VisitorBadgeManager />
          </div>
        </div>

        {/* Badge Audit Trail */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Badge Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { action: "Badge Issued", user: "John Smith", badge: "V-001", time: "2 minutes ago" },
                { action: "Badge Returned", user: "Jane Doe", badge: "V-002", time: "15 minutes ago" },
                { action: "Badge Printed", user: "Mike Johnson", badge: "V-003", time: "1 hour ago" },
                { action: "Badge Activated", user: "Sarah Wilson", badge: "V-004", time: "2 hours ago" }
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <div>
                      <p className="font-medium">{activity.action}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.user} • Badge {activity.badge}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </ReceptionLayout>
  );
};

export default BadgeManagementPage;