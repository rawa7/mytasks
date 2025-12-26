'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

type Task = {
  id: string
  title: string
  notes: string | null
  quadrant: string
  status: string
  total_tracked_seconds: number
  archived_at: string
  completed_at: string | null
  project?: {
    id: string
    name: string
    color: string
  }
}

type Project = {
  id: string
  name: string
  description: string | null
  color: string
  archived_at: string
}

type Props = {
  userId: string
  onRestore: () => void
}

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

const QUADRANT_LABELS: Record<string, string> = {
  'important-urgent': '🔥 Important + Urgent',
  'important-not-urgent': '📅 Important + Not Urgent',
  'not-important-urgent': '⚡ Not Important + Urgent',
  'not-important-not-urgent': '📝 Not Important + Not Urgent',
}

export default function ArchiveView({ userId, onRestore }: Props) {
  const [archivedTasks, setArchivedTasks] = useState<Task[]>([])
  const [archivedProjects, setArchivedProjects] = useState<Project[]>([])
  const [activeTab, setActiveTab] = useState<'tasks' | 'projects'>('tasks')
  const supabase = createClient()

  useEffect(() => {
    loadArchived()
  }, [])

  const loadArchived = async () => {
    // Load archived tasks
    const { data: tasks } = await supabase
      .from('tasks')
      .select(`
        *,
        project:projects(*)
      `)
      .not('archived_at', 'is', null)
      .order('archived_at', { ascending: false })

    if (tasks) setArchivedTasks(tasks as Task[])

    // Load archived projects
    const { data: projects } = await supabase
      .from('projects')
      .select('*')
      .not('archived_at', 'is', null)
      .order('archived_at', { ascending: false })

    if (projects) setArchivedProjects(projects)
  }

  const handleRestoreTask = async (taskId: string) => {
    await supabase
      .from('tasks')
      .update({ 
        archived_at: null,
        status: 'todo'
      })
      .eq('id', taskId)

    loadArchived()
    onRestore()
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Permanently delete this task? This cannot be undone.')) return

    await supabase.from('tasks').delete().eq('id', taskId)
    loadArchived()
  }

  const handleRestoreProject = async (projectId: string) => {
    await supabase
      .from('projects')
      .update({ archived_at: null })
      .eq('id', projectId)

    loadArchived()
    onRestore()
  }

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('Permanently delete this project and all its tasks? This cannot be undone.')) return

    await supabase.from('projects').delete().eq('id', projectId)
    loadArchived()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">📦 Archive</h2>
        <p className="text-gray-600">Completed and archived items</p>

        {/* Tabs */}
        <div className="flex gap-2 mt-6">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === 'tasks'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Tasks ({archivedTasks.length})
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === 'projects'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Projects ({archivedProjects.length})
          </button>
        </div>
      </div>

      {/* Archived Tasks */}
      {activeTab === 'tasks' && (
        <div className="space-y-3">
          {archivedTasks.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-100 text-center">
              <div className="text-8xl mb-4">📭</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No archived tasks</h3>
              <p className="text-gray-600">Completed tasks will appear here</p>
            </div>
          ) : (
            archivedTasks.map((task) => (
              <div
                key={task.id}
                className="bg-white rounded-xl shadow-md p-5 border border-gray-200 hover:shadow-lg transition"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-800 text-lg line-through">
                        {task.title}
                      </h3>
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                        ✓ Completed
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      {task.project && (
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: task.project.color }}
                          />
                          <span>{task.project.name}</span>
                        </div>
                      )}
                      
                      <span>{QUADRANT_LABELS[task.quadrant]}</span>

                      {task.total_tracked_seconds > 0 && (
                        <span>⏱️ {formatTime(task.total_tracked_seconds)}</span>
                      )}

                      <span className="text-gray-400">
                        Archived {new Date(task.archived_at).toLocaleDateString()}
                      </span>
                    </div>

                    {task.notes && (
                      <p className="mt-2 text-sm text-gray-600 italic">{task.notes}</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRestoreTask(task.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                      title="Restore task"
                    >
                      ↺ Restore
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition text-sm font-medium"
                      title="Delete permanently"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Archived Projects */}
      {activeTab === 'projects' && (
        <div className="space-y-3">
          {archivedProjects.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-100 text-center">
              <div className="text-8xl mb-4">📁</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No archived projects</h3>
              <p className="text-gray-600">Archived projects will appear here</p>
            </div>
          ) : (
            archivedProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-xl shadow-md p-5 border border-gray-200 hover:shadow-lg transition"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                      <h3 className="font-semibold text-gray-800 text-lg">
                        {project.name}
                      </h3>
                    </div>

                    {project.description && (
                      <p className="text-sm text-gray-600 mb-2">{project.description}</p>
                    )}

                    <span className="text-sm text-gray-400">
                      Archived {new Date(project.archived_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRestoreProject(project.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                      title="Restore project"
                    >
                      ↺ Restore
                    </button>
                    <button
                      onClick={() => handleDeleteProject(project.id)}
                      className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition text-sm font-medium"
                      title="Delete permanently"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

