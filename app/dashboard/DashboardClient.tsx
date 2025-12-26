'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import ProjectList from '@/components/ProjectList'
import MatrixView from '@/components/MatrixView'
import TodayView from '@/components/TodayView'
import ArchiveView from '@/components/ArchiveView'
import TaskTimer from '@/components/TaskTimer'

type User = {
  id: string
  email?: string
}

type Project = {
  id: string
  name: string
  description: string | null
  quadrant: string | null
  color: string
  archived_at: string | null
}

type Task = {
  id: string
  title: string
  notes: string | null
  quadrant: string
  status: string
  project_id: string | null
  total_tracked_seconds: number
  is_today: boolean
  today_order: number | null
  archived_at: string | null
  project?: Project
}

type WorkSession = {
  id: string
  task_id: string
  started_at: string
  ended_at: string | null
}

type ViewMode = 'today' | 'matrix' | 'archive'

export default function DashboardClient({ user }: { user: User }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [activeSession, setActiveSession] = useState<WorkSession | null>(null)
  const [showProjectForm, setShowProjectForm] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('today')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadProjects()
    loadTasks()
    loadActiveSession()

    // Subscribe to real-time updates
    const projectsChannel = supabase
      .channel('projects-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        loadProjects()
      })
      .subscribe()

    const tasksChannel = supabase
      .channel('tasks-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        loadTasks()
      })
      .subscribe()

    const sessionsChannel = supabase
      .channel('sessions-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'work_sessions' }, () => {
        loadActiveSession()
        loadTasks()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(projectsChannel)
      supabase.removeChannel(tasksChannel)
      supabase.removeChannel(sessionsChannel)
    }
  }, [])

  const loadProjects = async () => {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .is('archived_at', null)
      .order('created_at', { ascending: false })
    if (data) setProjects(data)
  }

  const loadTasks = async () => {
    let query = supabase
      .from('tasks')
      .select(`
        *,
        project:projects(*)
      `)
      .is('archived_at', null)
      .order('created_at', { ascending: false })

    if (selectedProject) {
      query = query.eq('project_id', selectedProject)
    }

    const { data } = await query
    if (data) setTasks(data as Task[])
  }

  const loadActiveSession = async () => {
    const { data } = await supabase
      .from('work_sessions')
      .select('*')
      .is('ended_at', null)
      .order('started_at', { ascending: false })
      .limit(1)
      .single()

    setActiveSession(data)
  }

  useEffect(() => {
    loadTasks()
  }, [selectedProject])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const handleCreateProject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const name = formData.get('name') as string
    const description = formData.get('description') as string
    const quadrant = formData.get('quadrant') as string
    const color = formData.get('color') as string

    await supabase.from('projects').insert({
      user_id: user.id,
      name,
      description: description || null,
      quadrant: quadrant || null,
      color: color || '#3b82f6',
    })

    setShowProjectForm(false)
    form.reset()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                MyTasks
              </h1>
              
              {/* View Switcher */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('today')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                    viewMode === 'today'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  📅 Today
                </button>
                <button
                  onClick={() => setViewMode('matrix')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                    viewMode === 'matrix'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  🎯 Matrix
                </button>
                <button
                  onClick={() => setViewMode('archive')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                    viewMode === 'archive'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  📦 Archive
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 font-medium">{user.email}</span>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 text-sm text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-lg transition shadow-sm"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Active Timer Alert */}
        {activeSession && (
          <TaskTimer
            session={activeSession}
            onStop={() => {
              loadActiveSession()
              loadTasks()
            }}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Projects */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-5 border border-gray-100">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-lg font-bold text-gray-800">📁 Projects</h2>
                <button
                  onClick={() => setShowProjectForm(!showProjectForm)}
                  className="w-9 h-9 flex items-center justify-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition shadow-md text-xl"
                >
                  +
                </button>
              </div>

              {showProjectForm && (
                <form onSubmit={handleCreateProject} className="mb-4 p-4 bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl space-y-3 border border-blue-100">
                  <input
                    name="name"
                    type="text"
                    placeholder="Project name"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <textarea
                    name="description"
                    placeholder="Description (optional)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={2}
                  />
                  <select name="quadrant" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="">Quadrant (optional)</option>
                    <option value="important-urgent">🔥 Important + Urgent</option>
                    <option value="important-not-urgent">📅 Important + Not Urgent</option>
                    <option value="not-important-urgent">⚡ Not Important + Urgent</option>
                    <option value="not-important-not-urgent">📝 Not Important + Not Urgent</option>
                  </select>
                  <input
                    name="color"
                    type="color"
                    defaultValue="#3b82f6"
                    className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm hover:from-blue-700 hover:to-indigo-700 font-medium shadow-sm">
                      Create
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowProjectForm(false)}
                      className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <ProjectList
                projects={projects}
                selectedProject={selectedProject}
                onSelectProject={setSelectedProject}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {viewMode === 'today' && (
              <TodayView
                tasks={tasks}
                userId={user.id}
                activeSession={activeSession}
                onTaskUpdate={() => {
                  loadTasks()
                  loadActiveSession()
                }}
              />
            )}

            {viewMode === 'matrix' && (
              <MatrixView
                tasks={tasks}
                selectedProject={selectedProject}
                userId={user.id}
                activeSession={activeSession}
                onTaskUpdate={() => {
                  loadTasks()
                  loadActiveSession()
                }}
              />
            )}

            {viewMode === 'archive' && (
              <ArchiveView
                userId={user.id}
                onRestore={() => {
                  loadTasks()
                  loadProjects()
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
