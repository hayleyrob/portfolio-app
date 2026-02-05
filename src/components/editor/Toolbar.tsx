'use client';

import { useEditorStore } from '@/store/editor-store';
import {
  RiCursorLine,
  RiRectangleLine,
  RiTextBlock,
  RiImageLine,
  RiDragMoveLine,
  RiLayoutLine,
  RiRadioButtonLine,
} from 'react-icons/ri';

const tools = [
  { id: 'select', icon: RiCursorLine, label: 'Move', shortcut: 'V' },
  { id: 'frame', icon: RiLayoutLine, label: 'Frame', shortcut: 'F' },
  { id: 'rectangle', icon: RiRectangleLine, label: 'Rectangle', shortcut: 'R' },
  { id: 'text', icon: RiTextBlock, label: 'Text', shortcut: 'T' },
  { id: 'button', icon: RiRadioButtonLine, label: 'Button', shortcut: 'B' },
  { id: 'image', icon: RiImageLine, label: 'Image', shortcut: 'I' },
  { id: 'hand', icon: RiDragMoveLine, label: 'Hand', shortcut: 'H' },
];

export default function Toolbar() {
  const activeTool = useEditorStore((s) => s.activeTool);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);

  return (
    <div className="flex items-center gap-1 bg-zinc-900 rounded-lg p-1 shadow-lg border border-zinc-700">
      {tools.map((tool) => {
        const Icon = tool.icon;
        const isActive = activeTool === tool.id;
        return (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id)}
            className={`relative group flex items-center justify-center w-8 h-8 rounded-md transition-colors
              ${isActive ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-700'}`}
            title={`${tool.label} (${tool.shortcut})`}
          >
            <Icon size={18} />
            <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 border border-zinc-600">
              {tool.label} <span className="text-zinc-500 ml-1">{tool.shortcut}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
