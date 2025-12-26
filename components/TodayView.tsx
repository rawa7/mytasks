'use client'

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
  today_order: number | null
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
  userId: string
  activeSession: WorkSession | null
  onTaskUpdate: () => void
}

const STICKY_COLORS = [
  'bg-yellow-100',
  'bg-pink-100',
  'bg-blue-100',
  'bg-green-100',
  'bg-purple-100',
  'bg-orange-100',
  'bg-cyan-100',
  'bg-lime-100',
]

export default function TodayView({ tasks, userId, activeSession, onTaskUpdate }: Props) {
  const supabase = createClient()
  
  // Filter tasks marked for today
  const todayTasks = tasks.filter(t => t.is_today && !t.archived_at)
  
  // Group by quadrant for the "Add from Matrix" section
  const availableTasks = tasks.filter(t => !t.is_today && !t.archived_at)

  const handleAddToToday = async (taskId: string) => {
    await supabase
      .from('tasks')
      .update({ is_today: true })
      .eq('id', taskId)

    onTaskUpdate()
  }

  const todayDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-bold mb-2">📅 Today's Focus</h2>
            <p className="text-blue-100 text-lg">{todayDate}</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-4 text-center">
            <div className="text-4xl font-bold">{todayTasks.length}</div>
            <div className="text-sm text-blue-100">Tasks</div>
          </div>
        </div>
      </div>

      {/* Today's Tasks */}
      {todayTasks.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span>🎯</span>
            <span>Your Tasks for Today</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {todayTasks.map((task, index) => (
              <StickyTaskCard
                key={task.id}
                task={task}
                activeSession={activeSession}
                onUpdate={onTaskUpdate}
                stickyColor={STICKY_COLORS[index % STICKY_COLORS.length]}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-100 text-center">
          <div className="text-8xl mb-4">✨</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">No tasks for today yet!</h3>
          <p className="text-gray-600 mb-6">Select tasks from your matrix below to focus on today</p>
        </div>
      )}

      {/* Available Tasks to Add */}
      {availableTasks.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span>➕</span>
            <span>Add Tasks to Today</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {availableTasks.slice(0, 12).map((task) => (
              <button
                key={task.id}
                onClick={() => handleAddToToday(task.id)}
                className="text-left p-4 bg-gray-50 hover:bg-blue-50 border-2 border-gray-200 hover:border-blue-300 rounded-xl transition group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 group-hover:text-blue-600 mb-1">
                      {task.title}
                    </h4>
                    {task.project && (
                      <div className="flex items-center gap-1 mt-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: task.project.color }}
                        />
                        <span className="text-xs text-gray-600">{task.project.name}</span>
                      </div>
                    )}
                  </div>
                  <div className="text-2xl group-hover:scale-125 transition">
                    ➕
                  </div>
                </div>
                {task.total_tracked_seconds > 0 && (
                  <div className="text-xs text-gray-500 mt-2">
                    ⏱️ {Math.floor(task.total_tracked_seconds / 60)}m tracked
                  </div>
                )}
              </button>
            ))}
          </div>

          {availableTasks.length > 12 && (
            <p className="text-sm text-gray-500 text-center mt-4">
              + {availableTasks.length - 12} more tasks available in Matrix view
            </p>
          )}
        </div>
      )}

      {availableTasks.length === 0 && todayTasks.length === 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-100 text-center">
          <div className="text-8xl mb-4">📝</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">No tasks yet!</h3>
          <p className="text-gray-600">Go to Matrix view to create your first task</p>
        </div>
      )}
    </div>
  )
}

