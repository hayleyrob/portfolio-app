// Converts canvas element JSON to clean, publishable HTML/CSS
import type { CanvasElement, TextElement, RectangleElement, FrameElement, ImageElement, ButtonElement } from '@/types/editor';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shadowCss(shadow?: { x: number; y: number; blur: number; color: string }): string {
  if (!shadow) return '';
  return `box-shadow: ${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.color};`;
}

function renderTextElement(el: TextElement): string {
  const style = [
    `position: absolute`,
    `left: ${el.x}px`,
    `top: ${el.y}px`,
    `width: ${el.width}px`,
    `font-family: '${el.fontFamily}', sans-serif`,
    `font-size: ${el.fontSize}px`,
    `font-weight: ${el.fontWeight}`,
    `line-height: ${el.lineHeight}`,
    `letter-spacing: ${el.letterSpacing}px`,
    `text-align: ${el.textAlign}`,
    `color: ${el.color}`,
    `opacity: ${el.opacity}`,
    el.textDecoration !== 'none' ? `text-decoration: ${el.textDecoration}` : '',
    el.textTransform !== 'none' ? `text-transform: ${el.textTransform}` : '',
    el.rotation ? `transform: rotate(${el.rotation}deg)` : '',
  ].filter(Boolean).join('; ');

  return `<p style="${style}">${escapeHtml(el.content)}</p>`;
}

function renderRectElement(el: RectangleElement): string {
  const style = [
    `position: absolute`,
    `left: ${el.x}px`,
    `top: ${el.y}px`,
    `width: ${el.width}px`,
    `height: ${el.height}px`,
    `background: ${el.fill}`,
    `border-radius: ${el.cornerRadius}px`,
    `opacity: ${el.opacity}`,
    el.stroke ? `border: ${el.strokeWidth}px solid ${el.stroke}` : '',
    shadowCss(el.shadow),
    el.rotation ? `transform: rotate(${el.rotation}deg)` : '',
  ].filter(Boolean).join('; ');

  return `<div style="${style}"></div>`;
}

function renderFrameElement(el: FrameElement, children: CanvasElement[]): string {
  const layoutStyles: string[] = [];
  if (el.layoutMode !== 'none') {
    layoutStyles.push(`display: flex`);
    layoutStyles.push(`flex-direction: ${el.layoutMode === 'horizontal' ? 'row' : 'column'}`);
    layoutStyles.push(`gap: ${el.spacing}px`);
    layoutStyles.push(`align-items: ${el.alignItems === 'start' ? 'flex-start' : el.alignItems === 'end' ? 'flex-end' : el.alignItems}`);
    layoutStyles.push(`justify-content: ${el.justifyContent === 'start' ? 'flex-start' : el.justifyContent === 'end' ? 'flex-end' : el.justifyContent}`);
  }

  const style = [
    `position: absolute`,
    `left: ${el.x}px`,
    `top: ${el.y}px`,
    `width: ${el.width}px`,
    `height: ${el.height}px`,
    `background: ${el.fill}`,
    `border-radius: ${el.cornerRadius}px`,
    `opacity: ${el.opacity}`,
    `padding: ${el.paddingTop}px ${el.paddingRight}px ${el.paddingBottom}px ${el.paddingLeft}px`,
    el.stroke ? `border: ${el.strokeWidth}px solid ${el.stroke}` : '',
    shadowCss(el.shadow),
    el.rotation ? `transform: rotate(${el.rotation}deg)` : '',
    ...layoutStyles,
  ].filter(Boolean).join('; ');

  const childHtml = children
    .filter((c) => c.visible)
    .sort((a, b) => a.zIndex - b.zIndex)
    .map((c) => renderElement(c, []))
    .join('\n    ');

  return `<div style="${style}">\n    ${childHtml}\n  </div>`;
}

function renderImageElement(el: ImageElement): string {
  const style = [
    `position: absolute`,
    `left: ${el.x}px`,
    `top: ${el.y}px`,
    `width: ${el.width}px`,
    `height: ${el.height}px`,
    `object-fit: ${el.objectFit}`,
    `border-radius: ${el.cornerRadius}px`,
    `opacity: ${el.opacity}`,
    el.stroke ? `border: ${el.strokeWidth}px solid ${el.stroke}` : '',
    el.rotation ? `transform: rotate(${el.rotation}deg)` : '',
  ].filter(Boolean).join('; ');

  return `<img src="${escapeHtml(el.src)}" alt="${escapeHtml(el.name)}" style="${style}" />`;
}

function renderButtonElement(el: ButtonElement): string {
  const style = [
    `position: absolute`,
    `left: ${el.x}px`,
    `top: ${el.y}px`,
    `width: ${el.width}px`,
    `height: ${el.height}px`,
    `background: ${el.fill}`,
    `color: ${el.color}`,
    `border-radius: ${el.cornerRadius}px`,
    `font-family: '${el.fontFamily}', sans-serif`,
    `font-size: ${el.fontSize}px`,
    `font-weight: ${el.fontWeight}`,
    `border: none`,
    `cursor: pointer`,
    `display: flex`,
    `align-items: center`,
    `justify-content: center`,
    `opacity: ${el.opacity}`,
    `text-decoration: none`,
    el.stroke ? `border: ${el.strokeWidth}px solid ${el.stroke}` : '',
    shadowCss(el.shadow),
    el.rotation ? `transform: rotate(${el.rotation}deg)` : '',
  ].filter(Boolean).join('; ');

  if (el.href) {
    return `<a href="${escapeHtml(el.href)}" style="${style}">${escapeHtml(el.content)}</a>`;
  }
  return `<button style="${style}">${escapeHtml(el.content)}</button>`;
}

function renderElement(el: CanvasElement, allElements: CanvasElement[]): string {
  switch (el.type) {
    case 'text': return renderTextElement(el);
    case 'rectangle': return renderRectElement(el);
    case 'frame': {
      const children = allElements.filter((c) => c.parentId === el.id);
      return renderFrameElement(el, children);
    }
    case 'image': return renderImageElement(el);
    case 'button': return renderButtonElement(el);
    default: return '';
  }
}

export function renderCanvasToHtml(
  elements: CanvasElement[],
  title: string = 'My Portfolio',
  backgroundColor: string = '#ffffff'
): string {
  // Only render top-level elements (children are rendered inside their parent frames)
  const topLevel = elements
    .filter((el) => el.visible && !el.parentId)
    .sort((a, b) => a.zIndex - b.zIndex);

  const bodyContent = topLevel.map((el) => renderElement(el, elements)).join('\n  ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', sans-serif;
      background: ${backgroundColor};
      min-height: 100vh;
      position: relative;
    }
  </style>
</head>
<body>
  ${bodyContent}
</body>
</html>`;
}
