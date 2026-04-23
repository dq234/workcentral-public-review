import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Type, 
  Image, 
  Square, 
  Circle, 
  Play, 
  Minus, 
  Grid3X3, 
  Columns, 
  MousePointer,
  Heading1,
  FileText,
  Container,
  Layout,
  Star
} from 'lucide-react';
import { ElementTemplate, ElementType } from '../../types/visual-editor';

interface ElementToolboxProps {
  onElementDrag: (elementType: ElementType, template: Partial<ElementTemplate>) => void;
}

const ElementToolbox: React.FC<ElementToolboxProps> = ({ onElementDrag }) => {
  const basicElements: ElementTemplate[] = [
    {
      id: 'text',
      name: 'Text',
      category: 'basic',
      icon: Type,
      preview: 'Aa',
      defaultData: {
        type: 'text',
        data: { content: 'Edit this text' },
        styles: {
          fontSize: '16px',
          color: '#000000',
          fontFamily: 'Inter, sans-serif'
        }
      }
    },
    {
      id: 'heading',
      name: 'Heading',
      category: 'basic',
      icon: Heading1,
      preview: 'H1',
      defaultData: {
        type: 'heading',
        data: { content: 'Your Heading Here', level: 'h1' },
        styles: {
          fontSize: '32px',
          fontWeight: '700',
          color: '#000000',
          fontFamily: 'Inter, sans-serif'
        }
      }
    },
    {
      id: 'button',
      name: 'Button',
      category: 'basic',
      icon: Square,
      preview: 'BTN',
      defaultData: {
        type: 'button',
        data: { content: 'Click Me', href: '#' },
        styles: {
          backgroundColor: '#3b82f6',
          color: '#ffffff',
          padding: '12px 24px',
          borderRadius: '6px',
          border: 'none',
          cursor: 'pointer',
          fontSize: '16px',
          fontWeight: '500'
        }
      }
    },
    {
      id: 'image',
      name: 'Image',
      category: 'basic',
      icon: Image,
      preview: '🖼️',
      defaultData: {
        type: 'image',
        data: { 
          src: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=400&q=80',
          alt: 'Placeholder image'
        },
        styles: {
          width: '300px',
          height: '200px',
          objectFit: 'cover',
          borderRadius: '8px'
        }
      }
    },
    {
      id: 'divider',
      name: 'Divider',
      category: 'basic',
      icon: Minus,
      preview: '—',
      defaultData: {
        type: 'divider',
        data: {},
        styles: {
          width: '100%',
          height: '1px',
          backgroundColor: '#e5e7eb',
          margin: '20px 0'
        }
      }
    },
    {
      id: 'spacer',
      name: 'Spacer',
      category: 'basic',
      icon: Circle,
      preview: '○',
      defaultData: {
        type: 'spacer',
        data: {},
        styles: {
          width: '100%',
          height: '40px'
        }
      }
    }
  ];

  const layoutElements: ElementTemplate[] = [
    {
      id: 'container',
      name: 'Container',
      category: 'layout',
      icon: Container,
      preview: '□',
      defaultData: {
        type: 'container',
        data: {},
        styles: {
          width: '100%',
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '20px',
          backgroundColor: 'transparent'
        }
      }
    },
    {
      id: 'section',
      name: 'Section',
      category: 'layout',
      icon: Square,
      preview: '▢',
      defaultData: {
        type: 'section',
        data: {},
        styles: {
          width: '100%',
          padding: '60px 20px',
          backgroundColor: '#ffffff'
        }
      }
    },
    {
      id: 'columns',
      name: 'Columns',
      category: 'layout',
      icon: Columns,
      preview: '||',
      defaultData: {
        type: 'columns',
        data: { columns: 2 },
        styles: {
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '20px',
          width: '100%'
        }
      }
    },
    {
      id: 'grid',
      name: 'Grid',
      category: 'layout',
      icon: Grid3X3,
      preview: '#',
      defaultData: {
        type: 'grid',
        data: { rows: 2, columns: 2 },
        styles: {
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: '20px',
          width: '100%',
          minHeight: '300px'
        }
      }
    }
  ];

  const advancedElements: ElementTemplate[] = [
    {
      id: 'hero',
      name: 'Hero Section',
      category: 'advanced',
      icon: Layout,
      preview: 'HERO',
      defaultData: {
        type: 'hero',
        data: {
          title: 'Your Amazing Headline',
          subtitle: 'A compelling subtitle that explains your value proposition',
          buttonText: 'Get Started',
          buttonHref: '#',
          backgroundImage: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80'
        },
        styles: {
          minHeight: '500px',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          color: '#ffffff'
        }
      }
    },
    {
      id: 'card',
      name: 'Card',
      category: 'advanced',
      icon: FileText,
      preview: 'CARD',
      defaultData: {
        type: 'card',
        data: {
          title: 'Card Title',
          content: 'This is the card content. Add your description here.',
          image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80'
        },
        styles: {
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          padding: '24px',
          maxWidth: '350px'
        }
      }
    },
    {
      id: 'video',
      name: 'Video',
      category: 'advanced',
      icon: Play,
      preview: '▶️',
      defaultData: {
        type: 'video',
        data: {
          src: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          title: 'Video Player'
        },
        styles: {
          width: '100%',
          height: '315px',
          borderRadius: '8px'
        }
      }
    }
  ];

  const handleDragStart = (e: React.DragEvent, template: ElementTemplate) => {
    e.dataTransfer.setData('application/json', JSON.stringify(template));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const ElementItem: React.FC<{ template: ElementTemplate }> = ({ template }) => (
    <div
      draggable
      onDragStart={(e) => handleDragStart(e, template)}
      className="group flex flex-col items-center gap-2 p-3 rounded-lg border-2 border-dashed border-transparent hover:border-primary/50 hover:bg-accent/50 cursor-grab active:cursor-grabbing transition-all"
    >
      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
        <template.icon size={20} />
      </div>
      <span className="text-xs font-medium text-center">{template.name}</span>
    </div>
  );

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <MousePointer className="h-4 w-4" />
          Elements
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic" className="text-xs">Basic</TabsTrigger>
            <TabsTrigger value="layout" className="text-xs">Layout</TabsTrigger>
            <TabsTrigger value="advanced" className="text-xs">Advanced</TabsTrigger>
          </TabsList>
          
          <ScrollArea className="h-[500px]">
            <TabsContent value="basic" className="p-4 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {basicElements.map((template) => (
                  <ElementItem key={template.id} template={template} />
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="layout" className="p-4 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {layoutElements.map((template) => (
                  <ElementItem key={template.id} template={template} />
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="advanced" className="p-4 space-y-2">
              <div className="grid grid-cols-1 gap-2">
                {advancedElements.map((template) => (
                  <ElementItem key={template.id} template={template} />
                ))}
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ElementToolbox;