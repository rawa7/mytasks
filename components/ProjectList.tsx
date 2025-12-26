'use client'

import { createClient } from '@/utils/supabase/client'

type Project = {
  id: string
  name: string
  description: string | null
  quadrant: string | null
  color: string
  archived_at: string | null
}

type Props = {
  projects: Project[]
  selectedProject: string | null
  onSelectProject: (id: string | null) => void
}

const QUADRANT_LABELS: Record<string, string> = {
  'important-urgent': '🔥 Do Now',
  'important-not-urgent': '📅 Do Later',
  'not-important-urgent': '⚡ Urgent',
  'not-important-not-urgent': '📝 Not Urgent',
}

export default function ProjectList({ projects, selectedProject, onSelectProject }: Props) {
  const supabase = createClient()

  const handleArchiveProject = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Archive this project? You can restore it from the Archive.')) return

    await supabase
      .from('projects')
      .update({ archived_at: new Date().toISOString() })
      .eq('id', projectId)

    if (selectedProject === projectId) {
      onSelectProject(null)
    }
    
    // Trigger reload
    window.location.reload()
  }

  return (
    <div className="space-y-2">
      <button
        onClick={() => onSelectProject(null)}
        className={`w-full text-left px-4 py-3 rounded-xl transition font-medium ${
          selectedProject === null
            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
            : 'text-gray-700 hover:bg-gray-50 border border-gray-200'
        }`}
      >
        📥 All Tasks (Inbox)
      </button>

      <div className="h-px bg-gray-200 my-3"></div>

      {projects.map((project) => (
        <div key={project.id} className="group relative">
          <button
            onClick={() => onSelectProject(project.id)}
            className={`w-full text-left px-4 py-3 rounded-xl transition ${
              selectedProject === project.id
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md font-semibold'
                : 'text-gray-700 hover:bg-gray-50 border border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-4 h-4 rounded-full flex-shrink-0 shadow-sm"
                style={{ backgroundColor: project.color }}
              />
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{project.name}</div>
                {project.quadrant && (
                  <div className={`text-xs truncate mt-1 ${
                    selectedProject === project.id ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {QUADRANT_LABELS[project.quadrant]}
                  </div>
                )}
              </div>
            </div>
          </button>
          
          {/* Archive button - shown on hover */}
          <button
            onClick={(e) => handleArchiveProject(project.id, e)}
            className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition p-1.5 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg text-xs"
            title="Archive project"
          >
            📦
          </button>
        </div>
      ))}

      {projects.length === 0 && (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">📁</div>
          <p className="text-sm text-gray-500">
            No projects yet.<br />Click <strong>+</strong> to create one!
          </p>
        </div>
      )}
    </div>
  )
}

