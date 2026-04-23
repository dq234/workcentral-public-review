import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { MessageCircle, Plus, Send, Smile, Paperclip, Users, Hash, Lock, Settings, Phone, Video, Search } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';
import { formatDistanceToNow } from 'date-fns';

interface ChatRoom {
  id: string;
  name: string;
  description?: string;
  type: 'direct' | 'group' | 'project' | 'announcement';
  is_private: boolean;
  project_id?: string;
  unread_count: number;
  last_message?: ChatMessage;
  members: ChatMember[];
}

interface ChatMember {
  id: string;
  user_id: string;
  role: 'owner' | 'admin' | 'member';
  is_online: boolean;
  user: {
    email: string;
    first_name?: string;
    last_name?: string;
  };
}

interface ChatMessage {
  id: string;
  content: string;
  message_type: 'text' | 'file' | 'image' | 'system' | 'voice' | 'video';
  user_id: string;
  user: {
    email: string;
    first_name?: string;
    last_name?: string;
  };
  reactions: { [key: string]: string[] };
  is_edited: boolean;
  is_pinned: boolean;
  created_at: string;
  reply_to?: ChatMessage;
}

export const EnhancedWorkspaceChat: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [message, setMessage] = useState('');
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock data - in real app, this would come from API
  const [rooms, setRooms] = useState<ChatRoom[]>([
    {
      id: '1',
      name: 'General',
      description: 'General workspace discussion',
      type: 'group',
      is_private: false,
      unread_count: 3,
      members: [
        {
          id: '1',
          user_id: '1',
          role: 'owner',
          is_online: true,
          user: { email: 'john@example.com', first_name: 'John', last_name: 'Doe' }
        }
      ],
      last_message: {
        id: '1',
        content: 'Welcome to the general channel!',
        message_type: 'text',
        user_id: '1',
        user: { email: 'john@example.com', first_name: 'John', last_name: 'Doe' },
        reactions: {},
        is_edited: false,
        is_pinned: false,
        created_at: new Date().toISOString()
      }
    },
    {
      id: '2',
      name: 'Project Alpha',
      description: 'Discussion for Project Alpha',
      type: 'project',
      is_private: false,
      project_id: 'proj-1',
      unread_count: 0,
      members: [],
      last_message: {
        id: '2',
        content: 'Project kickoff scheduled for tomorrow',
        message_type: 'text',
        user_id: '2',
        user: { email: 'jane@example.com', first_name: 'Jane', last_name: 'Smith' },
        reactions: {},
        is_edited: false,
        is_pinned: false,
        created_at: new Date(Date.now() - 3600000).toISOString()
      }
    }
  ]);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: 'Welcome to the workspace chat! 👋',
      message_type: 'text',
      user_id: '1',
      user: { email: 'john@example.com', first_name: 'John', last_name: 'Doe' },
      reactions: { '👍': ['user-2', 'user-3'] },
      is_edited: false,
      is_pinned: false,
      created_at: new Date(Date.now() - 7200000).toISOString()
    },
    {
      id: '2',
      content: 'Thanks! Excited to collaborate here.',
      message_type: 'text',
      user_id: '2',
      user: { email: 'jane@example.com', first_name: 'Jane', last_name: 'Smith' },
      reactions: {},
      is_edited: false,
      is_pinned: false,
      created_at: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: '3',
      content: 'Let me share the project files with everyone.',
      message_type: 'text',
      user_id: '1',
      user: { email: 'john@example.com', first_name: 'John', last_name: 'Doe' },
      reactions: {},
      is_edited: false,
      is_pinned: false,
      created_at: new Date(Date.now() - 1800000).toISOString()
    }
  ]);

  const [newRoom, setNewRoom] = useState({
    name: '',
    description: '',
    type: 'group',
    is_private: false
  });

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = () => {
    if (!message.trim() || !selectedRoom) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      content: message,
      message_type: 'text',
      user_id: 'current-user',
      user: { email: 'current@example.com', first_name: 'Current', last_name: 'User' },
      reactions: {},
      is_edited: false,
      is_pinned: false,
      created_at: new Date().toISOString()
    };

    setMessages([...messages, newMessage]);
    setMessage('');
  };

  const handleCreateRoom = () => {
    const room: ChatRoom = {
      id: Date.now().toString(),
      name: newRoom.name,
      description: newRoom.description,
      type: newRoom.type as any,
      is_private: newRoom.is_private,
      unread_count: 0,
      members: []
    };

    setRooms([...rooms, room]);
    setNewRoom({
      name: '',
      description: '',
      type: 'group',
      is_private: false
    });
    setShowCreateRoom(false);
  };

  const getRoomIcon = (room: ChatRoom) => {
    switch (room.type) {
      case 'direct':
        return <Users className="h-4 w-4" />;
      case 'project':
        return <Hash className="h-4 w-4 text-primary" />;
      case 'announcement':
        return <Hash className="h-4 w-4 text-secondary" />;
      default:
        return room.is_private ? <Lock className="h-4 w-4" /> : <Hash className="h-4 w-4" />;
    }
  };

  const getUserInitials = (user: { first_name?: string; last_name?: string; email: string }) => {
    if (user.first_name && user.last_name) {
      return `${user.first_name[0]}${user.last_name[0]}`;
    }
    return user.email.slice(0, 2).toUpperCase();
  };

  if (!activeWorkspace) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader className="text-center">
            <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <CardTitle>No Active Workspace</CardTitle>
            <CardDescription>
              Please select or create a workspace to access chat.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-[800px] border rounded-lg overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r bg-muted/30">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Workspace Chat</h2>
            <Dialog open={showCreateRoom} onOpenChange={setShowCreateRoom}>
              <DialogTrigger asChild>
                <Button size="sm" variant="ghost">
                  <Plus className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Room</DialogTitle>
                  <DialogDescription>
                    Create a new chat room for your workspace
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Room Name</Label>
                    <Input
                      id="name"
                      value={newRoom.name}
                      onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                      placeholder="Enter room name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={newRoom.description}
                      onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
                      placeholder="Room description"
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">Room Type</Label>
                    <Select value={newRoom.type} onValueChange={(value) => setNewRoom({ ...newRoom, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="group">Group</SelectItem>
                        <SelectItem value="project">Project</SelectItem>
                        <SelectItem value="announcement">Announcement</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateRoom(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateRoom} disabled={!newRoom.name}>
                      Create Room
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search rooms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2">
            {rooms
              .filter(room => room.name.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((room) => (
                <div
                  key={room.id}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-accent transition-colors ${
                    selectedRoom?.id === room.id ? 'bg-accent' : ''
                  }`}
                  onClick={() => setSelectedRoom(room)}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {getRoomIcon(room)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium truncate">{room.name}</h4>
                        {room.unread_count > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            {room.unread_count}
                          </Badge>
                        )}
                      </div>
                      {room.last_message && (
                        <p className="text-sm text-muted-foreground truncate">
                          {room.last_message.content}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedRoom ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b bg-background">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getRoomIcon(selectedRoom)}
                  <div>
                    <h3 className="font-semibold">{selectedRoom.name}</h3>
                    {selectedRoom.description && (
                      <p className="text-sm text-muted-foreground">{selectedRoom.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost">
                    <Phone className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Video className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div key={msg.id} className="flex items-start gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {getUserInitials(msg.user)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">
                          {msg.user.first_name && msg.user.last_name
                            ? `${msg.user.first_name} ${msg.user.last_name}`
                            : msg.user.email
                          }
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                        </span>
                        {msg.is_edited && (
                          <Badge variant="outline" className="text-xs">
                            edited
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm leading-relaxed">{msg.content}</div>
                      {Object.keys(msg.reactions).length > 0 && (
                        <div className="flex gap-1 mt-2">
                          {Object.entries(msg.reactions).map(([emoji, users]) => (
                            <Badge key={emoji} variant="outline" className="text-xs">
                              {emoji} {users.length}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t bg-background">
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <div className="flex-1 flex items-center gap-2 bg-muted rounded-lg px-3 py-2">
                  <Input
                    placeholder={`Message #${selectedRoom.name}`}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="border-0 bg-transparent focus:ring-0 focus:ring-offset-0"
                  />
                  <Button size="sm" variant="ghost">
                    <Smile className="h-4 w-4" />
                  </Button>
                </div>
                <Button onClick={handleSendMessage} disabled={!message.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Select a room to start chatting</h3>
              <p className="text-muted-foreground">
                Choose a room from the sidebar to begin your conversation
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};