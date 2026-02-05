'use client';

import { useState, useCallback } from 'react';
import { useEditorStore } from '@/store/editor-store';
import Toolbar from './Toolbar';
import { RiSaveLine, RiGlobalLine, RiEyeLine, RiGridLine } from 'react-icons/ri';

interface TopBarProps {
  onSave: () => void;
  onPublish: () => void;
  onPreview: () => void;
  saving: boolean;
}

export default function TopBar({ onSave, onPublish, onPreview, saving }: TopBarProps) {
  const projectName = useEditorStore((s) => s.projectName);
  const isDirty = useEditorStore((s) => s.isDirty);
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const showGrid = useEditorStore((s) => s.showGrid);
  const toggleGrid = useEditorStore((s) => s.toggleGrid);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(projectName);

  const handleNameSubmit = useCallback(() => {
    setEditingName(false);
    // Name update would go through save
  }, []);

  return (
    <div className="h-12 bg-zinc-900 border-b border-zinc-700 flex items-center justify-between px-3 select-none">
      {/* Left: Project name */}
      <div className="flex items-center gap-3 min-w-[200px]">
        <div className="text-blue-500 font-bold text-sm tracking-tight">FOLIO</div>
        <div className="w-px h-5 bg-zinc-700" />
        {editingName ? (
          <input
            className="bg-zinc-800 text-white text-sm px-2 py-1 rounded border border-zinc-600 outline-none focus:border-blue-500 w-40"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            onBlur={handleNameSubmit}
            onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
            autoFocus
          />
        ) : (
          <button
            onClick={() => { setEditingName(true); setNameInput(projectName); }}
            className="text-sm text-zinc-300 hover:text-white transition-colors"
          >
            {projectName}
            {isDirty && <span className="text-zinc-500 ml-1">*</span>}
          </button>
        )}
      </div>

      {/* Center: Tools */}
      <Toolbar />

      {/* Right: Actions */}
      <div className="flex items-center gap-2 min-w-[200px] justify-end">
        {/* Grid toggle */}
        <button
          onClick={toggleGrid}
          className={`p-1.5 rounded-md text-sm transition-colors ${showGrid ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'}`}
          title="Toggle Grid"
        >
          <RiGridLine size={16} />
        </button>

        {/* Zoom */}
        <div className="flex items-center gap-1 text-xs text-zinc-400 bg-zinc-800 rounded-md px-2 py-1">
          <button onClick={() => setZoom(zoom - 0.1)} className="hover:text-white">-</button>
          <span className="w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(zoom + 0.1)} className="hover:text-white">+</button>
        </div>

        <div className="w-px h-5 bg-zinc-700" />

        {/* Save */}
        <button
          onClick={onSave}
          disabled={saving}
          className="flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
        >
          <RiSaveLine size={14} />
          {saving ? 'Saving...' : 'Save'}
        </button>

        {/* Preview */}
        <button
          onClick={onPreview}
          className="flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-md transition-colors"
        >
          <RiEyeLine size={14} />
          Preview
        </button>

        {/* Publish */}
        <button
          onClick={onPublish}
          className="flex items-center gap-1.5 text-xs text-white bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-md transition-colors font-medium"
        >
          <RiGlobalLine size={14} />
          Publish
        </button>
      </div>
    </div>
  );
}
