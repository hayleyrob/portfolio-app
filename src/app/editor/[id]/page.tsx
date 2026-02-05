'use client';

import { useEffect, useState, useCallback, use } from 'react';
import { useEditorStore } from '@/store/editor-store';
import TopBar from '@/components/editor/TopBar';
import Canvas from '@/components/editor/Canvas';
import LeftSidebar from '@/components/editor/LeftSidebar';
import PropertiesPanel from '@/components/editor/PropertiesPanel';
import PreviewModal from '@/components/editor/PreviewModal';
import PublishModal from '@/components/editor/PublishModal';
import { renderCanvasToHtml } from '@/lib/html-renderer';

export default function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const setProject = useEditorStore((s) => s.setProject);
  const setElements = useEditorStore((s) => s.setElements);
  const elements = useEditorStore((s) => s.elements);
  const projectName = useEditorStore((s) => s.projectName);
  const projectSlug = useEditorStore((s) => s.projectSlug);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');

  // Publish modal state
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishState, setPublishState] = useState<'publishing' | 'success' | 'error'>('publishing');
  const [publishedUrl, setPublishedUrl] = useState<string>('');
  const [publishError, setPublishError] = useState<string>('');

  // Load project data
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/projects/${id}`);
        if (!res.ok) throw new Error('Failed to load project');
        const data = await res.json();
        setProject(data.id, data.name, data.slug);
        setElements(data.canvasData || []);
      } catch (err) {
        console.error('Failed to load project:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, setProject, setElements]);

  // Save project
  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ canvasData: elements }),
      });
      useEditorStore.setState({ isDirty: false });
    } catch (err) {
      console.error('Failed to save:', err);
    } finally {
      setSaving(false);
    }
  }, [id, elements]);

  // Auto-save with Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSave]);

  // Preview
  const handlePreview = useCallback(() => {
    const html = renderCanvasToHtml(elements, projectName);
    setPreviewHtml(html);
    setShowPreview(true);
  }, [elements, projectName]);

  // Publish
  const handlePublish = useCallback(async () => {
    // Open modal and show publishing state
    setShowPublishModal(true);
    setPublishState('publishing');
    setPublishError('');

    try {
      const html = renderCanvasToHtml(elements, projectName);
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          canvasData: elements,
          publishedHtml: html,
          published: true,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to publish');
      }

      const data = await res.json();
      useEditorStore.setState({ isDirty: false });

      // Generate the live URL
      const baseUrl = window.location.origin;
      const slug = data.slug || projectSlug;
      const liveUrl = `${baseUrl}/site/${slug}`;

      setPublishedUrl(liveUrl);
      setPublishState('success');
    } catch (err) {
      console.error('Publish failed:', err);
      setPublishError(err instanceof Error ? err.message : 'Unknown error occurred');
      setPublishState('error');
    }
  }, [id, elements, projectName, projectSlug]);

  if (loading) {
    return (
      <div className="h-screen bg-zinc-900 flex items-center justify-center">
        <div className="text-zinc-400 text-sm">Loading editor...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-900 overflow-hidden">
      <TopBar onSave={handleSave} onPublish={handlePublish} onPreview={handlePreview} saving={saving} />
      <div className="flex-1 flex overflow-hidden">
        <LeftSidebar />
        <Canvas />
        <PropertiesPanel />
      </div>

      {/* Publish modal */}
      <PublishModal
        isOpen={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        status={publishState}
        siteUrl={publishedUrl}
        errorMessage={publishError}
      />

      {/* Preview modal */}
      {showPreview && (
        <PreviewModal html={previewHtml} onClose={() => setShowPreview(false)} />
      )}
    </div>
  );
}
