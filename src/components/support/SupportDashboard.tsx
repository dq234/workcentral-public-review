import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Users, BookOpen, FileText, Clock, AlertCircle } from 'lucide-react';
import { useHelpdeskTickets, useKnowledgeBase } from '@/hooks/useSupport';
import { useAuth } from '@/hooks/useAuth';

const SupportDashboard: React.FC = () => {
  const { user } = useAuth();
  const { data: tickets, loading: ticketsLoading } = useHelpdeskTickets();
  const { articles, loading: articlesLoading } = useKnowledgeBase();

  const openTickets = tickets.filter(ticket => ticket.status === 'open').length;
  const pendingTickets = tickets.filter(ticket => ticket.status === 'pending').length;
  const popularArticles = articles.slice(0, 3);

  const supportMetrics = [
    {
      title: 'Open Tickets',
      value: openTickets.toString(),
      icon: <AlertCircle className="h-5 w-5 text-red-600" />,
      description: 'Active support requests'
    },
    {
      title: 'Pending Tickets',
      value: pendingTickets.toString(),
      icon: <Clock className="h-5 w-5 text-yellow-600" />,
      description: 'Awaiting response'
    },
    {
      title: 'Knowledge Base',
      value: articles.length.toString(),
      icon: <BookOpen className="h-5 w-5 text-blue-600" />,
      description: 'Available articles'
    },
    {
      title: 'Total Tickets',
      value: tickets.length.toString(),
      icon: <MessageSquare className="h-5 w-5 text-green-600" />,
      description: 'All time requests'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Support Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {supportMetrics.map((metric, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
              {metric.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {metric.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions & Popular Articles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Common support tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start" variant="outline">
              <MessageSquare className="h-4 w-4 mr-2" />
              Create New Ticket
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <BookOpen className="h-4 w-4 mr-2" />
              Browse Knowledge Base
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Users className="h-4 w-4 mr-2" />
              Join Community Forum
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <FileText className="h-4 w-4 mr-2" />
              View Documentation
            </Button>
          </CardContent>
        </Card>

        {/* Popular Articles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Popular Articles
            </CardTitle>
            <CardDescription>
              Most viewed help articles this week
            </CardDescription>
          </CardHeader>
          <CardContent>
            {articlesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : popularArticles.length > 0 ? (
              <div className="space-y-3">
                {popularArticles.map((article, index) => (
                  <div key={article.id} className="border-l-4 border-primary pl-3 py-2">
                    <h4 className="font-medium text-sm line-clamp-2">{article.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      {article.views} views • General
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No articles available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Tickets */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Recent Tickets
          </CardTitle>
          <CardDescription>
            Your latest support requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          {ticketsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : tickets.length > 0 ? (
            <div className="space-y-3">
              {tickets.slice(0, 5).map((ticket) => (
                <div key={ticket.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium text-sm">{ticket.subject}</h4>
                    <p className="text-xs text-muted-foreground">
                      {ticket.status} • {ticket.priority} priority • {new Date(ticket.created_at || '').toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      ticket.status === 'open' ? 'bg-red-100 text-red-800' :
                      ticket.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {ticket.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No Support Tickets</h3>
              <p className="text-muted-foreground mb-4">You haven't created any support tickets yet.</p>
              <Button>Create Your First Ticket</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SupportDashboard;