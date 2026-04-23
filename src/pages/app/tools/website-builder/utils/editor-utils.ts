import { VisualElement, ElementStyles } from '../types/visual-editor';

export const generateId = (): string => {
  return `element_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const cloneElement = (element: VisualElement): VisualElement => {
  return {
    ...element,
    id: generateId(),
    position: {
      ...element.position,
      x: element.position.x + 20,
      y: element.position.y + 20
    }
  };
};

export const getElementBounds = (elements: VisualElement[]): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
} => {
  if (elements.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  elements.forEach(element => {
    const { x, y, width, height } = element.position;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + width);
    maxY = Math.max(maxY, y + height);
  });

  return { minX, minY, maxX, maxY };
};

export const alignElements = (
  elements: VisualElement[],
  selectedIds: string[],
  alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom'
): VisualElement[] => {
  const selectedElements = elements.filter(el => selectedIds.includes(el.id));
  if (selectedElements.length < 2) return elements;

  const bounds = getElementBounds(selectedElements);
  
  return elements.map(element => {
    if (!selectedIds.includes(element.id)) return element;

    const newPosition = { ...element.position };

    switch (alignment) {
      case 'left':
        newPosition.x = bounds.minX;
        break;
      case 'center':
        newPosition.x = bounds.minX + (bounds.maxX - bounds.minX) / 2 - element.position.width / 2;
        break;
      case 'right':
        newPosition.x = bounds.maxX - element.position.width;
        break;
      case 'top':
        newPosition.y = bounds.minY;
        break;
      case 'middle':
        newPosition.y = bounds.minY + (bounds.maxY - bounds.minY) / 2 - element.position.height / 2;
        break;
      case 'bottom':
        newPosition.y = bounds.maxY - element.position.height;
        break;
    }

    return { ...element, position: newPosition };
  });
};

export const distributeElements = (
  elements: VisualElement[],
  selectedIds: string[],
  direction: 'horizontal' | 'vertical'
): VisualElement[] => {
  const selectedElements = elements.filter(el => selectedIds.includes(el.id));
  if (selectedElements.length < 3) return elements;

  // Sort elements by position
  selectedElements.sort((a, b) => {
    return direction === 'horizontal' 
      ? a.position.x - b.position.x 
      : a.position.y - b.position.y;
  });

  const first = selectedElements[0];
  const last = selectedElements[selectedElements.length - 1];
  
  const totalSpace = direction === 'horizontal'
    ? (last.position.x + last.position.width) - first.position.x
    : (last.position.y + last.position.height) - first.position.y;
    
  const totalElementSize = selectedElements.reduce((sum, el) => {
    return sum + (direction === 'horizontal' ? el.position.width : el.position.height);
  }, 0);
  
  const spacing = (totalSpace - totalElementSize) / (selectedElements.length - 1);
  
  let currentPos = direction === 'horizontal' ? first.position.x : first.position.y;
  
  return elements.map(element => {
    const selectedIndex = selectedElements.findIndex(el => el.id === element.id);
    if (selectedIndex === -1) return element;
    
    if (selectedIndex === 0) return element; // Keep first element in place
    
    const newPosition = { ...element.position };
    if (direction === 'horizontal') {
      currentPos += selectedElements[selectedIndex - 1].position.width + spacing;
      newPosition.x = currentPos;
    } else {
      currentPos += selectedElements[selectedIndex - 1].position.height + spacing;
      newPosition.y = currentPos;
    }
    
    return { ...element, position: newPosition };
  });
};

export const snapToGrid = (value: number, gridSize: number): number => {
  return Math.round(value / gridSize) * gridSize;
};

export const convertStylesForExport = (styles: ElementStyles): React.CSSProperties => {
  const convertedStyles: React.CSSProperties = {};
  
  Object.entries(styles).forEach(([key, value]) => {
    // Skip responsive styles for base export
    if (key.startsWith('@media')) return;
    
    // Convert kebab-case CSS properties to camelCase
    const camelKey = key.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase());
    
    convertedStyles[camelKey as keyof React.CSSProperties] = value;
  });
  
  return convertedStyles;
};

export const exportToHTML = (elements: VisualElement[]): string => {
  const generateElementHTML = (element: VisualElement): string => {
    const styles = Object.entries(element.styles || {})
      .filter(([key]) => !key.startsWith('@media'))
      .map(([key, value]) => `${key}: ${value}`)
      .join('; ');
    
    const styleAttr = styles ? ` style="${styles}"` : '';
    
    switch (element.type) {
      case 'text':
        return `<div${styleAttr}>${element.data.content || ''}</div>`;
      
      case 'heading':
        const level = element.data.level || 'h1';
        return `<${level}${styleAttr}>${element.data.content || ''}</${level}>`;
      
      case 'button':
        const href = element.data.href ? ` href="${element.data.href}"` : '';
        return href 
          ? `<a${href}${styleAttr}>${element.data.content || ''}</a>`
          : `<button${styleAttr}>${element.data.content || ''}</button>`;
      
      case 'image':
        const src = element.data.src ? ` src="${element.data.src}"` : '';
        const alt = element.data.alt ? ` alt="${element.data.alt}"` : '';
        return `<img${src}${alt}${styleAttr} />`;
      
      case 'divider':
        return `<hr${styleAttr} />`;
      
      case 'spacer':
        return `<div${styleAttr}></div>`;
      
      default:
        return `<div${styleAttr}>${element.data.content || ''}</div>`;
    }
  };
  
  const htmlElements = elements
    .filter(el => el.isVisible)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(generateElementHTML);
    
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated Website</title>
  <style>
    body { margin: 0; padding: 0; font-family: Inter, sans-serif; }
    * { box-sizing: border-box; }
  </style>
</head>
<body>
  ${htmlElements.join('\n  ')}
</body>
</html>`;
};

export const exportToJSON = (elements: VisualElement[]): string => {
  return JSON.stringify(elements, null, 2);
};