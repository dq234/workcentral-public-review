import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Search, 
  Plus, 
  Tag, 
  Calendar,
  User,
  FileText,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';

interface Memory {
  id: string;
  content: string;
  category: string;
  timestamp: Date;
  tags: string[];
  importance: 'low' | 'medium' | 'high';
}

const AIMemoryBank: React.FC = () => {
  const [memories, setMemories] = useState<Memory[]>([
    {
      id: '1',
      content: "Client prefers morning meetings, avoid scheduling after 3 PM",
      category: "preferences",
      timestamp: new Date(Date.now() - 86400000),
      tags: ["client", "scheduling"],
      importance: 'high'
    },
    {
      id: '2',
      content: "John's birthday is next week - send reminder",
      category: "personal",
      timestamp: new Date(Date.now() - 172800000),
      tags: ["birthday", "reminder"],
      importance: 'medium'
    },
    {
      id: '3',
      content: "Project deadline moved to Friday - update team",
      category: "work",
      timestamp: new Date(Date.now() - 3600000),
      tags: ["project", "deadline"],
      importance: 'high'
    }
  ]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [newMemory, setNewMemory] = useState('');

  const categories = ['all', 'work', 'personal', 'preferences', 'ideas'];

  const filteredMemories = memories.filter(memory => {
    const matchesSearch = memory.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         memory.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || memory.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addMemory = () => {
    if (!newMemory.trim()) return;

    const memory: Memory = {
      id: Date.now().toString(),
      content: newMemory,
      category: 'work',
      timestamp: new Date(),
      tags: [],
      importance: 'medium'
    };

    setMemories(prev => [memory, ...prev]);
    setNewMemory('');
    toast.success("Memory saved", {
      description: "Added to your AI memory bank"
    });
  };

  const deleteMemory = (id: string) => {
    setMemories(prev => prev.filter(m => m.id !== id));
    toast.success("Memory deleted");
  };

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'high': return 'text-red-500';
      case 'medium': return 'text-yellow-500';
      case 'low': return 'text-green-500';
      default: return 'text-muted-foreground';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'work': return FileText;
      case 'personal': return User;
      case 'preferences': return Tag;
      case 'ideas': return Brain;
      default: return FileText;
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search memories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 premium-input"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {categories.map(category => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category)}
            className="text-xs"
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Button>
        ))}
      </div>

      {/* Add New Memory */}
      <div className="flex gap-2">
        <Input
          placeholder="Add a new memory..."
          value={newMemory}
          onChange={(e) => setNewMemory(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addMemory()}
          className="premium-input"
        />
        <Button onClick={addMemory} size="sm" className="premium-button">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Memory List */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {filteredMemories.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Brain className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No memories found</p>
          </div>
        ) : (
          filteredMemories.map(memory => {
            const CategoryIcon = getCategoryIcon(memory.category);
            return (
              <Card key={memory.id} className="p-3 hover-card">
                <CardContent className="p-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2 flex-1">
                      <CategoryIcon className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground">{memory.content}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {memory.category}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {memory.timestamp.toLocaleDateString()}
                          </span>
                          <div className={`w-2 h-2 rounded-full ${getImportanceColor(memory.importance)}`} />
                        </div>
                        {memory.tags.length > 0 && (
                          <div className="flex gap-1 mt-1">
                            {memory.tags.map(tag => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMemory(memory.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Stats */}
      <div className="text-center pt-2 border-t">
        <p className="text-xs text-muted-foreground">
          {memories.length} memories • {memories.filter(m => m.importance === 'high').length} high priority
        </p>
      </div>
    </div>
  );
};

export default AIMemoryBank;