'use client'

import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Link from 'next/link'

type Task = {
  id: string
  title: string
  description: string | null
  priority: string
  status: string
  estimateMinutes: number | null
  dueDate: Date | null
  labels: string[]
  projectId: string
}

type TasksByStatus = {
  backlog: Task[]
  todo: Task[]
  'in-progress': Task[]
  done: Task[]
}

interface KanbanBoardProps {
  initialTasks: Task[]
  projectId: string
}

interface TaskFilters {
  priority: string
  label: string
  search: string
}

function TaskCard({ task, isDragging }: { task: Task; isDragging?: boolean }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100'
      case 'medium':
        return 'text-yellow-600 bg-yellow-100'
      case 'low':
        return 'text-green-600 bg-green-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing"
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-gray-900 flex-1">{task.title}</h4>
        <Link
          href={`/dashboard/projects/${task.projectId}/tasks/${task.id}/edit`}
          className="text-blue-600 hover:text-blue-700 text-sm ml-2"
          onClick={(e) => e.stopPropagation()}
        >
          Edit
        </Link>
      </div>
      {task.description && (
        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
          {task.description}
        </p>
      )}
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(
            task.priority
          )}`}
        >
          {task.priority}
        </span>
        {task.estimateMinutes && (
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {task.estimateMinutes}m
          </span>
        )}
        {task.dueDate && (
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>
      {task.labels.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {task.labels.map((label) => (
            <span
              key={label}
              className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
            >
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function Column({
  status,
  tasks,
  title,
}: {
  status: string
  tasks: Task[]
  title: string
}) {
  const { setNodeRef } = useSortable({
    id: status,
    data: {
      type: 'column',
      status,
    },
  })

  return (
    <div className="bg-gray-50 rounded-lg p-4 min-h-[500px]">
      <h3 className="font-semibold text-gray-900 mb-4">
        {title} ({tasks.length})
      </h3>
      <SortableContext
        id={status}
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div ref={setNodeRef} className="space-y-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>
    </div>
  )
}

export default function KanbanBoard({ initialTasks, projectId }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [filters, setFilters] = useState<TaskFilters>({
    priority: '',
    label: '',
    search: '',
  })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Get unique labels from all tasks
  const allLabels = Array.from(new Set(tasks.flatMap((t) => t.labels))).sort()

  // Apply filters
  const filteredTasks = tasks.filter((task) => {
    if (filters.priority && task.priority !== filters.priority) return false
    if (filters.label && !task.labels.includes(filters.label)) return false
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      return (
        task.title.toLowerCase().includes(searchLower) ||
        task.description?.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  const tasksByStatus: TasksByStatus = {
    backlog: filteredTasks.filter((t) => t.status === 'backlog'),
    todo: filteredTasks.filter((t) => t.status === 'todo'),
    'in-progress': filteredTasks.filter((t) => t.status === 'in-progress'),
    done: filteredTasks.filter((t) => t.status === 'done'),
  }

  const findContainer = (id: string) => {
    if (id in tasksByStatus) {
      return id
    }
    return Object.keys(tasksByStatus).find((key) =>
      tasksByStatus[key as keyof TasksByStatus].some((task) => task.id === id)
    )
  }

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeContainer = findContainer(activeId)
    const overContainer = findContainer(overId)

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return
    }

    setTasks((prevTasks) => {
      const activeItems = prevTasks.filter((t) => t.status === activeContainer)
      const overItems = prevTasks.filter((t) => t.status === overContainer)

      const activeIndex = activeItems.findIndex((t) => t.id === activeId)
      const overIndex = overItems.findIndex((t) => t.id === overId)

      let newIndex: number
      if (overId in tasksByStatus) {
        newIndex = overItems.length
      } else {
        const isBelowLastItem =
          over &&
          overIndex === overItems.length - 1 &&
          active.rect.current.translated &&
          active.rect.current.translated.top > over.rect.top + over.rect.height

        const modifier = isBelowLastItem ? 1 : 0
        newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length
      }

      return prevTasks.map((task) => {
        if (task.id === activeId) {
          return { ...task, status: overContainer }
        }
        return task
      })
    })
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) {
      setActiveId(null)
      return
    }

    const activeId = active.id as string
    const overId = over.id as string

    const activeContainer = findContainer(activeId)
    const overContainer = findContainer(overId)

    if (!activeContainer || !overContainer) {
      setActiveId(null)
      return
    }

    const activeIndex = tasks.findIndex((t) => t.id === activeId)
    const overIndex = tasks.findIndex((t) => t.id === overId)

    if (activeIndex !== overIndex && activeContainer === overContainer) {
      setTasks((items) => arrayMove(items, activeIndex, overIndex))
    }

    // Update task status on server
    const task = tasks.find((t) => t.id === activeId)
    if (task && task.status !== overContainer) {
      try {
        const response = await fetch(`/api/tasks/${activeId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: overContainer }),
        })

        if (!response.ok) {
          setTasks(initialTasks)
          console.error('Failed to update task status')
        }
      } catch (error) {
        setTasks(initialTasks)
        console.error('Error updating task:', error)
      }
    }

    setActiveId(null)
  }

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null

  const columns = [
    { status: 'backlog', title: 'Backlog' },
    { status: 'todo', title: 'To Do' },
    { status: 'in-progress', title: 'In Progress' },
    { status: 'done', title: 'Done' },
  ]

  return (
    <>
      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Search tasks..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Label
            </label>
            <select
              value={filters.label}
              onChange={(e) => setFilters({ ...filters, label: e.target.value })}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">All Labels</option>
              {allLabels.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
        {(filters.priority || filters.label || filters.search) && (
          <button
            onClick={() => setFilters({ priority: '', label: '', search: '' })}
            className="mt-3 text-sm text-blue-600 hover:text-blue-700"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {columns.map(({ status, title }) => (
            <Column
              key={status}
              status={status}
              tasks={tasksByStatus[status as keyof TasksByStatus]}
              title={title}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
        </DragOverlay>
      </DndContext>
    </>
  )
}
