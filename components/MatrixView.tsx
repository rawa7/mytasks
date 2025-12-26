'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import StickyTaskCard from './StickyTaskCard'

type Task = {
  id: string
  title: string
  notes: string | null
  quadrant: string
  status: string
  project_id: string | null
  total_tracked_seconds: number
  is_today: boolean
  archived_at: string | null
  project?: any
}

type WorkSession = {
  id: string
  task_id: string
  started_at: string
  ended_at: string | null
}

type Props = {
  tasks: Task[]
  selectedProject: string | null
  userId: string
  activeSession: WorkSession | null
  onTaskUpdate: () => void
}

const QUADRANTS = [
  { 
    id: 'important-urgent', 
    label: 'Important + Do Now', 
    emoji: '🔥',
    color: 'from-red-50 to-orange-50',
    borderColor: 'border-red-200',
    noteColors: ['bg-red-100', 'bg-orange-100', 'bg-pink-100']
  },
  { 
    id: 'important-not-urgent', 
    label: 'Important + Do Later', 
    emoji: '📅',
    color: 'from-blue-50 to-cyan-50',
    borderColor: 'border-blue-200',
    noteColors: ['bg-blue-100', 'bg-cyan-100', 'bg-sky-100']
  },
  { 
    id: 'not-important-urgent', 
    label: 'Not Important + Do Now', 
    emoji: '⚡',
    color: 'from-yellow-50 to-amber-50',
    borderColor: 'border-yellow-200',
    noteColors: ['bg-yellow-100', 'bg-amber-100', 'bg-lime-100']
  },
  { 
    id: 'not-important-not-urgent', 
    label: 'Not Important + Do Later', 
    emoji: '📝',
    color: 'from-gray-50 to-slate-50',
    borderColor: 'border-gray-200',
    noteColors: ['bg-gray-100', 'bg-slate-100', 'bg-zinc-100']
  },
]

export default function MatrixView({ tasks, selectedProject, userId, activeSession, onTaskUpdate }: Props) {
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [selectedQuadrant, setSelectedQuadrant] = useState<string>('')
  const supabase = createClient()

  const handleCreateTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const title = formData.get('title') as string
    const notes = formData.get('notes') as string
    const quadrant = formData.get('quadrant') as string

    await supabase.from('tasks').insert({
      user_id: userId,
      project_id: selectedProject,
      title,
      notes: notes || null,
      quadrant,
      status: 'todo',
      is_today: false,
    })

    setShowTaskForm(false)
    form.reset()
    onTaskUpdate()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            🎯 Eisenhower Matrix
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {selectedProject ? 'Filtered by project' : 'Organize tasks by importance and urgency'}
          </p>
        </div>
        <button
          onClick={() => setShowTaskForm(!showTaskForm)}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition font-semibold shadow-lg hover:shadow-xl"
        >
          + New Task
        </button>
      </div>

      {/* Task Form */}
      {showTaskForm && (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-bold mb-4 text-gray-800">Create New Task</h3>
          <form onSubmit={handleCreateTask} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Task Title
              </label>
              <input
                name="title"
                type="text"
                placeholder="What needs to be done?"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-800"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Notes (optional)
              </label>
              <textarea
                name="notes"
                placeholder="Additional details..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-800"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Quadrant
              </label>
              <select
                name="quadrant"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-800"
              >
                <option value="">Select a quadrant...</option>
                {QUADRANTS.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.emoji} {q.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition font-semibold shadow-md"
              >
                Create Task
              </button>
              <button
                type="button"
                onClick={() => setShowTaskForm(false)}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Matrix Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {QUADRANTS.map((quadrant) => {
          const quadrantTasks = tasks.filter((t) => t.quadrant === quadrant.id && !t.archived_at)
          
          return (
            <div
              key={quadrant.id}
              className={`rounded-2xl border-2 ${quadrant.borderColor} bg-gradient-to-br ${quadrant.color} p-6 min-h-[400px] shadow-lg`}
            >
              <h3 className="font-bold text-gray-800 mb-5 flex items-center justify-between text-lg">
                <span className="flex items-center gap-2">
                  <span className="text-2xl">{quadrant.emoji}</span>
                  <span>{quadrant.label}</span>
                </span>
                <span className="text-sm font-semibold bg-white px-3 py-1 rounded-full shadow-sm">
                  {quadrantTasks.length}
                </span>
              </h3>

              <div className="space-y-4">
                {quadrantTasks.map((task, index) => (
                  <StickyTaskCard
                    key={task.id}
                    task={task}
                    activeSession={activeSession}
                    onUpdate={onTaskUpdate}
                    stickyColor={quadrant.noteColors[index % quadrant.noteColors.length]}
                  />
                ))}

                {quadrantTasks.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-3 opacity-20">{quadrant.emoji}</div>
                    <p className="text-sm text-gray-500 font-medium">
                      No tasks in this quadrant
                    </p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

