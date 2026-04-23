
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  FileText, 
  Users, 
  Globe, 
  Calendar,
  Plus,
  ArrowRight,
  Phone,
  Mail,
  CreditCard
} from 'lucide-react';

const ServiceQuickActions: React.FC = () => {
  const navigate = useNavigate();

  const quickActions = [
    {
      title: "Start Business Registration",
      description: "Register your LLC or Corporation",
      icon: <FileText className="h-5 w-5" />,
      action: () => navigate('/business-setup'),
      color: "bg-blue-500",
      category: "Business Setup"
    },
    {
      title: "Get Virtual Office",
      description: "Professional address & mail handling",
      icon: <Building2 className="h-5 w-5" />,
      action: () => navigate('/virtual-office'),
      color: "bg-green-500",
      category: "Virtual Office"
    },
    {
      title: "Book Meeting Room",
      description: "Reserve a space for your meeting",
      icon: <Calendar className="h-5 w-5" />,
      action: () => navigate('/app/meeting-rooms'),
      color: "bg-purple-500",
      category: "Physical Office"
    },
    {
      title: "Access Digital Tools",
      description: "CRM, accounting & project management",
      icon: <Globe className="h-5 w-5" />,
      action: () => navigate('/app/digital-tools'),
      color: "bg-orange-500",
      category: "Digital Tools"
    },
    {
      title: "Find Talent",
      description: "Post jobs & hire candidates",
      icon: <Users className="h-5 w-5" />,
      action: () => navigate('/app/recruitment'),
      color: "bg-indigo-500",
      category: "Recruitment"
    },
    {
      title: "Book Training",
      description: "Professional development courses",
      icon: <Users className="h-5 w-5" />,
      action: () => navigate('/app/training'),
      color: "bg-teal-500",
      category: "Training"
    }
  ];

  const urgentActions = [
    {
      title: "Complete Business Setup",
      description: "2 steps remaining",
      icon: <FileText className="h-4 w-4" />,
      action: () => navigate('/business-setup'),
      urgency: "high"
    },
    {
      title: "Payment Due",
      description: "Virtual Office - $250",
      icon: <CreditCard className="h-4 w-4" />,
      action: () => navigate('/app/billing'),
      urgency: "medium"
    },
    {
      title: "Mail Waiting",
      description: "3 items in your virtual mailbox",
      icon: <Mail className="h-4 w-4" />,
      action: () => navigate('/app/virtual-office'),
      urgency: "low"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Urgent Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            Action Required
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {urgentActions.map((action, index) => (
              <div 
                key={index} 
                className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={action.action}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    action.urgency === 'high' ? 'bg-red-100 text-red-600' :
                    action.urgency === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    {action.icon}
                  </div>
                  <div>
                    <p className="font-medium">{action.title}</p>
                    <p className="text-sm text-muted-foreground">{action.description}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <div
                key={index}
                className="group relative overflow-hidden rounded-lg border p-4 hover:shadow-md transition-all cursor-pointer"
                onClick={action.action}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${action.color} text-white`}>
                    {action.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-sm">{action.title}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {action.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{action.description}</p>
                  </div>
                </div>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Contact */}
      <Card>
        <CardHeader>
          <CardTitle>Need Help?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button variant="outline" className="justify-start h-auto p-4">
              <Phone className="h-4 w-4 mr-2" />
              <div className="text-left">
                <p className="font-medium">Call Support</p>
                <p className="text-xs text-muted-foreground">+234 700 WORKCENTRAL</p>
              </div>
            </Button>
            <Button variant="outline" className="justify-start h-auto p-4">
              <Mail className="h-4 w-4 mr-2" />
              <div className="text-left">
                <p className="font-medium">Email Support</p>
                <p className="text-xs text-muted-foreground">support@workcentral.ng</p>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ServiceQuickActions;
