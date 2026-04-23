import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Plus, 
  Send, 
  Search, 
  MoreHorizontal, 
  Users, 
  Hash,
  Lock,
  Globe,
  Settings,
  Smile,
  Paperclip,
  Mic,
  MicOff,
  Phone,
  Video,
  Star,
  Pin,
  Reply,
  Forward,
  Edit,
  Trash2,
  EyeOff,
  Bell,
  BellOff,
  UserPlus,
  CheckCheck,
  Check,
  Circle,
  AtSign,
  Bold,
  Italic,
  Code,
  Link,
  Image,
  FileText,
  Download,
  Play,
  MessageSquare,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat, useCreateChatRoom, useSendMessage } from '@/hooks/useChat';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useTeam } from '@/hooks/useTeam';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { format, isToday, isYesterday } from 'date-fns';

// Enhanced Message Component with reactions and threading
const EnhancedMessage: React.FC<{ message: any; onReply?: () => void; onReact?: (emoji: string) => void }> = ({ 
  message, 
  onReply, 
  onReact 
}) => {
  const [showActions, setShowActions] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const { user } = useAuth();

  const reactions = ['👍', '❤️', '😄', '😮', '😢', '😡'];
  const isOwn = message.user?.id === user?.id;

  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    if (isToday(date)) return format(date, 'h:mm a');
    if (isYesterday(date)) return `Yesterday ${format(date, 'h:mm a')}`;
    return format(date, 'MMM d, h:mm a');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group flex gap-3 p-3 rounded-lg hover:bg-muted/30 ${isOwn ? 'flex-row-reverse' : ''}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <Avatar className="h-10 w-10 flex-shrink-0">
        <AvatarImage src={message.user?.avatar_url} />
        <AvatarFallback>
          {message.user?.first_name?.charAt(0)}
          {message.user?.last_name?.charAt(0)}
        </AvatarFallback>
      </Avatar>
      
      <div className={`flex-1 max-w-lg ${isOwn ? 'text-right' : ''}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-sm">
            {isOwn ? 'You' : `${message.user?.first_name} ${message.user?.last_name}`}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatMessageTime(message.created_at)}
          </span>
          {message.edited && (
            <span className="text-xs text-muted-foreground">(edited)</span>
          )}
          {message.is_pinned && <Pin className="h-3 w-3 text-primary" />}
        </div>
        
        <div className={`relative bg-card border rounded-lg p-3 ${isOwn ? 'bg-primary text-primary-foreground' : ''}`}>
          {/* Message content with rich formatting */}
          <div className="text-sm whitespace-pre-wrap break-words">
            {message.content}
          </div>
          
          {/* File attachments */}
          {message.attachments?.map((file: any) => (
            <div key={file.id} className="mt-2 p-2 border rounded bg-muted/50 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="text-xs truncate">{file.name}</span>
              <Button size="sm" variant="ghost">
                <Download className="h-3 w-3" />
              </Button>
            </div>
          ))}
          
          {/* Voice messages */}
          {message.voice_url && (
            <div className="mt-2 flex items-center gap-2 p-2 bg-muted/50 rounded">
              <Button size="sm" variant="ghost">
                <Play className="h-3 w-3" />
              </Button>
              <div className="flex-1 h-1 bg-muted rounded">
                <div className="h-full w-1/3 bg-primary rounded"></div>
              </div>
              <span className="text-xs">0:15</span>
            </div>
          )}

          {/* Message status for own messages */}
          {isOwn && (
            <div className="absolute -bottom-1 -right-1">
              {message.status === 'sent' && <Check className="h-3 w-3 text-muted-foreground" />}
              {message.status === 'delivered' && <CheckCheck className="h-3 w-3 text-muted-foreground" />}
              {message.status === 'read' && <CheckCheck className="h-3 w-3 text-primary" />}
            </div>
          )}
        </div>

        {/* Reactions */}
        {message.reactions?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {message.reactions.map((reaction: any) => (
              <Button
                key={reaction.emoji}
                size="sm"
                variant="outline"
                className="h-6 px-2 text-xs"
                onClick={() => onReact?.(reaction.emoji)}
              >
                {reaction.emoji} {reaction.count}
              </Button>
            ))}
          </div>
        )}

        {/* Thread preview */}
        {message.thread_count > 0 && (
          <Button variant="ghost" size="sm" className="mt-1 text-xs text-muted-foreground">
            {message.thread_count} replies
          </Button>
        )}
      </div>

      {/* Quick actions */}
      <AnimatePresence>
        {showActions && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex gap-1"
          >
            <Button size="sm" variant="ghost" onClick={() => setShowReactions(!showReactions)}>
              <Smile className="h-3 w-3" />
            </Button>
            <Button size="sm" variant="ghost" onClick={onReply}>
              <Reply className="h-3 w-3" />
            </Button>
            {isOwn && (
              <Button size="sm" variant="ghost">
                <Edit className="h-3 w-3" />
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reaction picker */}
      {showReactions && (
        <div className="absolute z-10 bg-card border rounded-lg shadow-lg p-2 flex gap-1">
          {reactions.map(emoji => (
            <Button
              key={emoji}
              size="sm"
              variant="ghost"
              onClick={() => {
                onReact?.(emoji);
                setShowReactions(false);
              }}
            >
              {emoji}
            </Button>
          ))}
        </div>
      )}
    </motion.div>
  );
};

// Enhanced Message Input with rich features
const EnhancedMessageInput: React.FC<{
  onSend: (content: string, metadata?: any) => void;
  isRecording?: boolean;
  onStartRecording?: () => void;
  onStopRecording?: () => void;
  placeholder?: string;
}> = ({ onSend, isRecording, onStartRecording, onStopRecording, placeholder }) => {
  const [message, setMessage] = useState('');
  const [showFormatting, setShowFormatting] = useState(false);
  const [mentions, setMentions] = useState<string[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (!message.trim()) return;
    onSend(message, { mentions });
    setMessage('');
    setMentions([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const insertFormatting = (format: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = message.substring(start, end);
    
    let formattedText = '';
    switch (format) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'code':
        formattedText = `\`${selectedText}\``;
        break;
    }

    const newMessage = message.substring(0, start) + formattedText + message.substring(end);
    setMessage(newMessage);
  };

  return (
    <Card>
      <CardContent className="p-4">
        {/* Formatting toolbar */}
        {showFormatting && (
          <div className="flex gap-2 mb-2 pb-2 border-b">
            <Button size="sm" variant="ghost" onClick={() => insertFormatting('bold')}>
              <Bold className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => insertFormatting('italic')}>
              <Italic className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => insertFormatting('code')}>
              <Code className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost">
              <Link className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost">
              <AtSign className="h-4 w-4" />
            </Button>
          </div>
        )}

        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={placeholder || "Type a message..."}
              className="w-full resize-none border-0 bg-transparent focus:outline-none min-h-[40px] max-h-32"
              rows={1}
            />
          </div>
          
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowFormatting(!showFormatting)}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
            
            <Button size="sm" variant="ghost">
              <Paperclip className="h-4 w-4" />
            </Button>
            
            <Button size="sm" variant="ghost">
              <Image className="h-4 w-4" />
            </Button>
            
            <Button size="sm" variant="ghost">
              <Smile className="h-4 w-4" />
            </Button>
            
            <Button
              size="sm"
              variant={isRecording ? "destructive" : "ghost"}
              onClick={isRecording ? onStopRecording : onStartRecording}
            >
              {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            
            <Button
              size="sm"
              onClick={handleSend}
              disabled={!message.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Typing indicator */}
        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
          <div className="flex gap-1">
            <Circle className="h-2 w-2 animate-bounce" />
            <Circle className="h-2 w-2 animate-bounce" style={{ animationDelay: '0.1s' }} />
            <Circle className="h-2 w-2 animate-bounce" style={{ animationDelay: '0.2s' }} />
          </div>
          Sarah is typing...
        </div>
      </CardContent>
    </Card>
  );
};

const EnhancedChatPage: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const { data: chatRooms = [], isLoading } = useChat(activeWorkspace?.id);
  const { data: teamMembers = [] } = useTeam(activeWorkspace?.id);
  const createChatRoom = useCreateChatRoom();
  const sendMessage = useSendMessage();
  
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [isRecording, setIsRecording] = useState(false);
  const [showRoomSettings, setShowRoomSettings] = useState(false);
  const [isNewRoomDialogOpen, setIsNewRoomDialogOpen] = useState(false);
  const [newRoom, setNewRoom] = useState({
    name: '',
    description: '',
    is_private: false,
    members: [] as string[],
  });

  // Filter chat rooms based on tab and search
  const filteredRooms = chatRooms.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase());
    // Mock unread count for now - will be computed from messages
    const unreadCount = Math.floor(Math.random() * 3); // Temporary mock
    const matchesTab = activeTab === 'all' || 
      (activeTab === 'unread' && unreadCount > 0) ||
      (activeTab === 'private' && room.is_private) ||
      (activeTab === 'channels' && !room.is_private);
    return matchesSearch && matchesTab;
  });

  const handleCreateRoom = async () => {
    if (!activeWorkspace?.id || !newRoom.name.trim()) {
      toast.error('Please fill in the required fields');
      return;
    }

    try {
      await createChatRoom.mutateAsync({
        workspaceId: activeWorkspace.id,
        room: {
          ...newRoom,
          type: 'channel' as const,
        },
      });
      setIsNewRoomDialogOpen(false);
      setNewRoom({
        name: '',
        description: '',
        is_private: false,
        members: [],
      });
      toast.success('Chat room created successfully!');
    } catch (error) {
      console.error('Failed to create chat room:', error);
      toast.error('Failed to create chat room');
    }
  };

  const handleSendMessage = async (content: string, metadata?: any) => {
    if (!selectedRoom) return;

    try {
      await sendMessage.mutateAsync({
        roomId: selectedRoom.id,
        content,
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 h-[calc(100vh-8rem)]">
      <div className="flex gap-6 h-full">
        {/* Enhanced Sidebar */}
        <div className="w-80 space-y-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Team Chat
            </h1>
            <Dialog open={isNewRoomDialogOpen} onOpenChange={setIsNewRoomDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2 bg-gradient-to-r from-primary to-primary/80">
                  <Plus className="h-4 w-4" />
                  New Room
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Chat Room</DialogTitle>
                  <DialogDescription>
                    Create a new chat room for your team to collaborate.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Room Name</label>
                    <Input
                      value={newRoom.name}
                      onChange={(e) => setNewRoom(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter room name"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Input
                      value={newRoom.description}
                      onChange={(e) => setNewRoom(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Room description"
                      className="mt-1"
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="private"
                      checked={newRoom.is_private}
                      onChange={(e) => setNewRoom(prev => ({ ...prev, is_private: e.target.checked }))}
                      className="rounded"
                    />
                    <label htmlFor="private" className="text-sm font-medium">
                      Private room
                    </label>
                  </div>
                </div>
                
                <DialogFooter>
                  <Button 
                    variant="outline" 
                    onClick={() => setIsNewRoomDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreateRoom}
                    disabled={createChatRoom.isPending}
                  >
                    {createChatRoom.isPending ? 'Creating...' : 'Create Room'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search rooms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-muted"
            />
          </div>

          {/* Filter Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4 bg-muted/50">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="unread">
                Unread
                {chatRooms.filter(() => Math.random() > 0.7).length > 0 && (
                  <Badge variant="destructive" className="ml-1 px-1 text-xs">
                    {chatRooms.filter(() => Math.random() > 0.7).length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="private">Private</TabsTrigger>
              <TabsTrigger value="channels">Channels</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Room List */}
          <ScrollArea className="h-[calc(100vh-20rem)]">
            <div className="space-y-2">
              {filteredRooms.map((room) => (
                <motion.div
                  key={room.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Card 
                    className={`cursor-pointer transition-all duration-200 ${
                      selectedRoom?.id === room.id 
                        ? 'ring-2 ring-primary shadow-md bg-primary/5' 
                        : 'hover:shadow-md hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedRoom(room)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2 mb-1">
                        {room.is_private ? (
                          <Lock className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Hash className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className="font-medium truncate">{room.name}</span>
                        {((room as any).is_online) && (
                          <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                        )}
                      </div>
                      {room.description && (
                        <p className="text-sm text-muted-foreground truncate mb-2">
                          {room.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {(room as any).chat_room_members?.length || 0} members
                          </span>
                        </div>
                        {(room as any).unread_count > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            {(room as any).unread_count}
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Enhanced Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedRoom ? (
            <>
              {/* Chat Header */}
              <Card className="mb-4">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {selectedRoom.is_private ? (
                        <Lock className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <Hash className="h-5 w-5 text-muted-foreground" />
                      )}
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          {selectedRoom.name}
                          {selectedRoom.is_online && (
                            <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                          )}
                        </CardTitle>
                        {selectedRoom.description && (
                          <p className="text-sm text-muted-foreground">
                            {selectedRoom.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="gap-1">
                        <Users className="h-3 w-3" />
                        {selectedRoom.member_count || 0}
                      </Badge>
                      
                      <Button variant="ghost" size="sm">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Video className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Star className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setShowRoomSettings(true)}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Messages */}
              <Card className="flex-1 mb-4">
                <ScrollArea className="h-[calc(100vh-22rem)]">
                  <div className="p-4 space-y-2">
                    {selectedRoom.messages?.length > 0 ? (
                      selectedRoom.messages.map((message: any) => (
                        <EnhancedMessage
                          key={message.id}
                          message={message}
                          onReply={() => {}}
                          onReact={(emoji) => {}}
                        />
                      ))
                    ) : (
                      <div className="text-center text-muted-foreground py-8">
                        <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                        <h3 className="text-lg font-semibold mb-2">Start the conversation!</h3>
                        <p>Be the first to send a message in this room.</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </Card>

              {/* Enhanced Message Input */}
              <EnhancedMessageInput
                onSend={handleSendMessage}
                isRecording={isRecording}
                onStartRecording={() => setIsRecording(true)}
                onStopRecording={() => setIsRecording(false)}
                placeholder={`Message #${selectedRoom.name}`}
              />
            </>
          ) : (
            <Card className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Hash className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Welcome to Team Chat</h3>
                <p className="text-muted-foreground mb-4">
                  Select a room from the sidebar to start collaborating with your team
                </p>
                <Button onClick={() => setIsNewRoomDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Room
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedChatPage;