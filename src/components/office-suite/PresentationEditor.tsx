import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Plus,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Play,
  Maximize2,
  Minimize2,
  Grid,
  Layout,
  Type,
  Image,
  Columns,
  X,
  Monitor,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SlideTemplate = 'title' | 'content' | 'two-column' | 'image' | 'blank';

interface Slide {
  id: string;
  template: SlideTemplate;
  title: string;
  subtitle: string;
  body: string;
  bodyRight: string;
  notes: string;
  bgColor: string;
}

const SLIDE_WIDTH = 1920;
const SLIDE_HEIGHT = 1080;

const TEMPLATE_OPTIONS: { id: SlideTemplate; label: string; icon: React.ElementType }[] = [
  { id: 'title', label: 'Title Slide', icon: Type },
  { id: 'content', label: 'Content', icon: Layout },
  { id: 'two-column', label: 'Two Column', icon: Columns },
  { id: 'image', label: 'Image Focus', icon: Image },
  { id: 'blank', label: 'Blank', icon: Grid },
];

const BG_COLORS = [
  'bg-background',
  'bg-primary',
  'bg-secondary',
  'bg-accent',
  'bg-muted',
];

function createSlide(template: SlideTemplate = 'content'): Slide {
  return {
    id: crypto.randomUUID(),
    template,
    title: template === 'title' ? 'Presentation Title' : 'Slide Title',
    subtitle: template === 'title' ? 'Subtitle goes here' : '',
    body: '',
    bodyRight: '',
    notes: '',
    bgColor: 'bg-background',
  };
}

function SlideCanvas({ slide, scale }: { slide: Slide; scale: number }) {
  return (
    <div
      className="absolute"
      style={{
        width: SLIDE_WIDTH,
        height: SLIDE_HEIGHT,
        left: '50%',
        top: '50%',
        marginLeft: -SLIDE_WIDTH / 2,
        marginTop: -SLIDE_HEIGHT / 2,
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
      }}
    >
      <div className={cn('w-full h-full border border-border rounded-sm p-20 flex flex-col', slide.bgColor)}>
        {slide.template === 'title' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-8">
            <h1 className="text-[96px] font-bold leading-tight text-foreground">{slide.title || 'Title'}</h1>
            <p className="text-[48px] text-muted-foreground">{slide.subtitle || 'Subtitle'}</p>
          </div>
        )}
        {slide.template === 'content' && (
          <div className="flex-1 flex flex-col gap-10">
            <h2 className="text-[72px] font-bold text-foreground">{slide.title || 'Title'}</h2>
            <p className="text-[40px] text-muted-foreground whitespace-pre-wrap flex-1">{slide.body || 'Content goes here...'}</p>
          </div>
        )}
        {slide.template === 'two-column' && (
          <div className="flex-1 flex flex-col gap-10">
            <h2 className="text-[72px] font-bold text-foreground">{slide.title || 'Title'}</h2>
            <div className="flex-1 grid grid-cols-2 gap-16">
              <p className="text-[36px] text-muted-foreground whitespace-pre-wrap">{slide.body || 'Left column'}</p>
              <p className="text-[36px] text-muted-foreground whitespace-pre-wrap">{slide.bodyRight || 'Right column'}</p>
            </div>
          </div>
        )}
        {slide.template === 'image' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-8">
            <div className="w-[1200px] h-[700px] bg-muted rounded-lg flex items-center justify-center">
              <Image className="w-32 h-32 text-muted-foreground/40" />
            </div>
            <p className="text-[36px] text-muted-foreground">{slide.title || 'Image caption'}</p>
          </div>
        )}
        {slide.template === 'blank' && (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-[36px] text-muted-foreground/40">{slide.body || ''}</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface PresentationEditorProps {
  workspace_id?: string;
}

export default function PresentationEditor({ workspace_id }: PresentationEditorProps) {
  const [slides, setSlides] = useState<Slide[]>([createSlide('title'), createSlide('content')]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showGrid, setShowGrid] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);
  const [presentTitle, setPresentTitle] = useState('Untitled Presentation');

  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasScale, setCanvasScale] = useState(0.5);

  const currentSlide = slides[currentIndex];

  // Auto-scale canvas
  useEffect(() => {
    if (!canvasRef.current || isPresenting) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        const scaleX = width / SLIDE_WIDTH;
        const scaleY = height / SLIDE_HEIGHT;
        setCanvasScale(Math.min(scaleX, scaleY) * 0.92);
      }
    });
    observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, [isPresenting]);

  // Fullscreen presenting
  useEffect(() => {
    if (!isPresenting) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPresenting(false);
      if (e.key === 'ArrowRight' || e.key === ' ') setCurrentIndex((i) => Math.min(i + 1, slides.length - 1));
      if (e.key === 'ArrowLeft') setCurrentIndex((i) => Math.max(i - 1, 0));
    };
    document.addEventListener('keydown', handleKey);
    document.documentElement.requestFullscreen?.().catch(() => {});
    return () => {
      document.removeEventListener('keydown', handleKey);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    };
  }, [isPresenting, slides.length]);

  const addSlide = (template: SlideTemplate = 'content') => {
    const newSlide = createSlide(template);
    const updated = [...slides];
    updated.splice(currentIndex + 1, 0, newSlide);
    setSlides(updated);
    setCurrentIndex(currentIndex + 1);
  };

  const deleteSlide = () => {
    if (slides.length <= 1) return;
    const updated = slides.filter((_, i) => i !== currentIndex);
    setSlides(updated);
    setCurrentIndex(Math.min(currentIndex, updated.length - 1));
  };

  const duplicateSlide = () => {
    const clone = { ...currentSlide, id: crypto.randomUUID() };
    const updated = [...slides];
    updated.splice(currentIndex + 1, 0, clone);
    setSlides(updated);
    setCurrentIndex(currentIndex + 1);
  };

  const moveSlide = (direction: 'up' | 'down') => {
    const target = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (target < 0 || target >= slides.length) return;
    const updated = [...slides];
    [updated[currentIndex], updated[target]] = [updated[target], updated[currentIndex]];
    setSlides(updated);
    setCurrentIndex(target);
  };

  const updateSlide = useCallback((field: keyof Slide, value: string) => {
    setSlides((prev) =>
      prev.map((s, i) => (i === currentIndex ? { ...s, [field]: value } : s))
    );
  }, [currentIndex]);

  // Presenting mode
  if (isPresenting) {
    return (
      <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center cursor-none"
        onClick={() => setCurrentIndex((i) => Math.min(i + 1, slides.length - 1))}
      >
        <div className="relative w-full h-full overflow-hidden">
          <SlideCanvas slide={currentSlide} scale={Math.min(window.innerWidth / SLIDE_WIDTH, window.innerHeight / SLIDE_HEIGHT)} />
        </div>
        <div className="absolute bottom-4 right-4 text-white/40 text-sm">
          {currentIndex + 1} / {slides.length} — Press Esc to exit
        </div>
      </div>
    );
  }

  // Grid view
  if (showGrid) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
          <div className="flex items-center gap-3">
            <Monitor className="h-5 w-5 text-primary" />
            <Input value={presentTitle} onChange={(e) => setPresentTitle(e.target.value)}
              className="text-lg font-semibold bg-transparent border-none h-8 w-64" />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowGrid(false)}>
              <X className="h-4 w-4 mr-1" /> Close Grid
            </Button>
          </div>
        </div>
        <ScrollArea className="flex-1 p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {slides.map((slide, index) => (
              <Card key={slide.id}
                className={cn('cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all overflow-hidden', index === currentIndex && 'ring-2 ring-primary')}
                onClick={() => { setCurrentIndex(index); setShowGrid(false); }}
              >
                <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                  <div className="absolute inset-0 overflow-hidden">
                    <SlideCanvas slide={slide} scale={0.15} />
                  </div>
                </div>
                <div className="p-2 text-center">
                  <Badge variant="secondary" className="text-xs">{index + 1}</Badge>
                </div>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <Monitor className="h-5 w-5 text-primary" />
          <Input value={presentTitle} onChange={(e) => setPresentTitle(e.target.value)}
            className="text-lg font-semibold bg-transparent border-none h-8 w-64" />
          <Badge variant="secondary">{slides.length} slides</Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => setShowGrid(true)} title="Grid view">
            <Grid className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowNotes(!showNotes)} title="Toggle notes">
            <Type className="h-4 w-4" />
          </Button>
          <Button variant="default" size="sm" onClick={() => setIsPresenting(true)}>
            <Play className="h-4 w-4 mr-1" /> Present
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar — Thumbnails */}
        <div className="w-48 border-r border-border bg-muted/30 flex flex-col">
          <ScrollArea className="flex-1 p-2">
            <div className="space-y-2">
              {slides.map((slide, index) => (
                <div key={slide.id}
                  className={cn('cursor-pointer rounded-md overflow-hidden border-2 transition-all',
                    index === currentIndex ? 'border-primary' : 'border-transparent hover:border-primary/30'
                  )}
                  onClick={() => setCurrentIndex(index)}
                >
                  <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                    <div className="absolute inset-0 overflow-hidden">
                      <SlideCanvas slide={slide} scale={0.085} />
                    </div>
                  </div>
                  <div className="text-center py-1 bg-card">
                    <span className="text-xs text-muted-foreground">{index + 1}</span>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="p-2 border-t border-border flex flex-wrap gap-1">
            {TEMPLATE_OPTIONS.map((t) => (
              <Button key={t.id} variant="ghost" size="icon" className="h-7 w-7" title={t.label}
                onClick={() => addSlide(t.id)}>
                <t.icon className="h-3.5 w-3.5" />
              </Button>
            ))}
          </div>
        </div>

        {/* Main canvas + editor */}
        <div className="flex-1 flex flex-col">
          {/* Canvas */}
          <div ref={canvasRef} className="flex-1 relative overflow-hidden bg-muted/20">
            <SlideCanvas slide={currentSlide} scale={canvasScale} />
            {/* Nav pills */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-card/80 backdrop-blur rounded-full px-3 py-1.5 shadow-sm border border-border">
              <Button variant="ghost" size="icon" className="h-6 w-6" disabled={currentIndex === 0}
                onClick={() => setCurrentIndex(currentIndex - 1)}>
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <span className="text-xs text-muted-foreground min-w-[50px] text-center">{currentIndex + 1} / {slides.length}</span>
              <Button variant="ghost" size="icon" className="h-6 w-6" disabled={currentIndex === slides.length - 1}
                onClick={() => setCurrentIndex(currentIndex + 1)}>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Editor panel */}
          <div className={cn('border-t border-border bg-card', showNotes ? 'h-72' : 'h-48')}>
            <div className="flex items-center gap-1 px-3 py-2 border-b border-border">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveSlide('up')} title="Move up">
                <ChevronUp className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveSlide('down')} title="Move down">
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={duplicateSlide} title="Duplicate">
                <Copy className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={deleteSlide} title="Delete" disabled={slides.length <= 1}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
              <div className="ml-auto flex gap-1">
                {TEMPLATE_OPTIONS.map((t) => (
                  <Button key={t.id} variant={currentSlide.template === t.id ? 'default' : 'ghost'}
                    size="icon" className="h-7 w-7" title={t.label}
                    onClick={() => updateSlide('template', t.id)}>
                    <t.icon className="h-3.5 w-3.5" />
                  </Button>
                ))}
              </div>
            </div>
            <div className="p-3 grid grid-cols-2 gap-3 overflow-auto" style={{ maxHeight: showNotes ? 220 : 120 }}>
              <div className="space-y-2">
                <Input placeholder="Slide title" value={currentSlide.title}
                  onChange={(e) => updateSlide('title', e.target.value)} className="h-8 text-sm" />
                {currentSlide.template === 'title' && (
                  <Input placeholder="Subtitle" value={currentSlide.subtitle}
                    onChange={(e) => updateSlide('subtitle', e.target.value)} className="h-8 text-sm" />
                )}
                <Textarea placeholder="Body content..." value={currentSlide.body}
                  onChange={(e) => updateSlide('body', e.target.value)} className="text-sm min-h-[60px]" rows={3} />
              </div>
              <div className="space-y-2">
                {currentSlide.template === 'two-column' && (
                  <Textarea placeholder="Right column content..." value={currentSlide.bodyRight}
                    onChange={(e) => updateSlide('bodyRight', e.target.value)} className="text-sm min-h-[60px]" rows={3} />
                )}
                {showNotes && (
                  <Textarea placeholder="Presenter notes..." value={currentSlide.notes}
                    onChange={(e) => updateSlide('notes', e.target.value)} className="text-sm min-h-[60px]" rows={3} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
