export interface VisualElement {
  id: string;
  type: ElementType;
  parentId?: string;
  children?: string[];
  data: ElementData;
  styles: ElementStyles;
  position: ElementPosition;
  isVisible: boolean;
  isLocked: boolean;
  sortOrder: number;
}

export type ElementType = 
  | 'text' 
  | 'heading' 
  | 'image' 
  | 'button' 
  | 'section' 
  | 'hero' 
  | 'card' 
  | 'list' 
  | 'form' 
  | 'video' 
  | 'divider'
  | 'spacer'
  | 'icon'
  | 'container'
  | 'grid'
  | 'columns';

export interface ElementData {
  content?: string;
  src?: string;
  alt?: string;
  href?: string;
  placeholder?: string;
  options?: Array<{ label: string; value: string }>;
  [key: string]: any;
}

export interface ElementStyles {
  // Layout
  width?: string;
  height?: string;
  minWidth?: string;
  minHeight?: string;
  maxWidth?: string;
  maxHeight?: string;
  
  // Position
  position?: 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky';
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  zIndex?: number;
  
  // Flexbox/Grid
  display?: string;
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  justifyContent?: string;
  alignItems?: string;
  flexWrap?: string;
  gap?: string;
  gridTemplateColumns?: string;
  gridTemplateRows?: string;
  
  // Spacing
  margin?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  padding?: string;
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  
  // Typography
  fontSize?: string;
  fontWeight?: string;
  fontFamily?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textAlign?: string;
  textDecoration?: string;
  textTransform?: string;
  color?: string;
  
  // Background
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
  
  // Border
  border?: string;
  borderWidth?: string;
  borderStyle?: string;
  borderColor?: string;
  borderRadius?: string;
  borderTopLeftRadius?: string;
  borderTopRightRadius?: string;
  borderBottomLeftRadius?: string;
  borderBottomRightRadius?: string;
  
  // Shadow
  boxShadow?: string;
  textShadow?: string;
  
  // Transform
  transform?: string;
  transformOrigin?: string;
  
  // Animation
  transition?: string;
  animation?: string;
  
  // Responsive
  '@media (max-width: 768px)'?: Partial<ElementStyles>;
  '@media (max-width: 480px)'?: Partial<ElementStyles>;
  
  [key: string]: any;
}

export interface ElementPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CanvasSettings {
  width: number;
  height: number;
  zoom: number;
  showGrid: boolean;
  showGuides: boolean;
  snapToGrid: boolean;
  gridSize: number;
}

export interface HistoryState {
  elements: VisualElement[];
  selectedElementIds: string[];
  timestamp: number;
  description: string;
}

export interface ElementTemplate {
  id: string;
  name: string;
  category: string;
  icon: React.ComponentType<any>;
  preview: string;
  defaultData: Partial<VisualElement>;
}

export interface ResponsiveBreakpoint {
  name: string;
  width: number;
  icon: React.ComponentType<any>;
}

export const RESPONSIVE_BREAKPOINTS: ResponsiveBreakpoint[] = [
  { name: 'Desktop', width: 1200, icon: () => null },
  { name: 'Tablet', width: 768, icon: () => null },
  { name: 'Mobile', width: 480, icon: () => null }
];