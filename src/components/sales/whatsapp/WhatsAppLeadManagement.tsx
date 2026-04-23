import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Phone, MessageCircle, TrendingUp, Filter, Search, Users } from "lucide-react";
import { useWhatsAppSales } from "@/hooks/sales/useWhatsAppSales";

const WhatsAppLeadManagement: React.FC = () => {
  const { conversations, escalateToHuman, updateSalesStage } = useWhatsAppSales();
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [scoreFilter, setScoreFilter] = useState('all');

  const getStageBadgeColor = (stage: string) => {
    switch (stage) {
      case 'discovery': return 'default';
      case 'presentation': return 'secondary';
      case 'objection_handling': return 'outline';
      case 'closing': return 'destructive';
      case 'follow_up': return 'outline';
      default: return 'secondary';
    }
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return 'default';
    if (score >= 60) return 'secondary';
    return 'outline';
  };

  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.phoneNumber.includes(searchTerm) || 
                         conv.lastMessage.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = stageFilter === 'all' || conv.salesStage === stageFilter;
    const matchesScore = scoreFilter === 'all' || 
                        (scoreFilter === 'high' && conv.leadScore >= 80) ||
                        (scoreFilter === 'medium' && conv.leadScore >= 60 && conv.leadScore < 80) ||
                        (scoreFilter === 'low' && conv.leadScore < 60);
    
    return matchesSearch && matchesStage && matchesScore;
  });

  const handleStageUpdate = async (conversationId: string, newStage: string) => {
    await updateSalesStage(conversationId, newStage);
  };

  const handleEscalation = async (conversationId: string) => {
    await escalateToHuman(conversationId, 'Manual escalation from lead management');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6" />
            WhatsApp Lead Management
          </h2>
          <p className="text-muted-foreground">
            Manage and nurture WhatsApp leads through the sales pipeline
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search phone or message..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Sales Stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stages</SelectItem>
                <SelectItem value="discovery">Discovery</SelectItem>
                <SelectItem value="presentation">Presentation</SelectItem>
                <SelectItem value="objection_handling">Objection Handling</SelectItem>
                <SelectItem value="closing">Closing</SelectItem>
                <SelectItem value="follow_up">Follow Up</SelectItem>
              </SelectContent>
            </Select>
            <Select value={scoreFilter} onValueChange={setScoreFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Lead Score" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Scores</SelectItem>
                <SelectItem value="high">High (80+)</SelectItem>
                <SelectItem value="medium">Medium (60-79)</SelectItem>
                <SelectItem value="low">Low (&lt;60)</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => {
              setSearchTerm('');
              setStageFilter('all');
              setScoreFilter('all');
            }}>
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Leads Table */}
      <Card>
        <CardHeader>
          <CardTitle>Active Leads ({filteredConversations.length})</CardTitle>
          <CardDescription>
            WhatsApp conversations with lead scoring and sales stage tracking
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contact</TableHead>
                <TableHead>Last Message</TableHead>
                <TableHead>Sales Stage</TableHead>
                <TableHead>Lead Score</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredConversations.length > 0 ? (
                filteredConversations.map((conversation) => (
                  <TableRow key={conversation.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <Phone className="h-4 w-4 text-primary" />
                        </div>
                        <span className="font-medium">{conversation.phoneNumber}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <p className="truncate">{conversation.lastMessage}</p>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={conversation.salesStage}
                        onValueChange={(value) => handleStageUpdate(conversation.id, value)}
                      >
                        <SelectTrigger className="w-auto">
                          <SelectValue>
                            <Badge variant={getStageBadgeColor(conversation.salesStage)}>
                              {conversation.salesStage}
                            </Badge>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="discovery">Discovery</SelectItem>
                          <SelectItem value="presentation">Presentation</SelectItem>
                          <SelectItem value="objection_handling">Objection Handling</SelectItem>
                          <SelectItem value="closing">Closing</SelectItem>
                          <SelectItem value="follow_up">Follow Up</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={getScoreBadgeColor(conversation.leadScore)}>
                          {conversation.leadScore}
                        </Badge>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {new Date(conversation.created_at).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEscalation(conversation.id)}
                        >
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Chat
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleEscalation(conversation.id)}
                        >
                          Escalate
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="text-muted-foreground">
                      No leads found matching your filters
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default WhatsAppLeadManagement;