'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface Session {
  id: string
  projectId: string
  taskId?: string
  plannedDurationMinutes: number
  type: string
  startTime: string
  project: {
    id: string
    name: string
    color: string
  }
  task?: {
    id: string
    title: string
  }
}

interface TimerProps {
  initialSession?: Session | null
  onComplete?: () => void
}

export default function FocusTimer({ initialSession, onComplete }: TimerProps) {
  const router = useRouter()
  const [session, setSession] = useState<Session | null>(initialSession || null)
  const [timeLeft, setTimeLeft] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (session && !isPaused) {
      const startTime = new Date(session.startTime).getTime()
      const plannedEnd = startTime + session.plannedDurationMinutes * 60 * 1000
      const now = Date.now()
      const remaining = Math.max(0, plannedEnd - now)

      setTimeLeft(Math.floor(remaining / 1000))
      setIsRunning(remaining > 0)
    }
  }, [session, isPaused])

  useEffect(() => {
    let interval: NodeJS.Timeout

    if (isRunning && !isPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => clearInterval(interval)
  }, [isRunning, isPaused, timeLeft])

  const handleComplete = useCallback(async () => {
    if (!session) return

    setIsRunning(false)
    const actualMinutes = Math.floor(
      (Date.now() - new Date(session.startTime).getTime()) / 60000
    )

    try {
      await fetch(`/api/sessions/${session.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'completed',
          endTime: new Date().toISOString(),
          actualDurationMinutes: actualMinutes,
        }),
      })

      setSession(null)
      onComplete?.()
      router.refresh()
    } catch (error) {
      console.error('Failed to complete session:', error)
    }
  }, [session, onComplete, router])

  const handleStop = async () => {
    if (!session) return

    const confirmed = confirm('Are you sure you want to stop this session?')
    if (!confirmed) return

    setIsRunning(false)
    const actualMinutes = Math.floor(
      (Date.now() - new Date(session.startTime).getTime()) / 60000
    )

    try {
      await fetch(`/api/sessions/${session.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'abandoned',
          endTime: new Date().toISOString(),
          actualDurationMinutes: actualMinutes,
        }),
      })

      setSession(null)
      onComplete?.()
      router.refresh()
    } catch (error) {
      console.error('Failed to stop session:', error)
    }
  }

  const handlePause = () => {
    setIsPaused(!isPaused)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  if (!session) {
    return null
  }

  return (
    <div className="fixed bottom-6 right-6 bg-white rounded-lg shadow-2xl p-6 w-80 border-2 border-blue-500 z-50">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: session.project.color }}
          />
          <span className="font-semibold text-gray-900 text-sm">
            {session.project.name}
          </span>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded-full ${
            session.type === 'focus'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-green-100 text-green-700'
          }`}
        >
          {session.type}
        </span>
      </div>

      {session.task && (
        <p className="text-sm text-gray-600 mb-4 truncate">{session.task.title}</p>
      )}

      <div className="text-center mb-6">
        <div className="text-5xl font-bold text-gray-900 mb-2">
          {formatTime(timeLeft)}
        </div>
        <div className="text-sm text-gray-500">
          {session.plannedDurationMinutes} min session
        </div>
        {isPaused && (
          <div className="text-sm text-yellow-600 font-medium mt-2">Paused</div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={handlePause}
          className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
        <button
          onClick={handleComplete}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
        >
          Complete
        </button>
        <button
          onClick={handleStop}
          className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
        >
          Stop
        </button>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          Started at {new Date(session.startTime).toLocaleTimeString()}
        </div>
      </div>
    </div>
  )
}
