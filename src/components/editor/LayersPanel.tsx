'use client';

import { useState } from 'react';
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
} from 'react-icons/ri';

const typeIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  text: RiTextBlock,
  rectangle: RiRectangleLine,
  frame: RiLayoutLine,
  image: RiImageLine,
  button: RiRadioButtonLine,
};

export default function LayersPanel() {
  const elements = useEditorStore((s) => s.elements);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const selectElement = useEditorStore((s) => s.selectElement);
  const toggleVisibility = useEditorStore((s) => s.toggleVisibility);
  const toggleLock = useEditorStore((s) => s.toggleLock);
  const renameElement = useEditorStore((s) => s.renameElement);
  const reorderElement = useEditorStore((s) => s.reorderElement);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  // Sort by zIndex descending (top layers first)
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
    <div className="w-56 bg-zinc-900 border-r border-zinc-700 flex flex-col select-none">
      <div className="px-3 py-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider border-b border-zinc-700">
        Layers
      </div>
      <div className="flex-1 overflow-y-auto">
        {sorted.length === 0 && (
          <div className="px-3 py-6 text-xs text-zinc-500 text-center">
            No elements yet. Use the toolbar to add elements.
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
              {/* Type icon */}
              <Icon size={13} className="shrink-0 text-zinc-500" />

              {/* Name */}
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

              {/* Actions (show on hover) */}
              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => { e.stopPropagation(); reorderElement(el.id, 'up'); }}
                  className="p-0.5 hover:text-white rounded"
                  title="Move up"
                >
                  <RiArrowUpSLine size={11} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); reorderElement(el.id, 'down'); }}
                  className="p-0.5 hover:text-white rounded"
                  title="Move down"
                >
                  <RiArrowDownSLine size={11} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleVisibility(el.id); }}
                  className="p-0.5 hover:text-white rounded"
                  title={el.visible ? 'Hide' : 'Show'}
                >
                  {el.visible ? <RiEyeLine size={11} /> : <RiEyeOffLine size={11} />}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleLock(el.id); }}
                  className="p-0.5 hover:text-white rounded"
                  title={el.locked ? 'Unlock' : 'Lock'}
                >
                  {el.locked ? <RiLockLine size={11} /> : <RiLockUnlockLine size={11} />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
