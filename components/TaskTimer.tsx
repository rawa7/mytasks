'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

type WorkSession = {
  id: string
  task_id: string
  started_at: string
  ended_at: string | null
}

type Props = {
  session: WorkSession
  onStop: () => void
}

export default function TaskTimer({ session, onStop }: Props) {
  const [elapsed, setElapsed] = useState(0)
  const [taskTitle, setTaskTitle] = useState('Loading...')
  const supabase = createClient()

  useEffect(() => {
    // Load task title
    const loadTask = async () => {
      const { data } = await supabase
        .from('tasks')
        .select('title')
        .eq('id', session.task_id)
        .single()
      
      if (data) setTaskTitle(data.title)
    }
    loadTask()

    // Calculate initial elapsed time
    const startTime = new Date(session.started_at).getTime()
    const updateElapsed = () => {
      const now = Date.now()
      setElapsed(Math.floor((now - startTime) / 1000))
    }

    updateElapsed()
    const interval = setInterval(updateElapsed, 1000)

    return () => clearInterval(interval)
  }, [session])

  const handleStop = async () => {
    await supabase
      .from('work_sessions')
      .update({ ended_at: new Date().toISOString() })
      .eq('id', session.id)

    onStop()
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white rounded-2xl shadow-2xl p-6 mb-6 animate-pulse-slow border-2 border-green-400">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="text-sm font-bold opacity-90 mb-2 flex items-center gap-2">
            <span className="animate-bounce inline-block">⏱️</span>
            <span>TIMER RUNNING</span>
          </div>
          <div className="font-bold text-xl truncate">{taskTitle}</div>
        </div>
        <div className="flex items-center gap-6">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-4">
            <div className="text-4xl font-bold tabular-nums tracking-tight">{formatTime(elapsed)}</div>
          </div>
          <button
            onClick={handleStop}
            className="px-6 py-3 bg-white text-red-600 rounded-xl hover:bg-red-50 transition font-bold shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            ⏸️ Stop
          </button>
        </div>
      </div>
    </div>
  )
}

