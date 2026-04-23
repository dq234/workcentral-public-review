import React, { useState, useRef, useCallback, useEffect } from 'react';
import { VisualElement } from '../../types/visual-editor';
import { Move, Eye, EyeOff, Lock, Unlock } from 'lucide-react';

interface DraggableElementProps {
  element: VisualElement;
  isSelected: boolean;
  onUpdate: (updates: Partial<VisualElement>) => void;
  onSelect: (isMultiSelect: boolean) => void;
  canvasZoom: number;
}

// Type guard for CSS properties
const getValidCSSProperties = (styles: any): React.CSSProperties => {
  if (!styles) return {};
  
  // Filter out any non-CSS properties
  const validStyles: any = {};
  Object.keys(styles).forEach(key => {
    if (!key.startsWith('@media') && styles[key] !== undefined) {
      validStyles[key] = styles[key];
    }
  });
  
  return validStyles;
};

const DraggableElement: React.FC<DraggableElementProps> = ({
  element,
  isSelected,
  onUpdate,
  onSelect,
  canvasZoom
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ width: 0, height: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (element.isLocked) return;
    
    e.stopPropagation();
    onSelect(e.ctrlKey || e.metaKey);
    
    setIsDragging(true);
    setDragStart({
      x: e.clientX - element.position.x * canvasZoom,
      y: e.clientY - element.position.y * canvasZoom
    });
  }, [element.isLocked, element.position, canvasZoom, onSelect]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent, direction: string) => {
    if (element.isLocked) return;
    
    e.stopPropagation();
    setIsResizing(true);
    setResizeStart({
      width: element.position.width,
      height: element.position.height
    });
  }, [element.isLocked, element.position]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && !element.isLocked) {
        const newX = (e.clientX - dragStart.x) / canvasZoom;
        const newY = (e.clientY - dragStart.y) / canvasZoom;
        
        onUpdate({
          position: {
            ...element.position,
            x: Math.max(0, newX),
            y: Math.max(0, newY)
          }
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, dragStart, canvasZoom, element.position, element.isLocked, onUpdate]);

  const toggleVisibility = () => {
    onUpdate({ isVisible: !element.isVisible });
  };

  const toggleLock = () => {
    onUpdate({ isLocked: !element.isLocked });
  };

  const renderElement = () => {
    switch (element.type) {
      case 'text':
        return (
          <div
            style={getValidCSSProperties(element.styles)}
            dangerouslySetInnerHTML={{ __html: element.data.content || 'Edit this text' }}
          />
        );
      
      case 'heading':
        const HeadingTag = (element.data.level || 'h1') as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
        return React.createElement(HeadingTag, {
          style: getValidCSSProperties(element.styles)
        }, element.data.content || 'Your Heading Here');
      
      case 'button':
        return (
          <button
            style={getValidCSSProperties(element.styles)}
            onClick={(e) => e.preventDefault()}
          >
            {element.data.content || 'Button'}
          </button>
        );
      
      case 'image':
        return (
          <img
            src={element.data.src || 'https://via.placeholder.com/300x200'}
            alt={element.data.alt || 'Image'}
            style={{ ...getValidCSSProperties(element.styles), pointerEvents: 'none' }}
          />
        );
      
      case 'divider':
        return <hr style={getValidCSSProperties(element.styles)} />;
      
      case 'spacer':
        return <div style={getValidCSSProperties(element.styles)} />;
      
      case 'container':
      case 'section':
        return (
          <div style={getValidCSSProperties(element.styles)}>
            {element.children?.length === 0 && (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground border-2 border-dashed border-muted-foreground/30 rounded">
                Drop elements here
              </div>
            )}
          </div>
        );
      
      case 'hero':
        return (
          <div 
            style={{
              ...getValidCSSProperties(element.styles),
              backgroundImage: element.data.backgroundImage ? `url(${element.data.backgroundImage})` : undefined
            }}
          >
            <div className="container mx-auto px-4">
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                {element.data.title || 'Your Amazing Headline'}
              </h1>
              <p className="text-xl mb-8">
                {element.data.subtitle || 'A compelling subtitle that explains your value proposition'}
              </p>
              <button className="bg-white text-gray-900 px-8 py-3 rounded-lg font-semibold">
                {element.data.buttonText || 'Get Started'}
              </button>
            </div>
          </div>
        );
      
      case 'card':
        return (
          <div style={getValidCSSProperties(element.styles)}>
            {element.data.image && (
              <img 
                src={element.data.image} 
                alt={element.data.title}
                className="w-full h-48 object-cover rounded-t-lg"
              />
            )}
            <div className="p-6">
              <h3 className="text-xl font-semibold mb-2">
                {element.data.title || 'Card Title'}
              </h3>
              <p className="text-gray-600">
                {element.data.content || 'Card content goes here'}
              </p>
            </div>
          </div>
        );
      
      case 'video':
        return (
          <iframe
            src={element.data.src}
            title={element.data.title || 'Video'}
            style={getValidCSSProperties(element.styles)}
            frameBorder="0"
            allowFullScreen
          />
        );
      
      default:
        return (
          <div style={getValidCSSProperties(element.styles)}>
            <span className="text-muted-foreground">
              {element.type} element
            </span>
          </div>
        );
    }
  };

  if (!element.isVisible) {
    return null;
  }

  return (
    <div
      ref={elementRef}
      className={`absolute select-none group ${isDragging ? 'z-50' : isSelected ? 'z-10' : 'z-0'}`}
      style={{
        left: element.position.x,
        top: element.position.y,
        width: element.position.width,
        height: element.position.height,
        cursor: element.isLocked ? 'not-allowed' : isDragging ? 'grabbing' : 'grab'
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Selection Border */}
      {isSelected && (
        <div className="absolute inset-0 border-2 border-primary pointer-events-none">
          {/* Corner Resize Handles */}
          {!element.isLocked && (
            <>
              <div
                className="absolute -top-1 -left-1 w-3 h-3 bg-primary border border-white cursor-nw-resize"
                onMouseDown={(e) => handleResizeMouseDown(e, 'nw')}
              />
              <div
                className="absolute -top-1 -right-1 w-3 h-3 bg-primary border border-white cursor-ne-resize"
                onMouseDown={(e) => handleResizeMouseDown(e, 'ne')}
              />
              <div
                className="absolute -bottom-1 -left-1 w-3 h-3 bg-primary border border-white cursor-sw-resize"
                onMouseDown={(e) => handleResizeMouseDown(e, 'sw')}
              />
              <div
                className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary border border-white cursor-se-resize"
                onMouseDown={(e) => handleResizeMouseDown(e, 'se')}
              />
            </>
          )}
        </div>
      )}

      {/* Element Controls */}
      {isSelected && (
        <div className="absolute -top-8 left-0 flex items-center gap-1 bg-primary text-primary-foreground px-2 py-1 rounded text-xs">
          <Move className="h-3 w-3" />
          <span>{element.type}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleVisibility();
            }}
            className="ml-1 hover:bg-primary-foreground/20 p-0.5 rounded"
          >
            {element.isVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleLock();
            }}
            className="hover:bg-primary-foreground/20 p-0.5 rounded"
          >
            {element.isLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
          </button>
        </div>
      )}

      {/* Element Content */}
      <div className="w-full h-full overflow-hidden">
        {renderElement()}
      </div>
    </div>
  );
};

export default DraggableElement;