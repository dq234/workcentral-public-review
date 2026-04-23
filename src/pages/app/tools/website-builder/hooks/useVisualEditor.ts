import { useState, useCallback, useRef, useEffect } from 'react';
import { VisualElement, CanvasSettings, HistoryState } from '../types/visual-editor';
import { generateId } from '../utils/editor-utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface UseVisualEditorOptions {
  websiteId?: string;
  pageId?: string;
}

export const useVisualEditor = (options: UseVisualEditorOptions = {}) => {
  const [elements, setElements] = useState<VisualElement[]>([]);
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
  const [canvasSettings, setCanvasSettings] = useState<CanvasSettings>({
    width: 1200,
    height: 800,
    zoom: 1,
    showGrid: false,
    showGuides: true,
    snapToGrid: false,
    gridSize: 20
  });
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [activeBreakpoint, setActiveBreakpoint] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const saveTimeoutRef = useRef<NodeJS.Timeout>();

  // Auto-save functionality
  const saveElements = useCallback(async (elementsToSave: VisualElement[]) => {
    if (!options.pageId || !options.websiteId) return;

    try {
      const { error } = await supabase
        .from('website_pages')
        .update({
          page_data: { elements: elementsToSave } as any,
          updated_at: new Date().toISOString()
        })
        .eq('id', options.pageId);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to save elements:', error);
      toast.error('Failed to save changes');
    }
  }, [options.pageId, options.websiteId]);

  // Debounced save
  const debouncedSave = useCallback((elementsToSave: VisualElement[]) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      saveElements(elementsToSave);
    }, 1000);
  }, [saveElements]);

  // Load elements from database
  const loadElements = useCallback(async () => {
    if (!options.pageId) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('website_pages')
        .select('page_data')
        .eq('id', options.pageId)
        .single();

      if (error) throw error;

      if (data?.page_data && typeof data.page_data === 'object' && 'elements' in data.page_data) {
        setElements((data.page_data as any).elements);
      }
    } catch (error) {
      console.error('Failed to load elements:', error);
      toast.error('Failed to load page elements');
    } finally {
      setIsLoading(false);
    }
  }, [options.pageId]);

  // Add to history
  const addToHistory = useCallback((elements: VisualElement[], description: string) => {
    const newHistoryState: HistoryState = {
      elements: JSON.parse(JSON.stringify(elements)),
      selectedElementIds: [...selectedElementIds],
      timestamp: Date.now(),
      description
    };

    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(newHistoryState);
      return newHistory.slice(-50); // Keep only last 50 states
    });
    
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [selectedElementIds, historyIndex]);

  // Update elements with history
  const updateElements = useCallback((newElements: VisualElement[], description = 'Update elements') => {
    setElements(newElements);
    addToHistory(newElements, description);
    debouncedSave(newElements);
  }, [addToHistory, debouncedSave]);

  // Add element
  const addElement = useCallback((element: Omit<VisualElement, 'id' | 'sortOrder'>) => {
    const newElement: VisualElement = {
      ...element,
      id: generateId(),
      sortOrder: elements.length
    };
    
    const newElements = [...elements, newElement];
    updateElements(newElements, `Add ${element.type} element`);
    setSelectedElementIds([newElement.id]);
  }, [elements, updateElements]);

  // Update element
  const updateElement = useCallback((elementId: string, updates: Partial<VisualElement>) => {
    const newElements = elements.map(el =>
      el.id === elementId ? { ...el, ...updates } : el
    );
    updateElements(newElements, `Update ${updates.type || 'element'}`);
  }, [elements, updateElements]);

  // Delete elements
  const deleteElements = useCallback((elementIds: string[]) => {
    const newElements = elements.filter(el => !elementIds.includes(el.id));
    updateElements(newElements, `Delete ${elementIds.length} element(s)`);
    setSelectedElementIds([]);
  }, [elements, updateElements]);

  // Duplicate elements
  const duplicateElements = useCallback((elementIds: string[]) => {
    const elementsToDuplicate = elements.filter(el => elementIds.includes(el.id));
    const duplicatedElements = elementsToDuplicate.map(el => ({
      ...el,
      id: generateId(),
      position: {
        ...el.position,
        x: el.position.x + 20,
        y: el.position.y + 20
      },
      sortOrder: elements.length + elementsToDuplicate.indexOf(el)
    }));

    const newElements = [...elements, ...duplicatedElements];
    updateElements(newElements, `Duplicate ${elementIds.length} element(s)`);
    setSelectedElementIds(duplicatedElements.map(el => el.id));
  }, [elements, updateElements]);

  // Undo
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const previousState = history[historyIndex - 1];
      setElements(previousState.elements);
      setSelectedElementIds(previousState.selectedElementIds);
      setHistoryIndex(historyIndex - 1);
      debouncedSave(previousState.elements);
    }
  }, [history, historyIndex, debouncedSave]);

  // Redo
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setElements(nextState.elements);
      setSelectedElementIds(nextState.selectedElementIds);
      setHistoryIndex(historyIndex + 1);
      debouncedSave(nextState.elements);
    }
  }, [history, historyIndex, debouncedSave]);

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedElementIds([]);
  }, []);

  // Select all
  const selectAll = useCallback(() => {
    setSelectedElementIds(elements.map(el => el.id));
  }, [elements]);

  // Get selected elements
  const selectedElements = elements.filter(el => selectedElementIds.includes(el.id));

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target !== document.body) return;

      const isCtrlOrCmd = e.ctrlKey || e.metaKey;

      if (isCtrlOrCmd) {
        switch (e.key.toLowerCase()) {
          case 'z':
            e.preventDefault();
            if (e.shiftKey) {
              redo();
            } else {
              undo();
            }
            break;
          case 'y':
            e.preventDefault();
            redo();
            break;
          case 'a':
            e.preventDefault();
            selectAll();
            break;
          case 'd':
            if (selectedElementIds.length > 0) {
              e.preventDefault();
              duplicateElements(selectedElementIds);
            }
            break;
        }
      } else {
        switch (e.key) {
          case 'Delete':
          case 'Backspace':
            if (selectedElementIds.length > 0) {
              e.preventDefault();
              deleteElements(selectedElementIds);
            }
            break;
          case 'Escape':
            clearSelection();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementIds, undo, redo, selectAll, duplicateElements, deleteElements, clearSelection]);

  // Load elements on mount
  useEffect(() => {
    loadElements();
  }, [loadElements]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    // State
    elements,
    selectedElementIds,
    selectedElements,
    canvasSettings,
    history,
    historyIndex,
    isLoading,
    activeBreakpoint,

    // Actions
    setElements: updateElements,
    setSelectedElementIds,
    setCanvasSettings,
    addElement,
    updateElement,
    deleteElements,
    duplicateElements,
    undo,
    redo,
    clearSelection,
    selectAll,
    loadElements,
    saveElements,
    setActiveBreakpoint,

    // Computed
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    hasSelection: selectedElementIds.length > 0
  };
};