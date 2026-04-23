import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Users, Mail, Upload, Download } from "lucide-react";
import { useEmailMarketing, EmailList, EmailSubscriber } from '@/hooks/useEmailMarketing';

const EmailListManager: React.FC = () => {
  const { emailLists, createEmailList, addSubscribers, getSubscribers } = useEmailMarketing();
  const [isCreateListOpen, setIsCreateListOpen] = useState(false);
  const [isAddSubscribersOpen, setIsAddSubscribersOpen] = useState(false);
  const [selectedList, setSelectedList] = useState<EmailList | null>(null);
  const [subscribers, setSubscribers] = useState<EmailSubscriber[]>([]);
  
  // Form states
  const [listName, setListName] = useState('');
  const [listDescription, setListDescription] = useState('');
  const [subscriberEmails, setSubscriberEmails] = useState('');

  const handleCreateList = async () => {
    if (!listName.trim()) return;

    try {
      await createEmailList({
        name: listName,
        description: listDescription
      });
      
      setListName('');
      setListDescription('');
      setIsCreateListOpen(false);
    } catch (error) {
      console.error('Error creating list:', error);
    }
  };

  const handleAddSubscribers = async () => {
    if (!selectedList || !subscriberEmails.trim()) return;

    const emails = subscriberEmails
      .split('\n')
      .map(line => line.trim())
      .filter(line => line && line.includes('@'));

    const subscribers = emails.map(email => ({
      email,
      first_name: '',
      last_name: ''
    }));

    try {
      await addSubscribers(selectedList.id, subscribers);
      setSubscriberEmails('');
      setIsAddSubscribersOpen(false);
    } catch (error) {
      console.error('Error adding subscribers:', error);
    }
  };

  const handleViewSubscribers = async (list: EmailList) => {
    setSelectedList(list);
    const subs = await getSubscribers(list.id);
    setSubscribers(subs || []);
  };

  const exportSubscribers = () => {
    if (!subscribers.length) return;

    const csv = [
      'Email,First Name,Last Name,Status,Subscribed At',
      ...subscribers.map(sub => 
        `${sub.email},${sub.first_name || ''},${sub.last_name || ''},${sub.status},${sub.subscribed_at}`
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedList?.name || 'subscribers'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Email Lists</h3>
          <p className="text-muted-foreground">Manage your email subscriber lists</p>
        </div>
        <Button onClick={() => setIsCreateListOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create List
        </Button>
      </div>

      {/* Email Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {emailLists.map((list) => (
          <Card key={list.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">{list.name}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {list.description && (
                <p className="text-sm text-muted-foreground">{list.description}</p>
              )}
              
              <div className="flex items-center justify-between">
                <Badge variant="secondary">
                  {list.subscriber_count} subscribers
                </Badge>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewSubscribers(list)}
                  >
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedList(list);
                      setIsAddSubscribersOpen(true);
                    }}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Subscribers View */}
      {selectedList && subscribers.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>{selectedList.name} Subscribers</CardTitle>
                <p className="text-muted-foreground">{subscribers.length} total subscribers</p>
              </div>
              <Button variant="outline" onClick={exportSubscribers}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Subscribed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscribers.map((subscriber) => (
                  <TableRow key={subscriber.id}>
                    <TableCell>{subscriber.email}</TableCell>
                    <TableCell>
                      {subscriber.first_name || subscriber.last_name 
                        ? `${subscriber.first_name} ${subscriber.last_name}`.trim()
                        : '-'
                      }
                    </TableCell>
                    <TableCell>
                      <Badge variant={subscriber.status === 'active' ? 'default' : 'destructive'}>
                        {subscriber.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(subscriber.subscribed_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Create List Dialog */}
      <Dialog open={isCreateListOpen} onOpenChange={setIsCreateListOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Email List</DialogTitle>
            <DialogDescription>
              Create a new email list to organize your subscribers.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="listName">List Name</Label>
              <Input
                id="listName"
                value={listName}
                onChange={(e) => setListName(e.target.value)}
                placeholder="Newsletter Subscribers"
              />
            </div>
            <div>
              <Label htmlFor="listDescription">Description (Optional)</Label>
              <Textarea
                id="listDescription"
                value={listDescription}
                onChange={(e) => setListDescription(e.target.value)}
                placeholder="Description of this email list..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateListOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateList}>
              Create List
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Subscribers Dialog */}
      <Dialog open={isAddSubscribersOpen} onOpenChange={setIsAddSubscribersOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Subscribers</DialogTitle>
            <DialogDescription>
              Add subscribers to {selectedList?.name}. Enter one email per line.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="subscriberEmails">Email Addresses</Label>
              <Textarea
                id="subscriberEmails"
                value={subscriberEmails}
                onChange={(e) => setSubscriberEmails(e.target.value)}
                placeholder="user1@example.com&#10;user2@example.com&#10;user3@example.com"
                rows={10}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter one email address per line
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddSubscribersOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddSubscribers}>
              Add Subscribers
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EmailListManager;