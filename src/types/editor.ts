// Core element types for the visual editor canvas

export type ElementType = 'text' | 'rectangle' | 'frame' | 'image' | 'button' | 'component';

export interface BaseElement {
  id: string;
  type: ElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  zIndex: number;
  // Parent frame ID for nesting
  parentId: string | null;
}

export interface TextElement extends BaseElement {
  type: 'text';
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number;
  textAlign: 'left' | 'center' | 'right' | 'justify';
  textDecoration: 'none' | 'underline' | 'line-through';
  textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  color: string;
}

export interface RectangleElement extends BaseElement {
  type: 'rectangle';
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius: number;
  shadow?: {
    x: number;
    y: number;
    blur: number;
    color: string;
  };
}

export interface FrameElement extends BaseElement {
  type: 'frame';
  fill: string;
  fillOpacity: number; // 0-1 opacity for fill color
  stroke: string;
  strokeWidth: number;
  cornerRadius: number;
  backgroundImage?: BackgroundImage;
  // Auto-layout properties
  layoutMode: 'none' | 'horizontal' | 'vertical';
  spacing: number;
  paddingTop: number;
  paddingRight: number;
  paddingBottom: number;
  paddingLeft: number;
  alignItems: 'start' | 'center' | 'end' | 'stretch';
  justifyContent: 'start' | 'center' | 'end' | 'space-between';
  shadow?: {
    x: number;
    y: number;
    blur: number;
    color: string;
  };
}

export interface ImageElement extends BaseElement {
  type: 'image';
  src: string;
  objectFit: 'cover' | 'contain' | 'fill';
  cornerRadius: number;
  stroke: string;
  strokeWidth: number;
}

export interface ButtonElement extends BaseElement {
  type: 'button';
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius: number;
  href: string;
  shadow?: {
    x: number;
    y: number;
    blur: number;
    color: string;
  };
}

// Background image configuration
export interface BackgroundImage {
  src: string; // Base64 or URL
  size: 'cover' | 'contain' | 'auto';
  position: 'center' | 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

// NextUI Component element
export interface ComponentElement extends BaseElement {
  type: 'component';
  componentType: string; // e.g., 'card', 'input', 'avatar', etc.
  props: Record<string, unknown>; // NextUI component props
  content: string; // Text content if applicable
  fill: string;
  fillOpacity: number; // 0-1 opacity for fill color
  cornerRadius: number;
  backgroundImage?: BackgroundImage;
}

export type CanvasElement = TextElement | RectangleElement | FrameElement | ImageElement | ButtonElement | ComponentElement;

export interface HistoryEntry {
  elements: CanvasElement[];
  timestamp: number;
}

export interface EditorTool {
  id: 'select' | 'frame' | 'text' | 'rectangle' | 'image' | 'button' | 'hand';
  label: string;
  shortcut: string;
  icon: string;
}

export interface ProjectData {
  id: string;
  name: string;
  slug: string;
  canvasData: CanvasElement[];
  settings: ProjectSettings;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSettings {
  width: number;
  height: number;
  backgroundColor: string;
}
