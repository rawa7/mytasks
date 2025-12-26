'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'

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
  task: Task
  activeSession: WorkSession | null
  onUpdate: () => void
  stickyColor: string
}

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

export default function StickyTaskCard({ task, activeSession, onUpdate, stickyColor }: Props) {
  const [isExpanded, setIsExpanded] = useState(false)
  const supabase = createClient()
  const isActiveTask = activeSession?.task_id === task.id

  const handleStartTimer = async () => {
    // Stop any existing active session first
    if (activeSession && activeSession.task_id !== task.id) {
      await supabase
        .from('work_sessions')
        .update({ ended_at: new Date().toISOString() })
        .eq('id', activeSession.id)
    }

    // Start new session
    await supabase.from('work_sessions').insert({
      task_id: task.id,
      started_at: new Date().toISOString(),
    })

    // Update task status
    await supabase
      .from('tasks')
      .update({ status: 'in_progress' })
      .eq('id', task.id)

    onUpdate()
  }

  const handleStopTimer = async () => {
    if (!activeSession) return

    await supabase
      .from('work_sessions')
      .update({ ended_at: new Date().toISOString() })
      .eq('id', activeSession.id)

    onUpdate()
  }

  const handleMarkDone = async () => {
    // Stop timer if running
    if (isActiveTask && activeSession) {
      await supabase
        .from('work_sessions')
        .update({ ended_at: new Date().toISOString() })
        .eq('id', activeSession.id)
    }

    // Archive the task
    await supabase
      .from('tasks')
      .update({
        status: 'done',
        completed_at: new Date().toISOString(),
        archived_at: new Date().toISOString(),
      })
      .eq('id', task.id)

    onUpdate()
  }

  const handleToggleToday = async () => {
    await supabase
      .from('tasks')
      .update({ is_today: !task.is_today })
      .eq('id', task.id)

    onUpdate()
  }

  const handleDelete = async () => {
    if (!confirm('Delete this task permanently?')) return

    await supabase.from('tasks').delete().eq('id', task.id)
    onUpdate()
  }

  return (
    <div 
      className={`${stickyColor} rounded-lg p-4 shadow-md hover:shadow-xl transition-all transform hover:-rotate-1 border-l-4 ${
        isActiveTask ? 'border-l-blue-600 ring-2 ring-blue-400' : 'border-l-gray-400'
      } relative`}
      style={{
        boxShadow: '2px 2px 8px rgba(0,0,0,0.1)',
      }}
    >
      {/* Today Badge */}
      {task.is_today && (
        <div className="absolute -top-2 -right-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
          📅 Today
        </div>
      )}

      <div className="space-y-3">
        {/* Title */}
        <div className="flex items-start justify-between gap-2">
          <h4
            className="font-semibold text-gray-900 flex-1 cursor-pointer hover:text-blue-600 transition"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {task.title}
          </h4>
        </div>

        {/* Project Badge */}
        {task.project && (
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: task.project.color }}
            />
            <span className="text-xs text-gray-700 font-medium">{task.project.name}</span>
          </div>
        )}

        {/* Time Tracked */}
        {task.total_tracked_seconds > 0 && (
          <div className="text-sm text-gray-700 font-medium">
            ⏱️ {formatTime(task.total_tracked_seconds)}
          </div>
        )}

        {/* Expanded Notes */}
        {isExpanded && task.notes && (
          <p className="text-sm text-gray-700 border-t border-gray-300 pt-2 italic">
            {task.notes}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2 flex-wrap pt-2">
          {!isActiveTask ? (
            <button
              onClick={handleStartTimer}
              className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-semibold shadow-sm"
            >
              ▶️ Start
            </button>
          ) : (
            <button
              onClick={handleStopTimer}
              className="px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-semibold animate-pulse shadow-sm"
            >
              ⏸️ Stop
            </button>
          )}

          <button
            onClick={handleToggleToday}
            className={`px-3 py-1.5 rounded-lg transition text-sm font-medium shadow-sm ${
              task.is_today
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
            }`}
            title={task.is_today ? 'Remove from Today' : 'Add to Today'}
          >
            📅
          </button>

          <button
            onClick={handleMarkDone}
            className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-semibold shadow-sm"
          >
            ✓ Done
          </button>

          <button
            onClick={handleDelete}
            className="px-3 py-1.5 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition text-sm shadow-sm"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  )
}

