# Folio - Visual Portfolio Builder

A Figma-inspired visual editor for designing and publishing portfolio websites. Built with Next.js, TypeScript, and Tailwind CSS.

## Features

### Visual Editor (Figma-style)
- **Interactive Canvas** - Click to place elements, drag to move, resize handles on all edges/corners
- **Element Types** - Text, rectangles, frames (containers), buttons, images
- **Layers Panel** - Reorder, rename, show/hide, lock/unlock layers
- **Properties Panel** - Edit position, size, colors, typography, corner radius, opacity, and more
- **Keyboard Shortcuts** - Familiar Figma shortcuts (V/R/T/F/B/I/H for tools, Cmd+Z undo, Cmd+D duplicate, arrow nudge)
- **Inline Text Editing** - Double-click text or buttons to edit content directly on canvas
- **Zoom & Pan** - Scroll to zoom, trackpad/drag to pan, zoom controls in toolbar
- **Grid Overlay** - Toggle snap grid for alignment
- **Undo/Redo** - Full history stack (50 entries)

### Frame Auto-Layout
- Horizontal or vertical flex layout
- Configurable gap, padding, alignment
- Mirrors Figma's auto-layout behavior

### Publishing
- **Preview Mode** - See your site in desktop/tablet/mobile viewports
- **One-Click Publish** - Generates clean semantic HTML/CSS from your canvas
- **Published Sites** - Served at `/api/publish/[slug]`

### Project Management
- Dashboard to create, edit, and delete projects
- Auto-generated URL slugs
- Save/load canvas data via API

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| State | Zustand |
| Database | SQLite via Prisma 5 |
| Icons | react-icons (Remix Icon set) |
| Color Picker | react-colorful |

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Setup

```bash
# Install dependencies
npm install

# Set up the database
npx prisma migrate dev

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the dashboard.

### Environment Variables

The `.env` file is created automatically by Prisma with:
```
DATABASE_URL="file:./dev.db"
```

## Architecture

```
src/
├── app/
│   ├── page.tsx                 # Dashboard - project list
│   ├── editor/[id]/page.tsx     # Visual editor for a project
│   ├── api/
│   │   ├── projects/            # CRUD API for projects
│   │   └── publish/[slug]/      # Serve published HTML
│   ├── layout.tsx
│   └── globals.css
├── components/editor/
│   ├── Canvas.tsx               # Main canvas with element rendering
│   ├── Toolbar.tsx              # Tool selection bar
│   ├── TopBar.tsx               # Top bar with save/publish/zoom
│   ├── LayersPanel.tsx          # Left sidebar - layer tree
│   ├── PropertiesPanel.tsx      # Right sidebar - element properties
│   └── PreviewModal.tsx         # Preview in device viewports
├── store/
│   └── editor-store.ts          # Zustand store for all editor state
├── lib/
│   ├── prisma.ts                # Prisma client singleton
│   └── html-renderer.ts         # Canvas JSON -> HTML converter
└── types/
    └── editor.ts                # TypeScript types for elements
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| V | Select/Move tool |
| R | Rectangle tool |
| T | Text tool |
| F | Frame tool |
| B | Button tool |
| I | Image tool |
| H | Hand/Pan tool |
| Delete/Backspace | Delete selected |
| Cmd+Z | Undo |
| Cmd+Shift+Z | Redo |
| Cmd+D | Duplicate |
| Cmd+A | Select all |
| Cmd+] | Bring forward |
| Cmd+[ | Send backward |
| Cmd+S | Save project |
| Arrow keys | Nudge 1px |
| Shift+Arrow | Nudge 10px |
| Shift+drag | Constrain to axis |
| Shift+resize | Maintain aspect ratio |

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/projects` | List all projects |
| POST | `/api/projects` | Create new project |
| GET | `/api/projects/[id]` | Get project with canvas data |
| PUT | `/api/projects/[id]` | Update project (save/publish) |
| DELETE | `/api/projects/[id]` | Delete project |
| GET | `/api/publish/[slug]` | Serve published site HTML |
