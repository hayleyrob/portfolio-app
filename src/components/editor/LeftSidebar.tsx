'use client';

import { useState, useCallback } from 'react';
import { useEditorStore } from '@/store/editor-store';
import {
  RiEyeLine,
  RiEyeOffLine,
  RiLockLine,
  RiLockUnlockLine,
  RiTextBlock,
  RiRectangleLine,
  RiLayoutLine,
  RiImageLine,
  RiRadioButtonLine,
  RiArrowUpSLine,
  RiArrowDownSLine,
  RiSearchLine,
  RiFileListLine,
  RiApps2Line,
  RiCheckboxCircleLine,
  RiInputMethodLine,
  RiToggleLine,
  RiUserLine,
  RiProgress1Line,
  RiSeparator,
  RiNavigationLine,
  RiChat1Line,
  RiCodeLine,
  RiPriceTag3Line,
  RiEqualizerLine,
  RiArrowRightSLine,
  RiDragDropLine,
} from 'react-icons/ri';

// Type icons for layers
const typeIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  text: RiTextBlock,
  rectangle: RiRectangleLine,
  frame: RiLayoutLine,
  image: RiImageLine,
  button: RiRadioButtonLine,
  component: RiApps2Line,
};

// Asset component categories
const assetCategories = [
  {
    name: 'Layout & Structure',
    icon: RiLayoutLine,
    components: [
      { id: 'card', name: 'Card', icon: RiRectangleLine },
      { id: 'divider', name: 'Divider', icon: RiSeparator },
      { id: 'spacer', name: 'Spacer', icon: RiSeparator },
    ],
  },
  {
    name: 'Buttons & Actions',
    icon: RiRadioButtonLine,
    components: [
      { id: 'button', name: 'Button', icon: RiRadioButtonLine },
      { id: 'button-group', name: 'Button Group', icon: RiRadioButtonLine },
      { id: 'link', name: 'Link', icon: RiNavigationLine },
    ],
  },
  {
    name: 'Form Inputs',
    icon: RiInputMethodLine,
    components: [
      { id: 'input', name: 'Input', icon: RiInputMethodLine },
      { id: 'textarea', name: 'Textarea', icon: RiInputMethodLine },
      { id: 'select', name: 'Select', icon: RiInputMethodLine },
      { id: 'checkbox', name: 'Checkbox', icon: RiCheckboxCircleLine },
      { id: 'radio-group', name: 'Radio Group', icon: RiCheckboxCircleLine },
      { id: 'switch', name: 'Switch', icon: RiToggleLine },
      { id: 'slider', name: 'Slider', icon: RiEqualizerLine },
    ],
  },
  {
    name: 'Content',
    icon: RiFileListLine,
    components: [
      { id: 'avatar', name: 'Avatar', icon: RiUserLine },
      { id: 'image', name: 'Image', icon: RiImageLine },
      { id: 'chip', name: 'Chip', icon: RiPriceTag3Line },
      { id: 'progress', name: 'Progress', icon: RiProgress1Line },
      { id: 'skeleton', name: 'Skeleton', icon: RiRectangleLine },
    ],
  },
  {
    name: 'Navigation',
    icon: RiNavigationLine,
    components: [
      { id: 'tabs', name: 'Tabs', icon: RiNavigationLine },
      { id: 'breadcrumbs', name: 'Breadcrumbs', icon: RiNavigationLine },
      { id: 'pagination', name: 'Pagination', icon: RiNavigationLine },
    ],
  },
  {
    name: 'Feedback',
    icon: RiChat1Line,
    components: [
      { id: 'modal', name: 'Modal', icon: RiRectangleLine },
      { id: 'tooltip', name: 'Tooltip', icon: RiChat1Line },
      { id: 'popover', name: 'Popover', icon: RiChat1Line },
    ],
  },
  {
    name: 'Typography',
    icon: RiTextBlock,
    components: [
      { id: 'heading', name: 'Heading', icon: RiTextBlock },
      { id: 'paragraph', name: 'Paragraph', icon: RiTextBlock },
      { id: 'code', name: 'Code Block', icon: RiCodeLine },
    ],
  },
];

// File Tab Content (Pages + Layers)
function FileTabContent() {
  const elements = useEditorStore((s) => s.elements);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const selectElement = useEditorStore((s) => s.selectElement);
  const toggleVisibility = useEditorStore((s) => s.toggleVisibility);
  const toggleLock = useEditorStore((s) => s.toggleLock);
  const renameElement = useEditorStore((s) => s.renameElement);
  const reorderElement = useEditorStore((s) => s.reorderElement);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const sorted = [...elements].sort((a, b) => b.zIndex - a.zIndex);

  const handleDoubleClick = (id: string, name: string) => {
    setEditingId(id);
    setEditName(name);
  };

  const handleRename = (id: string) => {
    if (editName.trim()) {
      renameElement(id, editName.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Pages Section */}
      <div className="border-b border-zinc-700">
        <div className="px-3 py-2 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center justify-between">
          <span>Pages</span>
          <button className="text-zinc-500 hover:text-white text-lg leading-none">+</button>
        </div>
        <div className="px-2 pb-2">
          <div className="flex items-center gap-2 px-2 py-1.5 bg-zinc-800 rounded text-xs text-white">
            <RiFileListLine size={12} className="text-zinc-400" />
            Page 1
          </div>
        </div>
      </div>

      {/* Layers Section */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="px-3 py-2 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
          Layers
        </div>
        <div className="flex-1 overflow-y-auto">
          {sorted.length === 0 && (
            <div className="px-3 py-6 text-xs text-zinc-500 text-center">
              No elements yet
            </div>
          )}
          {sorted.map((el) => {
            const Icon = typeIcons[el.type] || RiRectangleLine;
            const isSelected = selectedIds.includes(el.id);
            return (
              <div
                key={el.id}
                className={`group flex items-center gap-1.5 px-2 py-1.5 cursor-pointer transition-colors border-b border-zinc-800
                  ${isSelected ? 'bg-blue-600/20 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'}`}
                onClick={() => selectElement(el.id)}
              >
                <Icon size={13} className="shrink-0 text-zinc-500" />
                <div className="flex-1 min-w-0">
                  {editingId === el.id ? (
                    <input
                      className="bg-zinc-800 text-white text-xs px-1 py-0.5 rounded w-full outline-none border border-zinc-600 focus:border-blue-500"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onBlur={() => handleRename(el.id)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleRename(el.id); if (e.key === 'Escape') setEditingId(null); }}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span
                      className="text-xs truncate block"
                      onDoubleClick={(e) => { e.stopPropagation(); handleDoubleClick(el.id, el.name); }}
                    >
                      {el.name}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => { e.stopPropagation(); reorderElement(el.id, 'up'); }} className="p-0.5 hover:text-white rounded" title="Move up">
                    <RiArrowUpSLine size={11} />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); reorderElement(el.id, 'down'); }} className="p-0.5 hover:text-white rounded" title="Move down">
                    <RiArrowDownSLine size={11} />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); toggleVisibility(el.id); }} className="p-0.5 hover:text-white rounded" title={el.visible ? 'Hide' : 'Show'}>
                    {el.visible ? <RiEyeLine size={11} /> : <RiEyeOffLine size={11} />}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); toggleLock(el.id); }} className="p-0.5 hover:text-white rounded" title={el.locked ? 'Unlock' : 'Lock'}>
                    {el.locked ? <RiLockLine size={11} /> : <RiLockUnlockLine size={11} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Assets Tab Content
function AssetsTabContent() {
  const addComponent = useEditorStore((s) => s.addComponent);
  const zoom = useEditorStore((s) => s.zoom);
  const panX = useEditorStore((s) => s.panX);
  const panY = useEditorStore((s) => s.panY);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(assetCategories.map((c) => [c.name, true]))
  );
  const [draggingComponent, setDraggingComponent] = useState<string | null>(null);

  const toggleCategory = (name: string) => {
    setExpandedCategories((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const filteredCategories = assetCategories.map((cat) => ({
    ...cat,
    components: cat.components.filter((comp) =>
      comp.name.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter((cat) => cat.components.length > 0);

  const handleDragStart = useCallback((e: React.DragEvent, componentId: string) => {
    setDraggingComponent(componentId);
    e.dataTransfer.setData('componentId', componentId);
    e.dataTransfer.effectAllowed = 'copy';
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggingComponent(null);
  }, []);

  // Handle drop on canvas (we need to add an event listener to the canvas)
  const handleComponentClick = useCallback((componentId: string) => {
    // Calculate center of viewport for placement
    const viewportCenterX = (window.innerWidth / 2 - panX) / zoom;
    const viewportCenterY = (window.innerHeight / 2 - panY) / zoom;
    addComponent(componentId, viewportCenterX - 100, viewportCenterY - 50);
  }, [addComponent, zoom, panX, panY]);

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="p-2 border-b border-zinc-700">
        <div className="relative">
          <RiSearchLine className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
          <input
            type="text"
            placeholder="Search components..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-800 text-white text-xs pl-7 pr-2 py-1.5 rounded border border-zinc-700 outline-none focus:border-blue-500 placeholder:text-zinc-500"
          />
        </div>
      </div>

      {/* Component Categories */}
      <div className="flex-1 overflow-y-auto">
        {filteredCategories.map((category) => {
          const CategoryIcon = category.icon;
          const isExpanded = expandedCategories[category.name];
          return (
            <div key={category.name} className="border-b border-zinc-800">
              <button
                onClick={() => toggleCategory(category.name)}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-colors"
              >
                <RiArrowRightSLine
                  size={14}
                  className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                />
                <CategoryIcon size={13} className="text-zinc-500" />
                <span className="font-medium">{category.name}</span>
                <span className="ml-auto text-zinc-600 text-[10px]">{category.components.length}</span>
              </button>
              {isExpanded && (
                <div className="pb-1">
                  {category.components.map((comp) => {
                    const CompIcon = comp.icon;
                    const isDragging = draggingComponent === comp.id;
                    return (
                      <div
                        key={comp.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, comp.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => handleComponentClick(comp.id)}
                        className={`group flex items-center gap-2 mx-2 px-2 py-1.5 rounded cursor-grab active:cursor-grabbing transition-colors
                          ${isDragging ? 'bg-blue-600/30 text-blue-400' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
                      >
                        <CompIcon size={14} className="shrink-0" />
                        <span className="text-xs flex-1">{comp.name}</span>
                        <RiDragDropLine size={12} className="text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        {filteredCategories.length === 0 && (
          <div className="px-3 py-6 text-xs text-zinc-500 text-center">
            No components found
          </div>
        )}
      </div>

      {/* Drag hint */}
      <div className="p-2 border-t border-zinc-700 text-[10px] text-zinc-500 text-center">
        Click or drag components to canvas
      </div>
    </div>
  );
}

// Main LeftSidebar Component
export default function LeftSidebar() {
  const [activeTab, setActiveTab] = useState<'file' | 'assets'>('file');

  return (
    <div className="w-56 bg-zinc-900 border-r border-zinc-700 flex flex-col select-none">
      {/* Tab Toggle */}
      <div className="flex border-b border-zinc-700">
        <button
          onClick={() => setActiveTab('file')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors relative
            ${activeTab === 'file' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
        >
          <RiFileListLine size={14} />
          File
          {activeTab === 'file' && (
            <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-500 rounded-t" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('assets')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors relative
            ${activeTab === 'assets' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
        >
          <RiApps2Line size={14} />
          Assets
          {activeTab === 'assets' && (
            <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-500 rounded-t" />
          )}
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'file' ? <FileTabContent /> : <AssetsTabContent />}
      </div>
    </div>
  );
}
