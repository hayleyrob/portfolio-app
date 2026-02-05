'use client';

import { RiCloseLine, RiComputerLine, RiTabletLine, RiSmartphoneLine } from 'react-icons/ri';
import { useState } from 'react';

interface PreviewModalProps {
  html: string;
  onClose: () => void;
}

const devices = [
  { id: 'desktop', icon: RiComputerLine, width: '100%', label: 'Desktop' },
  { id: 'tablet', icon: RiTabletLine, width: '768px', label: 'Tablet' },
  { id: 'mobile', icon: RiSmartphoneLine, width: '375px', label: 'Mobile' },
];

export default function PreviewModal({ html, onClose }: PreviewModalProps) {
  const [device, setDevice] = useState('desktop');
  const currentDevice = devices.find((d) => d.id === device) || devices[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex flex-col">
      {/* Top bar */}
      <div className="h-12 bg-zinc-900 border-b border-zinc-700 flex items-center justify-between px-4">
        <div className="text-sm text-white font-medium">Preview</div>
        <div className="flex items-center gap-2">
          {devices.map((d) => {
            const Icon = d.icon;
            return (
              <button
                key={d.id}
                onClick={() => setDevice(d.id)}
                className={`p-1.5 rounded transition-colors ${device === d.id ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'}`}
                title={d.label}
              >
                <Icon size={18} />
              </button>
            );
          })}
        </div>
        <button onClick={onClose} className="text-zinc-400 hover:text-white p-1">
          <RiCloseLine size={20} />
        </button>
      </div>

      {/* Preview frame */}
      <div className="flex-1 flex items-start justify-center p-6 overflow-auto bg-zinc-800">
        <div
          className="bg-white shadow-2xl transition-all duration-300"
          style={{ width: currentDevice.width, maxWidth: '100%', height: '100%' }}
        >
          <iframe
            srcDoc={html}
            className="w-full h-full border-0"
            title="Preview"
            sandbox="allow-scripts"
          />
        </div>
      </div>
    </div>
  );
}
