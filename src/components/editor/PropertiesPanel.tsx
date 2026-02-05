'use client';

import { useEditorStore } from '@/store/editor-store';
import type {
  CanvasElement,
  TextElement,
  RectangleElement,
  FrameElement,
  ImageElement,
  ButtonElement,
  ComponentElement,
  BackgroundImage,
} from '@/types/editor';
import { componentConfigs, type PropConfig } from '@/lib/component-config';
import { HexColorPicker } from 'react-colorful';
import { useState, useCallback, useRef } from 'react';
import { RiUploadCloud2Line, RiDeleteBinLine, RiImageLine } from 'react-icons/ri';

// Reusable input field
function PropInput({
  label,
  value,
  onChange,
  type = 'number',
  min,
  max,
  step,
  multiline = false,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  min?: number;
  max?: number;
  step?: number;
  multiline?: boolean;
}) {
  if (multiline) {
    return (
      <div className="flex flex-col gap-0.5">
        <label className="text-[10px] text-zinc-500 uppercase">{label}</label>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="bg-zinc-800 text-white text-xs px-2 py-1.5 rounded border border-zinc-700 outline-none focus:border-blue-500 w-full resize-none"
        />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-0.5">
      <label className="text-[10px] text-zinc-500 uppercase">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        step={step}
        className="bg-zinc-800 text-white text-xs px-2 py-1.5 rounded border border-zinc-700 outline-none focus:border-blue-500 w-full"
      />
    </div>
  );
}

// Color picker with swatch (basic version for non-component elements)
function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-0.5 relative">
      <label className="text-[10px] text-zinc-500 uppercase">{label}</label>
      <div className="flex items-center gap-1">
        <button
          className="w-6 h-6 rounded border border-zinc-600 shrink-0"
          style={{ background: value || 'transparent' }}
          onClick={() => setOpen(!open)}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="bg-zinc-800 text-white text-xs px-2 py-1.5 rounded border border-zinc-700 outline-none focus:border-blue-500 flex-1"
          placeholder="#000000"
        />
      </div>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-zinc-800 p-3 rounded-lg shadow-xl border border-zinc-600">
          <style>{`
            .enhanced-picker .react-colorful {
              width: 200px !important;
              height: 180px !important;
            }
            .enhanced-picker .react-colorful__saturation {
              border-radius: 6px 6px 0 0;
            }
            .enhanced-picker .react-colorful__hue {
              height: 14px;
              border-radius: 0 0 6px 6px;
            }
            .enhanced-picker .react-colorful__pointer {
              width: 18px;
              height: 18px;
            }
          `}</style>
          <div className="enhanced-picker">
            <HexColorPicker color={value} onChange={onChange} />
          </div>
          <button
            onClick={() => setOpen(false)}
            className="mt-2 text-xs text-zinc-400 hover:text-white w-full text-center"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}

// Enhanced color picker with opacity control for components
function EnhancedColorPicker({
  label,
  color,
  opacity,
  onColorChange,
  onOpacityChange,
}: {
  label: string;
  color: string;
  opacity: number;
  onColorChange: (v: string) => void;
  onOpacityChange: (v: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const opacityPercent = Math.round(opacity * 100);

  // Create color with alpha for preview
  const colorWithAlpha = color ? `${color}${Math.round(opacity * 255).toString(16).padStart(2, '0')}` : 'transparent';

  return (
    <div className="flex flex-col gap-2">
      <label className="text-[10px] text-zinc-500 uppercase">{label}</label>

      {/* Color swatch and input row */}
      <div className="flex items-center gap-2">
        <button
          className="w-8 h-8 rounded border border-zinc-600 shrink-0 relative overflow-hidden"
          style={{
            background: `linear-gradient(45deg, #333 25%, transparent 25%, transparent 75%, #333 75%),
                        linear-gradient(45deg, #333 25%, transparent 25%, transparent 75%, #333 75%)`,
            backgroundSize: '8px 8px',
            backgroundPosition: '0 0, 4px 4px',
          }}
          onClick={() => setOpen(!open)}
        >
          <div
            className="absolute inset-0"
            style={{ backgroundColor: colorWithAlpha }}
          />
        </button>
        <div className="flex-1 flex flex-col gap-1">
          <input
            type="text"
            value={color || ''}
            onChange={(e) => onColorChange(e.target.value)}
            className="bg-zinc-800 text-white text-xs px-2 py-1 rounded border border-zinc-700 outline-none focus:border-blue-500 w-full"
            placeholder="#000000"
          />
          <div className="flex items-center gap-1 text-[10px] text-zinc-500">
            <span>{opacityPercent}% opacity</span>
          </div>
        </div>
      </div>

      {/* Expanded color picker */}
      {open && (
        <div className="bg-zinc-800 p-3 rounded-lg border border-zinc-600 shadow-xl">
          <style>{`
            .enhanced-picker-large .react-colorful {
              width: 100% !important;
              height: 160px !important;
            }
            .enhanced-picker-large .react-colorful__saturation {
              border-radius: 6px;
              margin-bottom: 8px;
            }
            .enhanced-picker-large .react-colorful__hue {
              height: 12px;
              border-radius: 6px;
            }
            .enhanced-picker-large .react-colorful__pointer {
              width: 16px;
              height: 16px;
            }
          `}</style>
          <div className="enhanced-picker-large">
            <HexColorPicker color={color || '#ffffff'} onChange={onColorChange} />
          </div>

          {/* Opacity slider */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-[10px] text-zinc-500 mb-1">
              <span>Opacity</span>
              <span>{opacityPercent}%</span>
            </div>
            <div className="relative">
              {/* Checkered background for slider track */}
              <div
                className="absolute inset-0 rounded h-3"
                style={{
                  background: `linear-gradient(45deg, #333 25%, transparent 25%, transparent 75%, #333 75%),
                              linear-gradient(45deg, #333 25%, transparent 25%, transparent 75%, #333 75%)`,
                  backgroundSize: '6px 6px',
                  backgroundPosition: '0 0, 3px 3px',
                }}
              />
              {/* Gradient overlay showing color to transparent */}
              <div
                className="absolute inset-0 rounded h-3"
                style={{
                  background: `linear-gradient(to right, transparent, ${color || '#ffffff'})`,
                }}
              />
              <input
                type="range"
                min="0"
                max="100"
                value={opacityPercent}
                onChange={(e) => onOpacityChange(Number(e.target.value) / 100)}
                className="relative w-full h-3 appearance-none bg-transparent cursor-pointer"
                style={{
                  WebkitAppearance: 'none',
                }}
              />
              <style>{`
                input[type="range"]::-webkit-slider-thumb {
                  -webkit-appearance: none;
                  width: 14px;
                  height: 14px;
                  border-radius: 50%;
                  background: white;
                  border: 2px solid #3b82f6;
                  cursor: pointer;
                  box-shadow: 0 1px 3px rgba(0,0,0,0.3);
                }
                input[type="range"]::-moz-range-thumb {
                  width: 14px;
                  height: 14px;
                  border-radius: 50%;
                  background: white;
                  border: 2px solid #3b82f6;
                  cursor: pointer;
                  box-shadow: 0 1px 3px rgba(0,0,0,0.3);
                }
              `}</style>
            </div>
            {/* Quick opacity presets */}
            <div className="flex justify-between mt-2">
              {[0, 25, 50, 75, 100].map((preset) => (
                <button
                  key={preset}
                  onClick={() => onOpacityChange(preset / 100)}
                  className={`text-[9px] px-1.5 py-0.5 rounded transition-colors ${
                    opacityPercent === preset
                      ? 'bg-blue-500 text-white'
                      : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700'
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setOpen(false)}
            className="mt-3 text-xs text-zinc-400 hover:text-white w-full text-center py-1 hover:bg-zinc-700 rounded transition-colors"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

// Image upload component for background images
function BackgroundImageUpload({
  backgroundImage,
  onImageChange,
  onRemoveImage,
}: {
  backgroundImage?: BackgroundImage;
  onImageChange: (image: BackgroundImage) => void;
  onRemoveImage: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (JPG, PNG, GIF, or WebP)');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB');
      return;
    }

    setIsUploading(true);

    try {
      // Convert to base64
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        onImageChange({
          src: base64,
          size: backgroundImage?.size || 'cover',
          position: backgroundImage?.position || 'center',
        });
        setIsUploading(false);
      };
      reader.onerror = () => {
        alert('Failed to read image file');
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch {
      alert('Failed to upload image');
      setIsUploading(false);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [backgroundImage, onImageChange]);

  return (
    <div className="flex flex-col gap-2">
      <label className="text-[10px] text-zinc-500 uppercase">Background Image</label>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Upload button or preview */}
      {!backgroundImage?.src ? (
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center justify-center gap-2 w-full py-3 bg-zinc-800 hover:bg-zinc-700 border border-dashed border-zinc-600 hover:border-zinc-500 rounded-lg text-xs text-zinc-400 hover:text-zinc-300 transition-colors disabled:opacity-50"
        >
          {isUploading ? (
            <span>Uploading...</span>
          ) : (
            <>
              <RiUploadCloud2Line size={16} />
              <span>Upload Image</span>
            </>
          )}
        </button>
      ) : (
        <div className="space-y-2">
          {/* Image preview */}
          <div className="relative group">
            <div
              className="w-full h-20 rounded-lg border border-zinc-600 overflow-hidden"
              style={{
                backgroundImage: `url(${backgroundImage.src})`,
                backgroundSize: backgroundImage.size,
                backgroundPosition: backgroundImage.position.replace('-', ' '),
                backgroundRepeat: 'no-repeat',
              }}
            />
            {/* Overlay with actions */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-white transition-colors"
                title="Replace image"
              >
                <RiImageLine size={14} />
              </button>
              <button
                onClick={onRemoveImage}
                className="p-2 bg-red-900/80 hover:bg-red-800 rounded-lg text-white transition-colors"
                title="Remove image"
              >
                <RiDeleteBinLine size={14} />
              </button>
            </div>
          </div>

          {/* Image options */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-0.5">
              <label className="text-[9px] text-zinc-500 uppercase">Size</label>
              <select
                value={backgroundImage.size}
                onChange={(e) => onImageChange({ ...backgroundImage, size: e.target.value as BackgroundImage['size'] })}
                className="bg-zinc-800 text-white text-[11px] px-2 py-1 rounded border border-zinc-700 outline-none focus:border-blue-500"
              >
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            <div className="flex flex-col gap-0.5">
              <label className="text-[9px] text-zinc-500 uppercase">Position</label>
              <select
                value={backgroundImage.position}
                onChange={(e) => onImageChange({ ...backgroundImage, position: e.target.value as BackgroundImage['position'] })}
                className="bg-zinc-800 text-white text-[11px] px-2 py-1 rounded border border-zinc-700 outline-none focus:border-blue-500"
              >
                <option value="center">Center</option>
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
                <option value="top-left">Top Left</option>
                <option value="top-right">Top Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="bottom-right">Bottom Right</option>
              </select>
            </div>
          </div>

          {/* Remove button */}
          <button
            onClick={onRemoveImage}
            className="w-full text-[10px] text-red-400 hover:text-red-300 py-1 transition-colors"
          >
            Remove Background Image
          </button>
        </div>
      )}
    </div>
  );
}

// Image source upload component specifically for Image components
// This sets the src content field directly instead of using backgroundImage
function ImageSourceUpload({
  currentSrc,
  onImageChange,
  onRemoveImage,
}: {
  currentSrc?: string;
  onImageChange: (src: string) => void;
  onRemoveImage: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (JPG, PNG, GIF, or WebP)');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB');
      return;
    }

    setIsUploading(true);

    try {
      // Convert to base64
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        onImageChange(base64);
        setIsUploading(false);
      };
      reader.onerror = () => {
        alert('Failed to read image file');
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch {
      alert('Failed to upload image');
      setIsUploading(false);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onImageChange]);

  return (
    <div className="flex flex-col gap-2">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Upload button or preview */}
      {!currentSrc ? (
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center justify-center gap-2 w-full py-3 bg-zinc-800 hover:bg-zinc-700 border border-dashed border-zinc-600 hover:border-zinc-500 rounded-lg text-xs text-zinc-400 hover:text-zinc-300 transition-colors disabled:opacity-50"
        >
          {isUploading ? (
            <span>Uploading...</span>
          ) : (
            <>
              <RiUploadCloud2Line size={16} />
              <span>Upload Image</span>
            </>
          )}
        </button>
      ) : (
        <div className="space-y-2">
          {/* Image preview */}
          <div className="relative group">
            <div
              className="w-full h-24 rounded-lg border border-zinc-600 overflow-hidden bg-zinc-800"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentSrc}
                alt="Preview"
                className="w-full h-full object-contain"
              />
            </div>
            {/* Overlay with actions */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-white transition-colors"
                title="Replace image"
              >
                <RiImageLine size={14} />
              </button>
              <button
                onClick={onRemoveImage}
                className="p-2 bg-red-900/80 hover:bg-red-800 rounded-lg text-white transition-colors"
                title="Remove image"
              >
                <RiDeleteBinLine size={14} />
              </button>
            </div>
          </div>

          {/* Remove button */}
          <button
            onClick={onRemoveImage}
            className="w-full text-[10px] text-red-400 hover:text-red-300 py-1 transition-colors"
          >
            Remove Image
          </button>
        </div>
      )}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <label className="text-[10px] text-zinc-500 uppercase">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-zinc-800 text-white text-xs px-2 py-1.5 rounded border border-zinc-700 outline-none focus:border-blue-500"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-blue-500"
      />
      <label className="text-xs text-zinc-400">{label}</label>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mt-3 mb-1 first:mt-0">
      {children}
    </div>
  );
}

// Dynamic prop renderer based on config
function PropRenderer({
  config,
  value,
  onChange,
}: {
  config: PropConfig;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  switch (config.type) {
    case 'select':
      return (
        <SelectField
          label={config.label}
          value={String(value || config.defaultValue || '')}
          onChange={onChange}
          options={config.options || []}
        />
      );
    case 'checkbox':
      return (
        <CheckboxField
          label={config.label}
          checked={Boolean(value ?? config.defaultValue)}
          onChange={onChange}
        />
      );
    case 'color':
      return (
        <ColorField
          label={config.label}
          value={String(value || '')}
          onChange={onChange}
        />
      );
    case 'text':
    default:
      return (
        <PropInput
          label={config.label}
          value={String(value || '')}
          onChange={onChange}
          type="text"
        />
      );
  }
}

export default function PropertiesPanel() {
  const elements = useEditorStore((s) => s.elements);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const updateElement = useEditorStore((s) => s.updateElement);
  const deleteElements = useEditorStore((s) => s.deleteElements);
  const duplicateElements = useEditorStore((s) => s.duplicateElements);

  // Generic update function for component props
  const updateComponentProp = useCallback((elementId: string, element: ComponentElement, propKey: string, value: unknown) => {
    const newProps = { ...element.props, [propKey]: value };
    updateElement(elementId, { props: newProps } as Partial<CanvasElement>);
  }, [updateElement]);

  // Generic update function for component content
  const updateComponentContent = useCallback((elementId: string, element: ComponentElement, contentKey: string, value: string) => {
    // Store content in a content object within props
    const currentContent = (element.props._content as Record<string, string>) || {};
    const newContent = { ...currentContent, [contentKey]: value };
    updateElement(elementId, { props: { ...element.props, _content: newContent } } as Partial<CanvasElement>);
  }, [updateElement]);

  if (selectedIds.length === 0) {
    return (
      <div className="w-64 bg-zinc-900 border-l border-zinc-700 flex flex-col select-none">
        <div className="px-3 py-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider border-b border-zinc-700">
          Properties
        </div>
        <div className="p-4 text-xs text-zinc-500 text-center">
          Select an element to edit its properties
        </div>
      </div>
    );
  }

  if (selectedIds.length > 1) {
    return (
      <div className="w-64 bg-zinc-900 border-l border-zinc-700 flex flex-col select-none">
        <div className="px-3 py-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider border-b border-zinc-700">
          Properties
        </div>
        <div className="p-4 text-xs text-zinc-500 text-center">
          {selectedIds.length} elements selected
        </div>
        <div className="px-3 pb-3 flex gap-2">
          <button
            onClick={() => duplicateElements(selectedIds)}
            className="flex-1 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 py-1.5 rounded transition-colors"
          >
            Duplicate
          </button>
          <button
            onClick={() => deleteElements(selectedIds)}
            className="flex-1 text-xs bg-red-900/50 hover:bg-red-800/50 text-red-300 py-1.5 rounded transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  const el = elements.find((e) => e.id === selectedIds[0]);
  if (!el) return null;

  const update = (updates: Partial<CanvasElement>) => updateElement(el.id, updates);

  return (
    <div className="w-64 bg-zinc-900 border-l border-zinc-700 flex flex-col select-none">
      <div className="px-3 py-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider border-b border-zinc-700">
        {el.type === 'component'
          ? `${(componentConfigs[(el as ComponentElement).componentType]?.displayName || (el as ComponentElement).componentType)} Properties`
          : `${el.type.charAt(0).toUpperCase() + el.type.slice(1)} Properties`}
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {/* Position & Size */}
        <SectionTitle>Transform</SectionTitle>
        <div className="grid grid-cols-2 gap-2">
          <PropInput label="X" value={Math.round(el.x)} onChange={(v) => update({ x: Number(v) })} />
          <PropInput label="Y" value={Math.round(el.y)} onChange={(v) => update({ y: Number(v) })} />
          <PropInput label="W" value={Math.round(el.width)} onChange={(v) => update({ width: Math.max(10, Number(v)) })} />
          <PropInput label="H" value={Math.round(el.height)} onChange={(v) => update({ height: Math.max(10, Number(v)) })} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <PropInput label="Rotation" value={el.rotation} onChange={(v) => update({ rotation: Number(v) })} step={1} />
          <PropInput label="Opacity" value={el.opacity} onChange={(v) => update({ opacity: Math.min(1, Math.max(0, Number(v))) })} step={0.1} min={0} max={1} />
        </div>

        {/* Text-specific properties */}
        {(el.type === 'text' || el.type === 'button') && (() => {
          const t = el as TextElement | ButtonElement;
          return (
            <>
              <SectionTitle>Text</SectionTitle>
              <PropInput
                label="Content"
                value={t.content}
                onChange={(v) => update({ content: v } as Partial<CanvasElement>)}
                type="text"
              />
              <PropInput
                label="Font Family"
                value={t.fontFamily}
                onChange={(v) => update({ fontFamily: v } as Partial<CanvasElement>)}
                type="text"
              />
              <div className="grid grid-cols-2 gap-2">
                <PropInput
                  label="Size"
                  value={t.fontSize}
                  onChange={(v) => update({ fontSize: Number(v) } as Partial<CanvasElement>)}
                  min={1}
                />
                <SelectField
                  label="Weight"
                  value={String(t.fontWeight)}
                  onChange={(v) => update({ fontWeight: Number(v) } as Partial<CanvasElement>)}
                  options={[
                    { value: '100', label: 'Thin' },
                    { value: '300', label: 'Light' },
                    { value: '400', label: 'Regular' },
                    { value: '500', label: 'Medium' },
                    { value: '600', label: 'Semibold' },
                    { value: '700', label: 'Bold' },
                    { value: '900', label: 'Black' },
                  ]}
                />
              </div>
              <ColorField
                label="Color"
                value={t.color}
                onChange={(v) => update({ color: v } as Partial<CanvasElement>)}
              />
              {el.type === 'text' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <PropInput
                      label="Line Height"
                      value={(t as TextElement).lineHeight}
                      onChange={(v) => update({ lineHeight: Number(v) } as Partial<CanvasElement>)}
                      step={0.1}
                    />
                    <PropInput
                      label="Letter Spacing"
                      value={(t as TextElement).letterSpacing}
                      onChange={(v) => update({ letterSpacing: Number(v) } as Partial<CanvasElement>)}
                      step={0.5}
                    />
                  </div>
                  <SelectField
                    label="Align"
                    value={(t as TextElement).textAlign}
                    onChange={(v) => update({ textAlign: v } as Partial<CanvasElement>)}
                    options={[
                      { value: 'left', label: 'Left' },
                      { value: 'center', label: 'Center' },
                      { value: 'right', label: 'Right' },
                      { value: 'justify', label: 'Justify' },
                    ]}
                  />
                </>
              )}
            </>
          );
        })()}

        {/* Fill & Stroke (for rectangle and button - basic color picker) */}
        {(el.type === 'rectangle' || el.type === 'button') && (() => {
          const s = el as RectangleElement | ButtonElement;
          return (
            <>
              <SectionTitle>Fill & Stroke</SectionTitle>
              <ColorField label="Fill" value={s.fill} onChange={(v) => update({ fill: v } as Partial<CanvasElement>)} />
              <ColorField label="Stroke" value={s.stroke} onChange={(v) => update({ stroke: v } as Partial<CanvasElement>)} />
              <div className="grid grid-cols-2 gap-2">
                <PropInput
                  label="Stroke Width"
                  value={s.strokeWidth}
                  onChange={(v) => update({ strokeWidth: Number(v) } as Partial<CanvasElement>)}
                  min={0}
                />
                <PropInput
                  label="Radius"
                  value={s.cornerRadius}
                  onChange={(v) => update({ cornerRadius: Number(v) } as Partial<CanvasElement>)}
                  min={0}
                />
              </div>
            </>
          );
        })()}

        {/* Fill & Stroke for frames - with opacity control */}
        {el.type === 'frame' && (() => {
          const f = el as FrameElement;
          return (
            <>
              <SectionTitle>Fill & Stroke</SectionTitle>
              <EnhancedColorPicker
                label="Fill Color"
                color={f.fill || '#ffffff'}
                opacity={f.fillOpacity ?? 1}
                onColorChange={(v) => update({ fill: v } as Partial<CanvasElement>)}
                onOpacityChange={(v) => update({ fillOpacity: v } as Partial<CanvasElement>)}
              />
              <ColorField label="Stroke" value={f.stroke} onChange={(v) => update({ stroke: v } as Partial<CanvasElement>)} />
              <div className="grid grid-cols-2 gap-2">
                <PropInput
                  label="Stroke Width"
                  value={f.strokeWidth}
                  onChange={(v) => update({ strokeWidth: Number(v) } as Partial<CanvasElement>)}
                  min={0}
                />
                <PropInput
                  label="Radius"
                  value={f.cornerRadius}
                  onChange={(v) => update({ cornerRadius: Number(v) } as Partial<CanvasElement>)}
                  min={0}
                />
              </div>

              {/* Background image for frames */}
              <SectionTitle>Background Image</SectionTitle>
              <BackgroundImageUpload
                backgroundImage={f.backgroundImage}
                onImageChange={(image) => update({ backgroundImage: image } as Partial<CanvasElement>)}
                onRemoveImage={() => update({ backgroundImage: undefined } as Partial<CanvasElement>)}
              />
            </>
          );
        })()}

        {/* Frame layout properties */}
        {el.type === 'frame' && (() => {
          const f = el as FrameElement;
          return (
            <>
              <SectionTitle>Auto Layout</SectionTitle>
              <SelectField
                label="Direction"
                value={f.layoutMode}
                onChange={(v) => update({ layoutMode: v } as Partial<CanvasElement>)}
                options={[
                  { value: 'none', label: 'None' },
                  { value: 'horizontal', label: 'Horizontal' },
                  { value: 'vertical', label: 'Vertical' },
                ]}
              />
              {f.layoutMode !== 'none' && (
                <>
                  <PropInput
                    label="Gap"
                    value={f.spacing}
                    onChange={(v) => update({ spacing: Number(v) } as Partial<CanvasElement>)}
                    min={0}
                  />
                  <SelectField
                    label="Align Items"
                    value={f.alignItems}
                    onChange={(v) => update({ alignItems: v } as Partial<CanvasElement>)}
                    options={[
                      { value: 'start', label: 'Start' },
                      { value: 'center', label: 'Center' },
                      { value: 'end', label: 'End' },
                      { value: 'stretch', label: 'Stretch' },
                    ]}
                  />
                </>
              )}
            </>
          );
        })()}

        {/* Image properties */}
        {el.type === 'image' && (() => {
          const img = el as ImageElement;
          return (
            <>
              <SectionTitle>Image</SectionTitle>
              <PropInput
                label="URL"
                value={img.src}
                onChange={(v) => update({ src: v } as Partial<CanvasElement>)}
                type="text"
              />
              <SelectField
                label="Fit"
                value={img.objectFit}
                onChange={(v) => update({ objectFit: v } as Partial<CanvasElement>)}
                options={[
                  { value: 'cover', label: 'Cover' },
                  { value: 'contain', label: 'Contain' },
                  { value: 'fill', label: 'Fill' },
                ]}
              />
            </>
          );
        })()}

        {/* Button link */}
        {el.type === 'button' && (
          <>
            <SectionTitle>Link</SectionTitle>
            <PropInput
              label="URL"
              value={(el as ButtonElement).href}
              onChange={(v) => update({ href: v } as Partial<CanvasElement>)}
              type="text"
            />
          </>
        )}

        {/* NextUI Component properties - config driven */}
        {el.type === 'component' && (() => {
          const comp = el as ComponentElement;
          const config = componentConfigs[comp.componentType];

          if (!config) {
            return (
              <div className="text-xs text-zinc-500">
                No configuration found for {comp.componentType}
              </div>
            );
          }

          const content = (comp.props._content as Record<string, string>) || {};

          return (
            <>
              {/* Content Fields */}
              {config.contentFields && Object.keys(config.contentFields).length > 0 && (
                <>
                  <SectionTitle>Content</SectionTitle>
                  {Object.entries(config.contentFields)
                    // For Image components, skip 'src' field since we have dedicated upload
                    .filter(([key]) => !(comp.componentType === 'image' && key === 'src'))
                    .map(([key, fieldConfig]) => (
                      <PropInput
                        key={key}
                        label={fieldConfig.label}
                        value={content[key] || ''}
                        onChange={(v) => updateComponentContent(el.id, comp, key, v)}
                        type="text"
                        multiline={fieldConfig.multiline}
                      />
                    ))}
                </>
              )}

              {/* Style Props */}
              {Object.keys(config.props).length > 0 && (
                <>
                  <SectionTitle>Style</SectionTitle>
                  {Object.entries(config.props).map(([key, propConfig]) => (
                    <PropRenderer
                      key={key}
                      config={propConfig}
                      value={comp.props[key]}
                      onChange={(value) => updateComponentProp(el.id, comp, key, value)}
                    />
                  ))}
                </>
              )}

              {/* For Image component type - special image upload that sets src */}
              {comp.componentType === 'image' && (
                <>
                  <SectionTitle>Image Source</SectionTitle>
                  <ImageSourceUpload
                    currentSrc={content.src}
                    onImageChange={(src) => updateComponentContent(el.id, comp, 'src', src)}
                    onRemoveImage={() => updateComponentContent(el.id, comp, 'src', '')}
                  />
                </>
              )}

              {/* Background color and image - not shown for Image components */}
              {comp.componentType !== 'image' && (
                <>
                  <SectionTitle>Appearance</SectionTitle>

                  {/* Enhanced color picker with opacity */}
                  <EnhancedColorPicker
                    label="Background Color"
                    color={comp.fill || ''}
                    opacity={comp.fillOpacity ?? 1}
                    onColorChange={(v) => update({ fill: v } as Partial<CanvasElement>)}
                    onOpacityChange={(v) => update({ fillOpacity: v } as Partial<CanvasElement>)}
                  />

                  {/* Background image upload */}
                  <BackgroundImageUpload
                    backgroundImage={comp.backgroundImage}
                    onImageChange={(image) => update({ backgroundImage: image } as Partial<CanvasElement>)}
                    onRemoveImage={() => update({ backgroundImage: undefined } as Partial<CanvasElement>)}
                  />
                </>
              )}

              <PropInput
                label="Corner Radius"
                value={comp.cornerRadius}
                onChange={(v) => update({ cornerRadius: Number(v) } as Partial<CanvasElement>)}
                min={0}
              />
            </>
          );
        })()}

        {/* Actions */}
        <div className="pt-3 mt-3 border-t border-zinc-700 flex gap-2">
          <button
            onClick={() => duplicateElements([el.id])}
            className="flex-1 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 py-1.5 rounded transition-colors"
          >
            Duplicate
          </button>
          <button
            onClick={() => deleteElements([el.id])}
            className="flex-1 text-xs bg-red-900/50 hover:bg-red-800/50 text-red-300 py-1.5 rounded transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
