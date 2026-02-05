'use client';

import { useRef, useCallback, useEffect, useState } from 'react';
import { useEditorStore } from '@/store/editor-store';
import type { CanvasElement, TextElement, ButtonElement, ImageElement, ComponentElement, FrameElement } from '@/types/editor';
import {
  colorValues,
  getComponentBgColor,
  getComponentTextColor,
  getComponentBorder,
  getRadiusValue,
  getShadowValue,
} from '@/lib/component-config';

// Render a single element on the canvas
function CanvasElementView({
  element,
  isSelected,
  onSelect,
  onDragStart,
}: {
  element: CanvasElement;
  isSelected: boolean;
  onSelect: (id: string, multi: boolean) => void;
  onDragStart: (id: string, e: React.MouseEvent) => void;
}) {
  if (!element.visible) return null;

  const baseStyle: React.CSSProperties = {
    position: 'absolute',
    left: element.x,
    top: element.y,
    width: element.width,
    height: element.height,
    opacity: element.opacity,
    transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
    zIndex: element.zIndex,
    cursor: element.locked ? 'not-allowed' : 'move',
    outline: isSelected ? '2px solid #3b82f6' : undefined,
    outlineOffset: isSelected ? '1px' : undefined,
    userSelect: 'none',
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (element.locked) return;
    onSelect(element.id, e.shiftKey || e.metaKey);
    onDragStart(element.id, e);
  };

  switch (element.type) {
    case 'text': {
      const t = element as TextElement;
      return (
        <div
          style={{
            ...baseStyle,
            fontFamily: `'${t.fontFamily}', sans-serif`,
            fontSize: t.fontSize,
            fontWeight: t.fontWeight,
            lineHeight: t.lineHeight,
            letterSpacing: t.letterSpacing,
            textAlign: t.textAlign,
            color: t.color,
            textDecoration: t.textDecoration !== 'none' ? t.textDecoration : undefined,
            textTransform: t.textTransform !== 'none' ? t.textTransform : undefined,
            display: 'flex',
            alignItems: 'flex-start',
            overflow: 'hidden',
          }}
          onMouseDown={handleMouseDown}
        >
          {t.content}
        </div>
      );
    }

    case 'rectangle': {
      const r = element;
      return (
        <div
          style={{
            ...baseStyle,
            background: r.fill,
            borderRadius: r.cornerRadius,
            border: r.stroke ? `${r.strokeWidth}px solid ${r.stroke}` : undefined,
            boxShadow: r.shadow ? `${r.shadow.x}px ${r.shadow.y}px ${r.shadow.blur}px ${r.shadow.color}` : undefined,
          }}
          onMouseDown={handleMouseDown}
        />
      );
    }

    case 'frame': {
      const f = element as FrameElement;
      const layoutStyle: React.CSSProperties = {};
      if (f.layoutMode !== 'none') {
        layoutStyle.display = 'flex';
        layoutStyle.flexDirection = f.layoutMode === 'horizontal' ? 'row' : 'column';
        layoutStyle.gap = f.spacing;
        layoutStyle.alignItems = f.alignItems === 'start' ? 'flex-start' : f.alignItems === 'end' ? 'flex-end' : f.alignItems;
        layoutStyle.justifyContent = f.justifyContent === 'start' ? 'flex-start' : f.justifyContent === 'end' ? 'flex-end' : f.justifyContent;
      }

      // Convert hex fill to rgba with opacity
      const hexToRgbaFrame = (hex: string, alpha: number) => {
        if (!hex || !hex.startsWith('#') || hex.length < 7) return hex;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      };

      const frameFill = f.fill || '#ffffff';
      const frameOpacity = f.fillOpacity ?? 1;
      const frameBgColor = frameFill.startsWith('#') && frameFill.length >= 7
        ? hexToRgbaFrame(frameFill, frameOpacity)
        : frameFill;

      // Build background style with optional image
      const bgImage = f.backgroundImage;
      const frameBackgroundStyle: React.CSSProperties = {
        backgroundColor: frameBgColor,
      };

      if (bgImage?.src) {
        frameBackgroundStyle.backgroundImage = `url(${bgImage.src})`;
        frameBackgroundStyle.backgroundSize = bgImage.size;
        frameBackgroundStyle.backgroundPosition = bgImage.position.replace('-', ' ');
        frameBackgroundStyle.backgroundRepeat = 'no-repeat';
      }

      return (
        <div
          style={{
            ...baseStyle,
            ...frameBackgroundStyle,
            borderRadius: f.cornerRadius,
            border: f.stroke ? `${f.strokeWidth}px solid ${f.stroke}` : undefined,
            padding: `${f.paddingTop}px ${f.paddingRight}px ${f.paddingBottom}px ${f.paddingLeft}px`,
            boxShadow: f.shadow ? `${f.shadow.x}px ${f.shadow.y}px ${f.shadow.blur}px ${f.shadow.color}` : undefined,
            ...layoutStyle,
          }}
          onMouseDown={handleMouseDown}
        >
          {/* Frame label */}
          <span
            className="absolute -top-5 left-0 text-[10px] text-blue-400 pointer-events-none"
            style={{ display: isSelected ? 'block' : 'none' }}
          >
            {element.name}
          </span>
        </div>
      );
    }

    case 'image': {
      const img = element as ImageElement;
      return (
        <div style={baseStyle} onMouseDown={handleMouseDown}>
          {img.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img.src}
              alt={img.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: img.objectFit,
                borderRadius: img.cornerRadius,
                pointerEvents: 'none',
              }}
            />
          ) : (
            <div className="w-full h-full bg-zinc-700 rounded flex items-center justify-center text-zinc-400 text-xs border-2 border-dashed border-zinc-600">
              No image
            </div>
          )}
        </div>
      );
    }

    case 'button': {
      const btn = element as ButtonElement;
      return (
        <div
          style={{
            ...baseStyle,
            background: btn.fill,
            color: btn.color,
            borderRadius: btn.cornerRadius,
            fontFamily: `'${btn.fontFamily}', sans-serif`,
            fontSize: btn.fontSize,
            fontWeight: btn.fontWeight,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: btn.stroke ? `${btn.strokeWidth}px solid ${btn.stroke}` : undefined,
            boxShadow: btn.shadow ? `${btn.shadow.x}px ${btn.shadow.y}px ${btn.shadow.blur}px ${btn.shadow.color}` : undefined,
          }}
          onMouseDown={handleMouseDown}
        >
          {btn.content}
        </div>
      );
    }

    case 'component': {
      const comp = element as ComponentElement;
      return (
        <div
          style={{
            ...baseStyle,
            // Don't set background here - let ComponentPreview handle it
            // This allows opacity and background images to work correctly
            background: 'transparent',
            borderRadius: comp.cornerRadius || 8,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
          onMouseDown={handleMouseDown}
        >
          {/* Component preview handles all background styling */}
          <ComponentPreview component={comp} />
        </div>
      );
    }

    default:
      return null;
  }
}

// Preview renderer for NextUI components
function ComponentPreview({ component }: { component: ComponentElement }) {
  const { componentType, props } = component;

  // Extract props with defaults
  const variant = (props.variant as string) || 'solid';
  const color = (props.color as string) || 'primary';
  const size = (props.size as string) || 'md';
  const radius = (props.radius as string) || 'md';
  const shadow = (props.shadow as string) || 'none';
  const isSelected = props.isSelected ?? true;
  const isDisabled = props.isDisabled ?? false;

  // Get content from props._content
  const contentData = (props._content as Record<string, string>) || {};

  // === Helper functions for custom colors ===
  // Convert hex to rgba with opacity
  const hexToRgba = (hex: string, alpha: number) => {
    if (!hex || !hex.startsWith('#') || hex.length < 7) return hex;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  // Calculate luminance to determine if color is dark
  const getLuminance = (hex: string): number => {
    if (!hex || !hex.startsWith('#') || hex.length < 7) return 1;
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  // === Custom color from fill/fillOpacity ===
  const customFill = component.fill;
  const customOpacity = component.fillOpacity ?? 1;
  const hasCustomColor = customFill && customFill !== '#ffffff' && customFill !== '';

  // Custom background color with opacity
  const customBgColor = hasCustomColor ? hexToRgba(customFill, customOpacity) : undefined;

  // Determine if custom color is dark (for text contrast)
  const isCustomColorDark = hasCustomColor ? getLuminance(customFill) < 0.5 : false;

  // Text color for custom backgrounds
  const customTextColor = isCustomColorDark ? '#ffffff' : '#18181b';

  // Compute styles using helper functions (default NextUI styling)
  const bgColor = getComponentBgColor(variant, color);
  const textColor = getComponentTextColor(variant, color);
  const borderStyle = getComponentBorder(variant, color);
  const radiusValue = getRadiusValue(radius);
  const shadowValue = getShadowValue(shadow);
  const rawColor = colorValues[color] || colorValues.primary;

  // Use custom color or fall back to default
  const effectiveBgColor = customBgColor || bgColor;
  const effectiveTextColor = hasCustomColor ? customTextColor : textColor;
  const effectiveAccentColor = hasCustomColor ? customFill : rawColor;

  // Size mappings
  const sizeClasses: Record<string, { text: string; padding: string; height: string }> = {
    sm: { text: 'text-xs', padding: 'px-3 py-1', height: 'h-8' },
    md: { text: 'text-sm', padding: 'px-4 py-2', height: 'h-10' },
    lg: { text: 'text-base', padding: 'px-5 py-2.5', height: 'h-12' },
  };
  const sizeStyle = sizeClasses[size] || sizeClasses.md;

  // Disabled styling
  const disabledStyle = isDisabled ? { opacity: 0.5, pointerEvents: 'none' as const } : {};

  switch (componentType) {
    case 'button':
      return (
        <div
          className={`w-full h-full flex items-center justify-center font-medium ${sizeStyle.text}`}
          style={{
            background: effectiveBgColor,
            color: effectiveTextColor,
            border: hasCustomColor ? 'none' : borderStyle,
            borderRadius: radiusValue,
            boxShadow: variant === 'shadow' ? shadowValue : undefined,
            ...disabledStyle,
          }}
        >
          {contentData.text || 'Button'}
        </div>
      );

    case 'button-group':
      return (
        <div className="w-full h-full flex" style={{ borderRadius: radiusValue, overflow: 'hidden' }}>
          {['One', 'Two', 'Three'].map((label, i) => (
            <div
              key={i}
              className={`flex-1 flex items-center justify-center font-medium ${sizeStyle.text}`}
              style={{
                background: effectiveBgColor,
                color: effectiveTextColor,
                borderRight: i < 2 ? '1px solid rgba(255,255,255,0.2)' : undefined,
                ...disabledStyle,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      );

    case 'card': {
      // Use component.fill for background override, fallback to white
      const cardBgColor = component.fill || '#ffffff';
      const bgImage = component.backgroundImage;

      const cardBgWithOpacity = cardBgColor && cardBgColor.startsWith('#') && cardBgColor.length >= 7
        ? hexToRgba(cardBgColor, customOpacity)
        : cardBgColor;

      // Determine if background COLOR is dark based on luminance (NOT opacity)
      const colorLuminance = getLuminance(cardBgColor);
      const isColorDark = colorLuminance < 0.5;
      // Use dark text on light backgrounds, light text on dark backgrounds or images
      const isDarkBg = isColorDark || !!bgImage?.src;

      // Text colors stay constant - only background opacity changes
      const cardTextColor = isDarkBg ? '#ffffff' : '#18181b';
      const cardSubTextColor = isDarkBg ? 'rgba(255,255,255,0.85)' : '#52525b';
      const cardBorderColor = isDarkBg ? 'rgba(255,255,255,0.2)' : '#f4f4f5';
      const cardPlaceholderBg = isDarkBg ? 'rgba(255,255,255,0.15)' : '#f4f4f5';
      const cardPlaceholderBgLight = isDarkBg ? 'rgba(255,255,255,0.08)' : '#e4e4e7';

      // Build background style
      const backgroundStyle: React.CSSProperties = {
        backgroundColor: cardBgWithOpacity,
        borderRadius: radiusValue,
        boxShadow: getShadowValue(shadow || 'md'),
      };

      // Add background image if present
      if (bgImage?.src) {
        backgroundStyle.backgroundImage = `url(${bgImage.src})`;
        backgroundStyle.backgroundSize = bgImage.size;
        backgroundStyle.backgroundPosition = bgImage.position.replace('-', ' ');
        backgroundStyle.backgroundRepeat = 'no-repeat';
      }

      return (
        <div
          className="w-full h-full flex flex-col p-3 relative overflow-hidden"
          style={backgroundStyle}
        >
          {/* Optional overlay for better text readability on images */}
          {bgImage?.src && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ backgroundColor: cardBgWithOpacity }}
            />
          )}
          {/* Content container */}
          <div className="relative z-10 flex flex-col flex-1">
            {contentData.header && (
              <div className="font-medium text-sm mb-2" style={{ color: cardTextColor }}>{contentData.header}</div>
            )}
            {!contentData.header && <div className="w-full h-16 rounded mb-2" style={{ backgroundColor: cardPlaceholderBg }} />}
            <div className="flex-1 text-xs" style={{ color: cardSubTextColor }}>
              {contentData.body || (
                <>
                  <div className="h-3 w-3/4 rounded mb-1" style={{ backgroundColor: cardPlaceholderBgLight }} />
                  <div className="h-2 w-1/2 rounded" style={{ backgroundColor: cardPlaceholderBg }} />
                </>
              )}
            </div>
            {contentData.footer && (
              <div className="text-xs mt-2 pt-2" style={{ color: cardSubTextColor, borderTop: `1px solid ${cardBorderColor}` }}>{contentData.footer}</div>
            )}
          </div>
        </div>
      );
    }

    case 'input': {
      const inputBg = hasCustomColor ? customBgColor : (variant === 'flat' ? '#f4f4f5' : variant === 'faded' ? '#fafafa' : 'transparent');
      const inputTextColor = hasCustomColor && isCustomColorDark ? 'rgba(255,255,255,0.6)' : '#a1a1aa';
      const inputLabelColor = hasCustomColor && isCustomColorDark ? 'rgba(255,255,255,0.7)' : '#71717a';

      // Build border styles without mixing shorthand and longhand
      const inputBorderStyle: React.CSSProperties = {};
      if (hasCustomColor) {
        // No border for custom colors
      } else if (variant === 'underlined') {
        inputBorderStyle.borderTop = 'none';
        inputBorderStyle.borderRight = 'none';
        inputBorderStyle.borderBottom = '2px solid #e4e4e7';
        inputBorderStyle.borderLeft = 'none';
      } else if (variant === 'bordered') {
        inputBorderStyle.borderTop = '2px solid #e4e4e7';
        inputBorderStyle.borderRight = '2px solid #e4e4e7';
        inputBorderStyle.borderBottom = '2px solid #e4e4e7';
        inputBorderStyle.borderLeft = '2px solid #e4e4e7';
      } else {
        inputBorderStyle.borderTop = '1px solid #e4e4e7';
        inputBorderStyle.borderRight = '1px solid #e4e4e7';
        inputBorderStyle.borderBottom = '1px solid #e4e4e7';
        inputBorderStyle.borderLeft = '1px solid #e4e4e7';
      }

      return (
        <div
          className={`w-full h-full flex flex-col justify-center px-3 ${sizeStyle.text}`}
          style={{
            background: inputBg,
            ...inputBorderStyle,
            borderRadius: variant === 'underlined' ? 0 : radiusValue,
          }}
        >
          {contentData.label && <span className="text-[10px] mb-0.5" style={{ color: inputLabelColor }}>{contentData.label}</span>}
          <span style={{ color: inputTextColor }}>{contentData.placeholder || 'Enter text...'}</span>
        </div>
      );
    }

    case 'textarea': {
      const textareaBg = hasCustomColor ? customBgColor : (variant === 'flat' ? '#f4f4f5' : 'transparent');
      const textareaTextColor = hasCustomColor && isCustomColorDark ? 'rgba(255,255,255,0.6)' : '#a1a1aa';
      const textareaLabelColor = hasCustomColor && isCustomColorDark ? 'rgba(255,255,255,0.7)' : '#71717a';
      const textareaBorder = hasCustomColor ? 'none' : (variant === 'bordered' ? '2px solid #e4e4e7' : '1px solid #e4e4e7');
      return (
        <div
          className={`w-full h-full flex flex-col p-3 ${sizeStyle.text}`}
          style={{
            background: textareaBg,
            borderTop: textareaBorder,
            borderRight: textareaBorder,
            borderBottom: textareaBorder,
            borderLeft: textareaBorder,
            borderRadius: radiusValue,
          }}
        >
          {contentData.label && <span className="text-[10px] mb-1" style={{ color: textareaLabelColor }}>{contentData.label}</span>}
          <span style={{ color: textareaTextColor }}>{contentData.placeholder || 'Enter text...'}</span>
        </div>
      );
    }

    case 'select': {
      const selectBg = hasCustomColor ? customBgColor : (variant === 'flat' ? '#f4f4f5' : 'transparent');
      const selectTextColor = hasCustomColor && isCustomColorDark ? 'rgba(255,255,255,0.6)' : '#a1a1aa';
      const selectLabelColor = hasCustomColor && isCustomColorDark ? 'rgba(255,255,255,0.7)' : '#71717a';
      const selectBorder = hasCustomColor ? 'none' : (variant === 'bordered' ? '2px solid #e4e4e7' : '1px solid #e4e4e7');
      return (
        <div
          className={`w-full h-full flex items-center justify-between px-3 ${sizeStyle.text}`}
          style={{
            background: selectBg,
            borderTop: selectBorder,
            borderRight: selectBorder,
            borderBottom: selectBorder,
            borderLeft: selectBorder,
            borderRadius: radiusValue,
          }}
        >
          <div className="flex flex-col">
            {contentData.label && <span className="text-[10px]" style={{ color: selectLabelColor }}>{contentData.label}</span>}
            <span style={{ color: selectTextColor }}>{contentData.placeholder || 'Select option'}</span>
          </div>
          <span style={{ color: selectTextColor }}>▼</span>
        </div>
      );
    }

    case 'checkbox':
      return (
        <div className="w-full h-full flex items-center gap-2" style={disabledStyle}>
          <div
            className="w-5 h-5 flex items-center justify-center"
            style={{
              background: isSelected ? effectiveAccentColor : 'transparent',
              border: isSelected ? 'none' : '2px solid #d4d4d8',
              borderRadius: radiusValue > 9000 ? 9999 : Math.min(radiusValue, 4),
            }}
          >
            {isSelected && (
              <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </div>
          <span className="text-sm text-zinc-700">{contentData.label || 'Checkbox'}</span>
        </div>
      );

    case 'radio-group': {
      const orientation = (props.orientation as string) || 'vertical';
      return (
        <div
          className={`w-full h-full flex gap-2 ${orientation === 'vertical' ? 'flex-col' : 'flex-row items-center'}`}
          style={disabledStyle}
        >
          {contentData.label && <span className="text-xs text-zinc-500 mb-1">{contentData.label}</span>}
          {['Option 1', 'Option 2', 'Option 3'].map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded-full flex items-center justify-center"
                style={{
                  border: i === 0 ? `2px solid ${effectiveAccentColor}` : '2px solid #d4d4d8',
                }}
              >
                {i === 0 && <div className="w-2 h-2 rounded-full" style={{ background: effectiveAccentColor }} />}
              </div>
              <span className="text-sm text-zinc-700">{label}</span>
            </div>
          ))}
        </div>
      );
    }

    case 'switch':
      return (
        <div className="w-full h-full flex items-center justify-center gap-2" style={disabledStyle}>
          <div
            className="w-11 h-6 rounded-full relative transition-colors"
            style={{ background: isSelected ? effectiveAccentColor : '#d4d4d8' }}
          >
            <div
              className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all"
              style={{ left: isSelected ? 'calc(100% - 22px)' : '2px' }}
            />
          </div>
          {contentData.label && <span className="text-sm text-zinc-700">{contentData.label}</span>}
        </div>
      );

    case 'slider': {
      const value = parseInt(contentData.value || '50', 10);
      return (
        <div className="w-full h-full flex flex-col justify-center px-2" style={disabledStyle}>
          {contentData.label && <span className="text-xs text-zinc-500 mb-2">{contentData.label}</span>}
          <div className="w-full h-1 bg-zinc-200 rounded relative">
            <div
              className="absolute left-0 top-0 h-full rounded"
              style={{ background: effectiveAccentColor, width: `${value}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow border-2"
              style={{ left: `${value}%`, transform: 'translate(-50%, -50%)', borderColor: effectiveAccentColor }}
            />
          </div>
        </div>
      );
    }

    case 'avatar': {
      const avatarSize = size === 'sm' ? 32 : size === 'lg' ? 56 : 40;
      const isBordered = props.isBordered ?? false;
      const avatarBg = hasCustomColor ? customFill : (color === 'default' ? '#71717a' : rawColor);
      return (
        <div
          className="w-full h-full flex items-center justify-center"
        >
          <div
            className="flex items-center justify-center text-white font-bold overflow-hidden"
            style={{
              width: avatarSize,
              height: avatarSize,
              background: contentData.src ? undefined : avatarBg,
              borderRadius: radiusValue,
              border: isBordered ? `2px solid ${effectiveAccentColor}` : undefined,
            }}
          >
            {contentData.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={contentData.src} alt={contentData.name || 'Avatar'} className="w-full h-full object-cover" />
            ) : (
              (contentData.name || 'U').charAt(0).toUpperCase()
            )}
          </div>
        </div>
      );
    }

    case 'chip':
      return (
        <div
          className={`w-full h-full flex items-center justify-center font-medium ${sizeStyle.text}`}
          style={{
            background: effectiveBgColor,
            color: effectiveTextColor,
            border: hasCustomColor ? 'none' : borderStyle,
            borderRadius: radiusValue,
          }}
        >
          {variant === 'dot' && <div className="w-2 h-2 rounded-full mr-1.5" style={{ background: effectiveAccentColor }} />}
          {contentData.text || 'Chip'}
        </div>
      );

    case 'progress': {
      const progressValue = parseInt(contentData.value || '66', 10);
      const isIndeterminate = props.isIndeterminate ?? false;
      const isStriped = props.isStriped ?? false;
      const progressColor = effectiveAccentColor;
      return (
        <div className="w-full h-full flex flex-col justify-center">
          {contentData.label && (
            <div className="flex justify-between mb-1">
              <span className="text-xs text-zinc-500">{contentData.label}</span>
              {Boolean(props.showValueLabel) && <span className="text-xs text-zinc-500">{progressValue}%</span>}
            </div>
          )}
          <div
            className="w-full bg-zinc-200 overflow-hidden"
            style={{
              height: size === 'sm' ? 4 : size === 'lg' ? 8 : 6,
              borderRadius: radiusValue,
            }}
          >
            <div
              className={`h-full ${isIndeterminate ? 'animate-pulse' : ''}`}
              style={{
                background: isStriped
                  ? `repeating-linear-gradient(45deg, ${progressColor}, ${progressColor} 10px, ${progressColor}dd 10px, ${progressColor}dd 20px)`
                  : progressColor,
                width: isIndeterminate ? '100%' : `${progressValue}%`,
                borderRadius: radiusValue,
              }}
            />
          </div>
        </div>
      );
    }

    case 'skeleton':
      return (
        <div
          className="w-full h-full bg-zinc-200 animate-pulse"
          style={{ borderRadius: radiusValue }}
        />
      );

    case 'divider': {
      const orientation = (props.orientation as string) || 'horizontal';
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div
            style={{
              background: '#d4d4d8',
              width: orientation === 'horizontal' ? '100%' : 1,
              height: orientation === 'horizontal' ? 1 : '100%',
            }}
          />
        </div>
      );
    }

    case 'spacer':
      return <div className="w-full h-full" />;

    case 'tabs': {
      const tabVariant = variant || 'solid';
      const activeTabBg = hasCustomColor ? customBgColor : bgColor;
      const activeTabText = hasCustomColor ? customTextColor : textColor;
      const activeTabAccent = effectiveAccentColor;
      return (
        <div
          className={`w-full h-full flex items-end ${tabVariant === 'underlined' ? 'border-b border-zinc-200' : ''}`}
          style={disabledStyle}
        >
          {['Tab 1', 'Tab 2', 'Tab 3'].map((label, i) => (
            <div
              key={i}
              className={`px-4 py-2 font-medium ${sizeStyle.text} cursor-pointer`}
              style={{
                background: i === 0 && tabVariant !== 'underlined' ? activeTabBg : 'transparent',
                color: i === 0 ? (tabVariant === 'underlined' ? activeTabAccent : activeTabText) : '#71717a',
                borderBottom: i === 0 && tabVariant === 'underlined' ? `2px solid ${activeTabAccent}` : undefined,
                borderRadius: tabVariant !== 'underlined' ? `${radiusValue}px ${radiusValue}px 0 0` : undefined,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      );
    }

    case 'breadcrumbs':
      return (
        <div className={`w-full h-full flex items-center gap-1 ${sizeStyle.text} text-zinc-500`} style={disabledStyle}>
          <span className="text-zinc-400 hover:text-zinc-600 cursor-pointer">Home</span>
          <span>/</span>
          <span className="text-zinc-400 hover:text-zinc-600 cursor-pointer">Page</span>
          <span>/</span>
          <span style={{ color: effectiveAccentColor }}>Current</span>
        </div>
      );

    case 'pagination': {
      const showControls = props.showControls ?? true;
      return (
        <div className={`w-full h-full flex items-center justify-center gap-1 ${sizeStyle.text}`} style={disabledStyle}>
          {showControls && <div className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:bg-zinc-100 rounded cursor-pointer">‹</div>}
          <div
            className="w-8 h-8 flex items-center justify-center rounded cursor-pointer"
            style={{ background: effectiveBgColor, color: effectiveTextColor }}
          >
            1
          </div>
          <div className="w-8 h-8 flex items-center justify-center text-zinc-600 hover:bg-zinc-100 rounded cursor-pointer">2</div>
          <div className="w-8 h-8 flex items-center justify-center text-zinc-600 hover:bg-zinc-100 rounded cursor-pointer">3</div>
          {showControls && <div className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:bg-zinc-100 rounded cursor-pointer">›</div>}
        </div>
      );
    }

    case 'heading': {
      const headingSize = (props.size as string) || 'h2';
      const fontSizes: Record<string, string> = {
        h1: 'text-4xl', h2: 'text-3xl', h3: 'text-2xl',
        h4: 'text-xl', h5: 'text-lg', h6: 'text-base',
      };
      // For text components, use custom fill as text color
      const headingColor = hasCustomColor ? customFill : '#18181b';
      return (
        <div
          className={`w-full h-full flex items-center font-bold ${fontSizes[headingSize] || 'text-2xl'}`}
          style={{ color: headingColor }}
        >
          {contentData.text || 'Heading'}
        </div>
      );
    }

    case 'paragraph': {
      const paraSize = sizeStyle.text;
      // For text components, use custom fill as text color
      const paragraphColor = hasCustomColor ? customFill : '#52525b';
      return (
        <div
          className={`w-full h-full flex items-start leading-relaxed ${paraSize}`}
          style={{ color: paragraphColor }}
        >
          {contentData.text || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'}
        </div>
      );
    }

    case 'code': {
      // For code, use custom fill as background color
      const codeBg = hasCustomColor ? customBgColor : '#18181b';
      const codeText = hasCustomColor && !isCustomColorDark ? '#18181b' : '#4ade80';
      return (
        <div
          className={`w-full h-full font-mono p-2 overflow-hidden ${sizeStyle.text}`}
          style={{ backgroundColor: codeBg, color: codeText, borderRadius: radiusValue }}
        >
          {contentData.code || 'const hello = "world";'}
        </div>
      );
    }

    case 'link': {
      const underline = (props.underline as string) || 'none';
      // For link, use custom fill as text color
      const linkColor = hasCustomColor ? customFill : rawColor;
      return (
        <div
          className={`w-full h-full flex items-center ${sizeStyle.text} cursor-pointer`}
          style={{
            color: linkColor,
            textDecoration: underline === 'always' ? 'underline' : 'none',
            ...disabledStyle,
          }}
        >
          {contentData.text || 'Link'}
          {Boolean(props.isExternal) && <span className="ml-1">↗</span>}
        </div>
      );
    }

    case 'image': {
      const isBlurred = props.isBlurred ?? false;
      const isZoomed = props.isZoomed ?? false;
      return (
        <div
          className="w-full h-full overflow-hidden"
          style={{
            borderRadius: radiusValue,
            boxShadow: shadowValue,
          }}
        >
          {contentData.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={contentData.src}
              alt={contentData.alt || 'Image'}
              className={`w-full h-full object-cover ${isZoomed ? 'scale-110' : ''}`}
              style={{ filter: isBlurred ? 'blur(20px)' : undefined }}
            />
          ) : (
            <div className="w-full h-full bg-zinc-200 flex items-center justify-center text-zinc-400 text-xs">
              No image
            </div>
          )}
        </div>
      );
    }

    case 'modal': {
      const modalRadius = getRadiusValue((props.radius as string) || 'lg');
      const modalShadow = getShadowValue((props.shadow as string) || 'lg');
      // Use custom fill for modal background
      const modalBg = hasCustomColor ? customBgColor : '#ffffff';
      const modalTextColor = hasCustomColor && isCustomColorDark ? '#ffffff' : '#18181b';
      const modalSubTextColor = hasCustomColor && isCustomColorDark ? 'rgba(255,255,255,0.7)' : '#71717a';
      const modalBorderColor = hasCustomColor && isCustomColorDark ? 'rgba(255,255,255,0.2)' : '#e4e4e7';
      return (
        <div
          className="w-full h-full flex flex-col"
          style={{ backgroundColor: modalBg, borderRadius: modalRadius, boxShadow: modalShadow }}
        >
          <div className="p-3 font-medium text-sm" style={{ color: modalTextColor, borderBottom: `1px solid ${modalBorderColor}` }}>
            {contentData.title || 'Modal Title'}
          </div>
          <div className="flex-1 p-3 text-xs overflow-auto" style={{ color: modalSubTextColor }}>
            {contentData.body || 'Modal content...'}
          </div>
          <div className="p-3 flex justify-end gap-2" style={{ borderTop: `1px solid ${modalBorderColor}` }}>
            <div className="px-3 py-1 bg-zinc-200 rounded text-xs cursor-pointer hover:bg-zinc-300">Cancel</div>
            <div
              className="px-3 py-1 text-white rounded text-xs cursor-pointer"
              style={{ background: effectiveAccentColor }}
            >
              Confirm
            </div>
          </div>
        </div>
      );
    }

    case 'tooltip':
    case 'popover': {
      // Use custom fill for tooltip background
      const tooltipBg = hasCustomColor ? customBgColor : (color === 'default' ? '#27272a' : rawColor);
      const tooltipText = hasCustomColor ? customTextColor : '#ffffff';
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div
            className={`px-2 py-1 ${sizeStyle.text}`}
            style={{
              background: tooltipBg,
              color: tooltipText,
              borderRadius: radiusValue,
              boxShadow: shadowValue,
            }}
          >
            {contentData.content || contentData.title || (componentType === 'tooltip' ? 'Tooltip' : 'Popover')}
          </div>
        </div>
      );
    }

    default:
      return (
        <div className="w-full h-full flex items-center justify-center text-zinc-400 text-xs">
          {componentType}
        </div>
      );
  }
}

// Resize handle component
function ResizeHandle({
  position,
  onResizeStart,
}: {
  position: 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';
  onResizeStart: (position: string, e: React.MouseEvent) => void;
}) {
  const cursors: Record<string, string> = {
    nw: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', se: 'nwse-resize',
    n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize',
  };
  const posStyles: Record<string, React.CSSProperties> = {
    nw: { top: -5, left: -5 }, ne: { top: -5, right: -5 },
    sw: { bottom: -5, left: -5 }, se: { bottom: -5, right: -5 },
    n: { top: -5, left: '50%', transform: 'translateX(-50%)' },
    s: { bottom: -5, left: '50%', transform: 'translateX(-50%)' },
    e: { right: -5, top: '50%', transform: 'translateY(-50%)' },
    w: { left: -5, top: '50%', transform: 'translateY(-50%)' },
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onResizeStart(position, e);
  };

  return (
    <div
      className="absolute w-[10px] h-[10px] bg-white border-2 border-blue-500 rounded-sm"
      style={{ ...posStyles[position], cursor: cursors[position], pointerEvents: 'auto' }}
      onMouseDown={handleMouseDown}
    />
  );
}

export default function Canvas() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const elements = useEditorStore((s) => s.elements);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const activeTool = useEditorStore((s) => s.activeTool);
  const zoom = useEditorStore((s) => s.zoom);
  const panX = useEditorStore((s) => s.panX);
  const panY = useEditorStore((s) => s.panY);
  const showGrid = useEditorStore((s) => s.showGrid);
  const selectElement = useEditorStore((s) => s.selectElement);
  const moveElement = useEditorStore((s) => s.moveElement);
  const resizeElement = useEditorStore((s) => s.resizeElement);
  const addElement = useEditorStore((s) => s.addElement);
  const updateElement = useEditorStore((s) => s.updateElement);
  const deleteElements = useEditorStore((s) => s.deleteElements);
  const duplicateElements = useEditorStore((s) => s.duplicateElements);
  const setZoom = useEditorStore((s) => s.setZoom);
  const setPan = useEditorStore((s) => s.setPan);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);
  const selectAll = useEditorStore((s) => s.selectAll);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const bringForward = useEditorStore((s) => s.bringForward);
  const sendBackward = useEditorStore((s) => s.sendBackward);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const addComponent = useEditorStore((s) => s.addComponent);

  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragElementStart, setDragElementStart] = useState({ x: 0, y: 0 });
  const [dragElementId, setDragElementId] = useState<string | null>(null);

  const [isResizing, setIsResizing] = useState(false);
  const [resizeDir, setResizeDir] = useState('');
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, w: 0, h: 0, ex: 0, ey: 0 });

  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0, px: 0, py: 0 });

  const [isTextEditing, setIsTextEditing] = useState<string | null>(null);

  // Track if an interaction occurred to prevent click from deselecting
  const interactionOccurredRef = useRef(false);

  // Handle element drag
  const handleDragStart = useCallback((id: string, e: React.MouseEvent) => {
    const el = elements.find((el) => el.id === id);
    if (!el || el.locked) return;
    interactionOccurredRef.current = true;
    setIsDragging(true);
    setDragElementId(id);
    setDragStart({ x: e.clientX, y: e.clientY });
    setDragElementStart({ x: el.x, y: el.y });
    pushHistory();
  }, [elements, pushHistory]);

  // Handle resize start
  const handleResizeStart = useCallback((dir: string, e: React.MouseEvent) => {
    if (selectedIds.length !== 1) return;
    const el = elements.find((el) => el.id === selectedIds[0]);
    if (!el) return;
    interactionOccurredRef.current = true;
    setIsResizing(true);
    setResizeDir(dir);
    setResizeStart({ x: e.clientX, y: e.clientY, w: el.width, h: el.height, ex: el.x, ey: el.y });
    pushHistory();
  }, [selectedIds, elements, pushHistory]);

  // Canvas click - deselect or create element
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    // If an interaction (drag/resize) occurred, don't deselect
    if (interactionOccurredRef.current) {
      interactionOccurredRef.current = false;
      return;
    }

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left - panX) / zoom;
    const y = (e.clientY - rect.top - panY) / zoom;

    if (activeTool === 'select' || activeTool === 'hand') {
      selectElement(null);
      setIsTextEditing(null);
      return;
    }

    // Create element at click position
    if (activeTool === 'text' || activeTool === 'rectangle' || activeTool === 'frame' || activeTool === 'button' || activeTool === 'image') {
      addElement(activeTool, x, y);
    }
  }, [activeTool, zoom, panX, panY, selectElement, addElement]);

  // Double-click to edit text
  const handleDoubleClick = useCallback(() => {
    if (selectedIds.length !== 1) return;
    const el = elements.find((el) => el.id === selectedIds[0]);
    if (el && (el.type === 'text' || el.type === 'button')) {
      setIsTextEditing(el.id);
    }
  }, [selectedIds, elements]);

  // Mouse move handler
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && dragElementId) {
        const dx = (e.clientX - dragStart.x) / zoom;
        const dy = (e.clientY - dragStart.y) / zoom;
        // Shift constrains to axis
        let newX = dragElementStart.x + dx;
        let newY = dragElementStart.y + dy;
        if (e.shiftKey) {
          if (Math.abs(dx) > Math.abs(dy)) {
            newY = dragElementStart.y;
          } else {
            newX = dragElementStart.x;
          }
        }
        moveElement(dragElementId, Math.round(newX), Math.round(newY));
      }

      if (isResizing && selectedIds.length === 1) {
        const dx = (e.clientX - resizeStart.x) / zoom;
        const dy = (e.clientY - resizeStart.y) / zoom;
        let newW = resizeStart.w;
        let newH = resizeStart.h;
        let newX = resizeStart.ex;
        let newY = resizeStart.ey;

        if (resizeDir.includes('e')) newW = resizeStart.w + dx;
        if (resizeDir.includes('w')) { newW = resizeStart.w - dx; newX = resizeStart.ex + dx; }
        if (resizeDir.includes('s')) newH = resizeStart.h + dy;
        if (resizeDir.includes('n')) { newH = resizeStart.h - dy; newY = resizeStart.ey + dy; }

        // Shift to maintain aspect ratio
        if (e.shiftKey) {
          const ratio = resizeStart.w / resizeStart.h;
          if (resizeDir === 'se' || resizeDir === 'nw') {
            newH = newW / ratio;
          }
        }

        resizeElement(selectedIds[0], Math.round(newW), Math.round(newH));
        if (resizeDir.includes('w') || resizeDir.includes('n')) {
          moveElement(selectedIds[0], Math.round(newX), Math.round(newY));
        }
      }

      if (isPanning) {
        const dx = e.clientX - panStart.x;
        const dy = e.clientY - panStart.y;
        setPan(panStart.px + dx, panStart.py + dy);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setDragElementId(null);
      setIsResizing(false);
      setIsPanning(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, isPanning, dragElementId, dragStart, dragElementStart, resizeStart, resizeDir, zoom, panStart, selectedIds, moveElement, resizeElement, setPan]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't handle shortcuts when editing text
      if (isTextEditing) return;
      // Don't interfere with inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const meta = e.metaKey || e.ctrlKey;

      // Tool shortcuts
      if (!meta) {
        switch (e.key.toLowerCase()) {
          case 'v': setActiveTool('select'); return;
          case 'f': setActiveTool('frame'); return;
          case 'r': setActiveTool('rectangle'); return;
          case 't': setActiveTool('text'); return;
          case 'b': setActiveTool('button'); return;
          case 'i': setActiveTool('image'); return;
          case 'h': setActiveTool('hand'); return;
        }
      }

      // Delete
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
        e.preventDefault();
        deleteElements(selectedIds);
        return;
      }

      // Nudge with arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && selectedIds.length > 0) {
        e.preventDefault();
        const amount = e.shiftKey ? 10 : 1;
        selectedIds.forEach((id) => {
          const el = elements.find((el) => el.id === id);
          if (!el || el.locked) return;
          switch (e.key) {
            case 'ArrowUp': moveElement(id, el.x, el.y - amount); break;
            case 'ArrowDown': moveElement(id, el.x, el.y + amount); break;
            case 'ArrowLeft': moveElement(id, el.x - amount, el.y); break;
            case 'ArrowRight': moveElement(id, el.x + amount, el.y); break;
          }
        });
        return;
      }

      if (meta) {
        switch (e.key.toLowerCase()) {
          case 'z':
            e.preventDefault();
            if (e.shiftKey) redo(); else undo();
            return;
          case 'a':
            e.preventDefault();
            selectAll();
            return;
          case 'd':
            e.preventDefault();
            if (selectedIds.length > 0) duplicateElements(selectedIds);
            return;
          case ']':
            e.preventDefault();
            selectedIds.forEach((id) => bringForward(id));
            return;
          case '[':
            e.preventDefault();
            selectedIds.forEach((id) => sendBackward(id));
            return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTextEditing, selectedIds, elements, setActiveTool, deleteElements, moveElement, undo, redo, selectAll, duplicateElements, bringForward, sendBackward]);

  // Scroll to zoom
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      if (e.metaKey || e.ctrlKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.05 : 0.05;
        setZoom(zoom + delta);
      } else {
        // Pan
        setPan(panX - e.deltaX, panY - e.deltaY);
      }
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [zoom, panX, panY, setZoom, setPan]);

  // Pan with middle mouse or space+drag
  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || activeTool === 'hand') {
      e.preventDefault();
      interactionOccurredRef.current = true;
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY, px: panX, py: panY });
    }
  }, [activeTool, panX, panY]);

  const selectedElement = selectedIds.length === 1 ? elements.find((el) => el.id === selectedIds[0]) : null;

  // Handle component drop from Assets panel
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const componentId = e.dataTransfer.getData('componentId');
    if (!componentId) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left - panX) / zoom;
    const y = (e.clientY - rect.top - panY) / zoom;

    addComponent(componentId, x, y);
  }, [addComponent, panX, panY, zoom]);

  return (
    <div
      ref={canvasRef}
      className="flex-1 bg-zinc-800 overflow-hidden relative"
      style={{ cursor: activeTool === 'hand' || isPanning ? 'grab' : activeTool === 'select' ? 'default' : 'crosshair' }}
      onClick={handleCanvasClick}
      onDoubleClick={handleDoubleClick}
      onMouseDown={handleCanvasMouseDown}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Grid overlay */}
      {showGrid && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)
            `,
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
            backgroundPosition: `${panX % (20 * zoom)}px ${panY % (20 * zoom)}px`,
          }}
        />
      )}

      {/* Canvas workspace */}
      <div
        className="absolute"
        style={{
          transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
      >
        {/* Page background (1440x900 default) */}
        <div
          className="bg-white shadow-2xl"
          style={{ width: 1440, height: 900, position: 'relative' }}
        >
          {/* Render elements */}
          {[...elements].sort((a, b) => a.zIndex - b.zIndex).map((el) => (
            <CanvasElementView
              key={el.id}
              element={el}
              isSelected={selectedIds.includes(el.id)}
              onSelect={selectElement}
              onDragStart={handleDragStart}
            />
          ))}

          {/* Resize handles for selected element */}
          {selectedElement && !selectedElement.locked && (
            <div
              className="absolute"
              style={{
                left: selectedElement.x,
                top: selectedElement.y,
                width: selectedElement.width,
                height: selectedElement.height,
                zIndex: 9999,
                pointerEvents: 'none',
              }}
            >
              {(['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'] as const).map((pos) => (
                <ResizeHandle key={pos} position={pos} onResizeStart={handleResizeStart} />
              ))}
            </div>
          )}

          {/* Inline text editing */}
          {isTextEditing && (() => {
            const el = elements.find((e) => e.id === isTextEditing);
            if (!el || (el.type !== 'text' && el.type !== 'button')) return null;
            const textEl = el as TextElement;
            return (
              <textarea
                className="absolute bg-transparent outline-none resize-none border-2 border-blue-400 z-[10000]"
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.width,
                  height: el.height,
                  fontFamily: textEl.fontFamily ? `'${textEl.fontFamily}', sans-serif` : undefined,
                  fontSize: textEl.fontSize,
                  fontWeight: textEl.fontWeight,
                  color: textEl.color || (el.type === 'button' ? (el as ButtonElement).color : '#000'),
                  textAlign: textEl.textAlign || 'left',
                  lineHeight: textEl.lineHeight,
                }}
                value={textEl.content}
                onChange={(e) => updateElement(isTextEditing, { content: e.target.value } as Partial<CanvasElement>)}
                onBlur={() => setIsTextEditing(null)}
                onKeyDown={(e) => { if (e.key === 'Escape') setIsTextEditing(null); }}
                autoFocus
              />
            );
          })()}
        </div>
      </div>

      {/* Position indicator */}
      <div className="absolute bottom-3 left-3 text-[10px] text-zinc-500 font-mono bg-zinc-900/80 px-2 py-1 rounded">
        {Math.round(panX)}, {Math.round(panY)} | {Math.round(zoom * 100)}%
      </div>
    </div>
  );
}
