import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  CanvasElement,
  ElementType,
  TextElement,
  RectangleElement,
  FrameElement,
  ImageElement,
  ButtonElement,
  ComponentElement,
  HistoryEntry,
} from '@/types/editor';
import { componentConfigs, getDefaultProps, getDefaultContent } from '@/lib/component-config';

// Default properties for new elements
const defaultText: Omit<TextElement, 'id' | 'name' | 'x' | 'y' | 'zIndex'> = {
  type: 'text',
  width: 200,
  height: 40,
  rotation: 0,
  opacity: 1,
  visible: true,
  locked: false,
  parentId: null,
  content: 'Type something',
  fontFamily: 'Inter',
  fontSize: 16,
  fontWeight: 400,
  lineHeight: 1.5,
  letterSpacing: 0,
  textAlign: 'left',
  textDecoration: 'none',
  textTransform: 'none',
  color: '#000000',
};

const defaultRectangle: Omit<RectangleElement, 'id' | 'name' | 'x' | 'y' | 'zIndex'> = {
  type: 'rectangle',
  width: 200,
  height: 150,
  rotation: 0,
  opacity: 1,
  visible: true,
  locked: false,
  parentId: null,
  fill: '#e2e8f0',
  stroke: '',
  strokeWidth: 0,
  cornerRadius: 8,
};

const defaultFrame: Omit<FrameElement, 'id' | 'name' | 'x' | 'y' | 'zIndex'> = {
  type: 'frame',
  width: 400,
  height: 300,
  rotation: 0,
  opacity: 1,
  visible: true,
  locked: false,
  parentId: null,
  fill: '#ffffff',
  fillOpacity: 1,
  stroke: '#e2e8f0',
  strokeWidth: 1,
  cornerRadius: 0,
  layoutMode: 'none',
  spacing: 0,
  paddingTop: 0,
  paddingRight: 0,
  paddingBottom: 0,
  paddingLeft: 0,
  alignItems: 'start',
  justifyContent: 'start',
};

const defaultButton: Omit<ButtonElement, 'id' | 'name' | 'x' | 'y' | 'zIndex'> = {
  type: 'button',
  width: 140,
  height: 44,
  rotation: 0,
  opacity: 1,
  visible: true,
  locked: false,
  parentId: null,
  content: 'Click me',
  fontFamily: 'Inter',
  fontSize: 14,
  fontWeight: 600,
  color: '#ffffff',
  fill: '#0072f5',
  stroke: '',
  strokeWidth: 0,
  cornerRadius: 8,
  href: '',
};

interface EditorState {
  // Project
  projectId: string | null;
  projectName: string;
  projectSlug: string;
  isDirty: boolean;

  // Canvas
  elements: CanvasElement[];
  selectedIds: string[];
  activeTool: string;
  zoom: number;
  panX: number;
  panY: number;
  showGrid: boolean;

  // History
  history: HistoryEntry[];
  historyIndex: number;

  // Actions
  setProject: (id: string, name: string, slug: string) => void;
  setElements: (elements: CanvasElement[]) => void;
  addElement: (type: ElementType, x?: number, y?: number) => CanvasElement;
  updateElement: (id: string, updates: Partial<CanvasElement>) => void;
  deleteElements: (ids: string[]) => void;
  duplicateElements: (ids: string[]) => void;
  selectElement: (id: string | null, multi?: boolean) => void;
  selectAll: () => void;
  setActiveTool: (tool: string) => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  toggleGrid: () => void;
  moveElement: (id: string, x: number, y: number) => void;
  resizeElement: (id: string, width: number, height: number) => void;
  reorderElement: (id: string, direction: 'up' | 'down') => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  toggleVisibility: (id: string) => void;
  toggleLock: (id: string) => void;
  renameElement: (id: string, name: string) => void;

  // Component actions
  addComponent: (componentType: string, x?: number, y?: number, props?: Record<string, unknown>) => CanvasElement;

  // History actions
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  projectId: null,
  projectName: 'Untitled',
  projectSlug: '',
  isDirty: false,

  elements: [],
  selectedIds: [],
  activeTool: 'select',
  zoom: 1,
  panX: 0,
  panY: 0,
  showGrid: false,

  history: [],
  historyIndex: -1,

  setProject: (id, name, slug) => set({ projectId: id, projectName: name, projectSlug: slug }),

  setElements: (elements) => set({ elements, isDirty: false }),

  addElement: (type, x = 100, y = 100) => {
    const state = get();
    const maxZ = state.elements.reduce((max, el) => Math.max(max, el.zIndex), 0);
    const count = state.elements.filter((el) => el.type === type).length + 1;
    const id = uuidv4();

    let newElement: CanvasElement;

    switch (type) {
      case 'text':
        newElement = { ...defaultText, id, name: `Text ${count}`, x, y, zIndex: maxZ + 1 } as TextElement;
        break;
      case 'rectangle':
        newElement = { ...defaultRectangle, id, name: `Rectangle ${count}`, x, y, zIndex: maxZ + 1 } as RectangleElement;
        break;
      case 'frame':
        newElement = { ...defaultFrame, id, name: `Frame ${count}`, x, y, zIndex: maxZ + 1 } as FrameElement;
        break;
      case 'image':
        newElement = {
          id, type: 'image', name: `Image ${count}`, x, y, width: 300, height: 200,
          rotation: 0, opacity: 1, visible: true, locked: false, zIndex: maxZ + 1,
          parentId: null, src: '', objectFit: 'cover', cornerRadius: 0, stroke: '', strokeWidth: 0,
        } as ImageElement;
        break;
      case 'button':
        newElement = { ...defaultButton, id, name: `Button ${count}`, x, y, zIndex: maxZ + 1 } as ButtonElement;
        break;
      default:
        newElement = { ...defaultRectangle, id, name: `Element ${count}`, x, y, zIndex: maxZ + 1 } as RectangleElement;
    }

    state.pushHistory();
    set({
      elements: [...state.elements, newElement],
      selectedIds: [id],
      activeTool: 'select',
      isDirty: true,
    });

    return newElement;
  },

  updateElement: (id, updates) => {
    const state = get();
    set({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, ...updates } as CanvasElement : el
      ),
      isDirty: true,
    });
  },

  deleteElements: (ids) => {
    const state = get();
    state.pushHistory();
    set({
      elements: state.elements.filter((el) => !ids.includes(el.id)),
      selectedIds: [],
      isDirty: true,
    });
  },

  duplicateElements: (ids) => {
    const state = get();
    state.pushHistory();
    const newElements: CanvasElement[] = [];
    const maxZ = state.elements.reduce((max, el) => Math.max(max, el.zIndex), 0);

    ids.forEach((id, i) => {
      const original = state.elements.find((el) => el.id === id);
      if (original) {
        const dup = {
          ...original,
          id: uuidv4(),
          name: `${original.name} copy`,
          x: original.x + 20,
          y: original.y + 20,
          zIndex: maxZ + i + 1,
        } as CanvasElement;
        newElements.push(dup);
      }
    });

    set({
      elements: [...state.elements, ...newElements],
      selectedIds: newElements.map((el) => el.id),
      isDirty: true,
    });
  },

  selectElement: (id, multi = false) => {
    if (id === null) {
      set({ selectedIds: [] });
      return;
    }
    const state = get();
    if (multi) {
      const already = state.selectedIds.includes(id);
      set({
        selectedIds: already
          ? state.selectedIds.filter((sid) => sid !== id)
          : [...state.selectedIds, id],
      });
    } else {
      set({ selectedIds: [id] });
    }
  },

  selectAll: () => {
    const state = get();
    set({ selectedIds: state.elements.map((el) => el.id) });
  },

  setActiveTool: (tool) => set({ activeTool: tool }),
  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),
  setPan: (x, y) => set({ panX: x, panY: y }),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),

  moveElement: (id, x, y) => {
    const state = get();
    set({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, x, y } as CanvasElement : el
      ),
      isDirty: true,
    });
  },

  resizeElement: (id, width, height) => {
    const state = get();
    set({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, width: Math.max(10, width), height: Math.max(10, height) } as CanvasElement : el
      ),
      isDirty: true,
    });
  },

  reorderElement: (id, direction) => {
    const state = get();
    const sorted = [...state.elements].sort((a, b) => a.zIndex - b.zIndex);
    const idx = sorted.findIndex((el) => el.id === id);
    if (idx === -1) return;

    if (direction === 'up' && idx < sorted.length - 1) {
      const temp = sorted[idx].zIndex;
      sorted[idx] = { ...sorted[idx], zIndex: sorted[idx + 1].zIndex } as CanvasElement;
      sorted[idx + 1] = { ...sorted[idx + 1], zIndex: temp } as CanvasElement;
    } else if (direction === 'down' && idx > 0) {
      const temp = sorted[idx].zIndex;
      sorted[idx] = { ...sorted[idx], zIndex: sorted[idx - 1].zIndex } as CanvasElement;
      sorted[idx - 1] = { ...sorted[idx - 1], zIndex: temp } as CanvasElement;
    }

    set({ elements: sorted, isDirty: true });
  },

  bringForward: (id) => get().reorderElement(id, 'up'),
  sendBackward: (id) => get().reorderElement(id, 'down'),

  toggleVisibility: (id) => {
    const state = get();
    set({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, visible: !el.visible } as CanvasElement : el
      ),
    });
  },

  toggleLock: (id) => {
    const state = get();
    set({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, locked: !el.locked } as CanvasElement : el
      ),
    });
  },

  renameElement: (id, name) => {
    const state = get();
    set({
      elements: state.elements.map((el) =>
        el.id === id ? { ...el, name } as CanvasElement : el
      ),
    });
  },

  addComponent: (componentType, x = 100, y = 100, props = {}) => {
    const state = get();
    const maxZ = state.elements.reduce((max, el) => Math.max(max, el.zIndex), 0);
    const count = state.elements.filter((el) => el.type === 'component' && (el as ComponentElement).componentType === componentType).length + 1;
    const id = uuidv4();

    // Get config for this component type
    const config = componentConfigs[componentType];
    const defaultProps = getDefaultProps(componentType);
    const defaultContent = getDefaultContent(componentType);

    // Use size from config or fallback
    const size = config?.defaultSize || { width: 200, height: 100 };
    const displayName = config?.displayName || componentType.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    const newElement: ComponentElement = {
      id,
      type: 'component',
      componentType,
      name: `${displayName} ${count}`,
      x,
      y,
      width: size.width,
      height: size.height,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      zIndex: maxZ + 1,
      parentId: null,
      props: {
        ...defaultProps,
        _content: defaultContent,
        ...props,
      },
      content: '',
      fill: '#ffffff',
      fillOpacity: 1,
      cornerRadius: 8,
    };

    state.pushHistory();
    set({
      elements: [...state.elements, newElement],
      selectedIds: [id],
      activeTool: 'select',
      isDirty: true,
    });

    return newElement;
  },

  pushHistory: () => {
    const state = get();
    const entry: HistoryEntry = {
      elements: JSON.parse(JSON.stringify(state.elements)),
      timestamp: Date.now(),
    };
    // Truncate any forward history
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(entry);
    // Keep last 50 entries
    if (newHistory.length > 50) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const state = get();
    if (state.historyIndex < 0) return;
    const entry = state.history[state.historyIndex];
    set({
      elements: JSON.parse(JSON.stringify(entry.elements)),
      historyIndex: state.historyIndex - 1,
      isDirty: true,
    });
  },

  redo: () => {
    const state = get();
    if (state.historyIndex >= state.history.length - 1) return;
    const nextEntry = state.history[state.historyIndex + 1];
    set({
      elements: JSON.parse(JSON.stringify(nextEntry.elements)),
      historyIndex: state.historyIndex + 1,
      isDirty: true,
    });
  },
}));
