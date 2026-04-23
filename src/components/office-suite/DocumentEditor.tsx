import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/editor/RichTextEditor";
import { 
  Save,
  Share,
  Download,
  Users,
  MessageSquare,
  History,
  Settings,
  Eye,
  Edit3,
  MoreHorizontal,
  FileText,
  Bold,
  Italic,
  Underline,
  Link,
  List,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Image,
  Table,
  ChevronDown
} from "lucide-react";
import { Document, ActiveCollaborator, DocumentComment } from "@/types/office-suite";
import { cn } from "@/lib/utils";
import { sanitizeHtml } from "@/utils/security/htmlSanitizer";

interface DocumentEditorProps {
  document: Document;
  onSave: (content: string) => void;
  onTitleChange: (title: string) => void;
}

export const DocumentEditor = ({ document, onSave, onTitleChange }: DocumentEditorProps) => {
  const [content, setContent] = useState(document.content as string || '');
  const [title, setTitle] = useState(document.title);
  const [isEditing, setIsEditing] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [activeCollaborators, setActiveCollaborators] = useState<ActiveCollaborator[]>(
    document.collaboration_data.active_collaborators
  );
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const editorRef = useRef<HTMLDivElement>(null);

  // Auto-save functionality
  useEffect(() => {
    const timer = setTimeout(() => {
      if (content !== document.content) {
        setAutoSaveStatus('saving');
        try {
          const sanitizedContent = sanitizeHtml(content);
          onSave(sanitizedContent);
          setAutoSaveStatus('saved');
        } catch (error) {
          setAutoSaveStatus('error');
        }
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [content, document.content, onSave]);

  // Real-time collaboration updates would come from Supabase presence
  // No fake collaborator injection

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    setIsEditing(true);
  };

  const handleTitleSave = () => {
    onTitleChange(title);
  };

  const handleAddComment = () => {
    if (newComment.trim()) {
      // In a real implementation, this would add a comment to the document
      console.log('Adding comment:', newComment);
      setNewComment('');
    }
  };

  const formatText = (command: string, value?: string) => {
    // Use execCommand on the document for text formatting
    (document as any).execCommand(command, false, value);
  };

  const insertElement = (type: 'link' | 'image' | 'table') => {
    switch (type) {
      case 'link':
        const url = prompt('Enter URL:');
        if (url) formatText('createLink', url);
        break;
      case 'image':
        const imgUrl = prompt('Enter image URL:');
        if (imgUrl) formatText('insertImage', imgUrl);
        break;
      case 'table':
        const rows = prompt('Number of rows:');
        const cols = prompt('Number of columns:');
        if (rows && cols) {
          // Simple table insertion
          let tableHtml = '<table border="1"><tbody>';
          for (let i = 0; i < parseInt(rows); i++) {
            tableHtml += '<tr>';
            for (let j = 0; j < parseInt(cols); j++) {
              tableHtml += '<td>&nbsp;</td>';
            }
            tableHtml += '</tr>';
          }
          tableHtml += '</tbody></table>';
          formatText('insertHTML', tableHtml);
        }
        break;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-500 rounded">
                  <FileText className="h-4 w-4 text-white" />
                </div>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleTitleSave}
                  className="text-lg font-semibold border-none bg-transparent p-0 h-auto"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Badge variant={autoSaveStatus === 'saved' ? 'secondary' : 'outline'}>
                  {autoSaveStatus === 'saving' && 'Saving...'}
                  {autoSaveStatus === 'saved' && 'Saved'}
                  {autoSaveStatus === 'error' && 'Error saving'}
                </Badge>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Active Collaborators */}
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {activeCollaborators.slice(0, 4).map((collaborator) => (
                    <Avatar key={collaborator.user_id} className="h-8 w-8 border-2 border-background">
                      <AvatarFallback className="text-xs">
                        {collaborator.user_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                </div>
                {activeCollaborators.length > 4 && (
                  <Badge variant="secondary">+{activeCollaborators.length - 4}</Badge>
                )}
              </div>

              <Separator orientation="vertical" className="h-6" />
              
              <Button variant="outline" size="sm" onClick={() => setShowComments(!showComments)}>
                <MessageSquare className="h-4 w-4 mr-2" />
                Comments
              </Button>
              
              <Button variant="outline" size="sm">
                <History className="h-4 w-4 mr-2" />
                History
              </Button>
              
              <Button variant="outline" size="sm">
                <Share className="h-4 w-4 mr-2" />
                Share
              </Button>
              
              <Button size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-2 border-t">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => formatText('bold')}>
              <Bold className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => formatText('italic')}>
              <Italic className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => formatText('underline')}>
              <Underline className="h-4 w-4" />
            </Button>
            
            <Separator orientation="vertical" className="h-4 mx-1" />
            
            <Button variant="ghost" size="sm" onClick={() => formatText('justifyLeft')}>
              <AlignLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => formatText('justifyCenter')}>
              <AlignCenter className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => formatText('justifyRight')}>
              <AlignRight className="h-4 w-4" />
            </Button>
            
            <Separator orientation="vertical" className="h-4 mx-1" />
            
            <Button variant="ghost" size="sm" onClick={() => formatText('insertUnorderedList')}>
              <List className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertElement('link')}>
              <Link className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertElement('image')}>
              <Image className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => insertElement('table')}>
              <Table className="h-4 w-4" />
            </Button>
            
            <div className="ml-auto flex items-center gap-2">
              <select className="bg-background border rounded px-2 py-1 text-sm">
                <option>Normal text</option>
                <option>Heading 1</option>
                <option>Heading 2</option>
                <option>Heading 3</option>
              </select>
              
              <select className="bg-background border rounded px-2 py-1 text-sm">
                <option>Arial</option>
                <option>Times New Roman</option>
                <option>Helvetica</option>
                <option>Georgia</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Editor */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 p-6 overflow-auto">
            <div className="max-w-4xl mx-auto">
              <div 
                ref={editorRef}
                className="min-h-[600px] p-8 bg-white border rounded-lg shadow-sm prose max-w-none"
                style={{ 
                  minHeight: 'calc(100vh - 200px)',
                  fontFamily: 'Georgia, serif',
                  fontSize: '14px',
                  lineHeight: '1.6'
                }}
              >
                <RichTextEditor
                  content={content}
                  onChange={handleContentChange}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Comments Sidebar */}
        {showComments && (
          <div className="w-80 border-l bg-card">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Comments</h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <Textarea
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="min-h-[80px]"
                />
                <Button size="sm" onClick={handleAddComment} disabled={!newComment.trim()}>
                  Add Comment
                </Button>
              </div>
              
              {document.collaboration_data.comments.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No comments yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {document.collaboration_data.comments.map((comment) => (
                    <div key={comment.id} className="border rounded p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">
                            {comment.user_name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{comment.user_name}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(comment.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm">{comment.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};