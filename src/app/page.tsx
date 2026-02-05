'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  RiAddLine,
  RiDeleteBinLine,
  RiEditLine,
  RiExternalLinkLine,
} from 'react-icons/ri';

interface Project {
  id: string;
  name: string;
  slug: string;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [showNew, setShowNew] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const createProject = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim() }),
      });
      const project = await res.json();
      router.push(`/editor/${project.id}`);
    } catch (err) {
      console.error('Failed to create project:', err);
    } finally {
      setCreating(false);
    }
  };

  const deleteProject = async (id: string) => {
    if (!confirm('Delete this project? This cannot be undone.')) return;
    try {
      await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="border-b border-zinc-800">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-blue-500 font-bold text-xl tracking-tight">FOLIO</span>
            <span className="text-zinc-500 text-sm">Portfolio Builder</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg font-semibold">Your Projects</h1>
          <button
            onClick={() => setShowNew(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm px-4 py-2 rounded-lg transition-colors font-medium"
          >
            <RiAddLine size={18} />
            New Project
          </button>
        </div>

        {/* New project form */}
        {showNew && (
          <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-4 mb-6">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label className="block text-xs text-zinc-400 mb-1">Project Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && createProject()}
                  placeholder="My Portfolio"
                  className="w-full bg-zinc-800 text-white text-sm px-3 py-2 rounded-lg border border-zinc-600 outline-none focus:border-blue-500"
                  autoFocus
                />
              </div>
              <button
                onClick={createProject}
                disabled={creating || !newName.trim()}
                className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create'}
              </button>
              <button
                onClick={() => { setShowNew(false); setNewName(''); }}
                className="text-zinc-400 hover:text-white text-sm px-3 py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Projects list */}
        {loading ? (
          <div className="text-zinc-500 text-sm text-center py-12">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-zinc-500 text-sm mb-4">No projects yet</div>
            <button
              onClick={() => setShowNew(true)}
              className="text-blue-500 hover:text-blue-400 text-sm font-medium"
            >
              Create your first project
            </button>
          </div>
        ) : (
          <div className="grid gap-3">
            {projects.map((project) => (
              <div
                key={project.id}
                className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex items-center justify-between hover:border-zinc-700 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium truncate">{project.name}</h3>
                    {project.published && (
                      <span className="text-[10px] bg-green-900/50 text-green-400 px-1.5 py-0.5 rounded font-medium">
                        Live
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    /{project.slug} &middot; Updated {new Date(project.updatedAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {project.published && (
                    <a
                      href={`/api/publish/${project.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-zinc-400 hover:text-green-400 rounded-md hover:bg-zinc-800 transition-colors"
                      title="View published site"
                    >
                      <RiExternalLinkLine size={16} />
                    </a>
                  )}
                  <button
                    onClick={() => router.push(`/editor/${project.id}`)}
                    className="p-2 text-zinc-400 hover:text-white rounded-md hover:bg-zinc-800 transition-colors"
                    title="Edit"
                  >
                    <RiEditLine size={16} />
                  </button>
                  <button
                    onClick={() => deleteProject(project.id)}
                    className="p-2 text-zinc-400 hover:text-red-400 rounded-md hover:bg-zinc-800 transition-colors"
                    title="Delete"
                  >
                    <RiDeleteBinLine size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
