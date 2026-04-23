import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Layers, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  ChevronDown, 
  ChevronRight,
  MoreHorizontal,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  Type,
  Image,
  Square,
  Circle,
  Layout
} from 'lucide-react';
import { VisualElement } from '../../types/visual-editor';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { cloneElement } from '../../utils/editor-utils';

interface LayerManagerProps {
  elements: VisualElement[];
  selectedElementIds: string[];
  onElementsChange: (elements: VisualElement[]) => void;
  onElementSelect: (elementIds: string[]) => void;
}

const LayerManager: React.FC<LayerManagerProps> = ({
  elements,
  selectedElementIds,
  onElementsChange,
  onElementSelect
}) => {
  const [expandedElements, setExpandedElements] = useState<Set<string>>(new Set());
  const [editingElementId, setEditingElementId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const getElementIcon = (type: string) => {
    switch (type) {
      case 'text':
      case 'heading':
        return Type;
      case 'image':
        return Image;
      case 'button':
        return Square;
      case 'section':
      case 'container':
        return Layout;
      case 'hero':
        return Layout;
      default:
        return Circle;
    }
  };

  const getElementDisplayName = (element: VisualElement) => {
    if (element.data.name) return element.data.name;
    
    switch (element.type) {
      case 'text':
        return element.data.content ? `Text: ${element.data.content.substring(0, 20)}...` : 'Text';
      case 'heading':
        return element.data.content ? `${element.data.level?.toUpperCase()}: ${element.data.content.substring(0, 20)}...` : 'Heading';
      case 'button':
        return element.data.content ? `Button: ${element.data.content}` : 'Button';
      case 'image':
        return element.data.alt || 'Image';
      default:
        return element.type.charAt(0).toUpperCase() + element.type.slice(1);
    }
  };

  const handleElementClick = useCallback((elementId: string, isMultiSelect: boolean) => {
    if (isMultiSelect) {
      const newSelection = selectedElementIds.includes(elementId)
        ? selectedElementIds.filter(id => id !== elementId)
        : [...selectedElementIds, elementId];
      onElementSelect(newSelection);
    } else {
      onElementSelect([elementId]);
    }
  }, [selectedElementIds, onElementSelect]);

  const handleToggleVisibility = useCallback((elementId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedElements = elements.map(el =>
      el.id === elementId ? { ...el, isVisible: !el.isVisible } : el
    );
    onElementsChange(updatedElements);
  }, [elements, onElementsChange]);

  const handleToggleLock = useCallback((elementId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedElements = elements.map(el =>
      el.id === elementId ? { ...el, isLocked: !el.isLocked } : el
    );
    onElementsChange(updatedElements);
  }, [elements, onElementsChange]);

  const handleDuplicateElement = useCallback((elementId: string) => {
    const elementToDuplicate = elements.find(el => el.id === elementId);
    if (!elementToDuplicate) return;

    const duplicatedElement = cloneElement(elementToDuplicate);
    onElementsChange([...elements, duplicatedElement]);
  }, [elements, onElementsChange]);

  const handleDeleteElement = useCallback((elementId: string) => {
    const updatedElements = elements.filter(el => el.id !== elementId);
    onElementsChange(updatedElements);
    onElementSelect(selectedElementIds.filter(id => id !== elementId));
  }, [elements, selectedElementIds, onElementsChange, onElementSelect]);

  const handleMoveElement = useCallback((elementId: string, direction: 'up' | 'down') => {
    const currentIndex = elements.findIndex(el => el.id === elementId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= elements.length) return;

    const updatedElements = [...elements];
    [updatedElements[currentIndex], updatedElements[newIndex]] = 
    [updatedElements[newIndex], updatedElements[currentIndex]];

    // Update sort order
    updatedElements.forEach((el, index) => {
      el.sortOrder = index;
    });

    onElementsChange(updatedElements);
  }, [elements, onElementsChange]);

  const handleStartRename = (element: VisualElement) => {
    setEditingElementId(element.id);
    setEditingName(element.data.name || getElementDisplayName(element));
  };

  const handleFinishRename = (elementId: string) => {
    if (editingName.trim()) {
      const updatedElements = elements.map(el =>
        el.id === elementId 
          ? { ...el, data: { ...el.data, name: editingName.trim() } }
          : el
      );
      onElementsChange(updatedElements);
    }
    setEditingElementId(null);
    setEditingName('');
  };

  // Sort elements by sort order for display
  const sortedElements = [...elements].sort((a, b) => a.sortOrder - b.sortOrder);

  const LayerItem: React.FC<{ element: VisualElement; depth?: number }> = ({ 
    element, 
    depth = 0 
  }) => {
    const Icon = getElementIcon(element.type);
    const isSelected = selectedElementIds.includes(element.id);
    const isExpanded = expandedElements.has(element.id);
    const hasChildren = element.children && element.children.length > 0;

    return (
      <div className={`group relative ${depth > 0 ? 'ml-4' : ''}`}>
        <div
          className={`flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors ${
            isSelected 
              ? 'bg-primary text-primary-foreground' 
              : 'hover:bg-accent hover:text-accent-foreground'
          }`}
          onClick={(e) => handleElementClick(element.id, e.ctrlKey || e.metaKey)}
        >
          {/* Expand/Collapse for containers */}
          {hasChildren ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-4 w-4 p-0"
              onClick={(e) => {
                e.stopPropagation();
                setExpandedElements(prev => {
                  const next = new Set(prev);
                  if (next.has(element.id)) {
                    next.delete(element.id);
                  } else {
                    next.add(element.id);
                  }
                  return next;
                });
              }}
            >
              {isExpanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </Button>
          ) : (
            <div className="w-4" />
          )}

          {/* Element Icon */}
          <Icon className="h-4 w-4 flex-shrink-0" />

          {/* Element Name */}
          <div className="flex-1 min-w-0">
            {editingElementId === element.id ? (
              <Input
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                onBlur={() => handleFinishRename(element.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleFinishRename(element.id);
                  } else if (e.key === 'Escape') {
                    setEditingElementId(null);
                    setEditingName('');
                  }
                }}
                className="h-6 text-xs"
                autoFocus
              />
            ) : (
              <span className="text-sm truncate block">
                {getElementDisplayName(element)}
              </span>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => handleToggleVisibility(element.id, e)}
            >
              {element.isVisible ? (
                <Eye className="h-3 w-3" />
              ) : (
                <EyeOff className="h-3 w-3" />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => handleToggleLock(element.id, e)}
            >
              {element.isLocked ? (
                <Lock className="h-3 w-3" />
              ) : (
                <Unlock className="h-3 w-3" />
              )}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleStartRename(element)}>
                  <Type className="h-4 w-4 mr-2" />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDuplicateElement(element.id)}>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleMoveElement(element.id, 'up')}>
                  <ArrowUp className="h-4 w-4 mr-2" />
                  Move Up
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleMoveElement(element.id, 'down')}>
                  <ArrowDown className="h-4 w-4 mr-2" />
                  Move Down
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => handleDeleteElement(element.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Child Elements */}
        {hasChildren && isExpanded && element.children?.map(childId => {
          const childElement = elements.find(el => el.id === childId);
          return childElement ? (
            <LayerItem key={childId} element={childElement} depth={depth + 1} />
          ) : null;
        })}
      </div>
    );
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Layers className="h-4 w-4" />
          Layers
          <span className="text-xs text-muted-foreground ml-auto">
            {elements.length} elements
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[600px]">
          <div className="p-2 space-y-1">
            {sortedElements.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <Layers className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No elements yet</p>
                <p className="text-xs">Drag elements from the toolbox</p>
              </div>
            ) : (
              sortedElements
                .filter(element => !element.parentId) // Only show root elements
                .map(element => (
                  <LayerItem key={element.id} element={element} />
                ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default LayerManager;