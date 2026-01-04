import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import KanbanBoard from '@/components/KanbanBoard'

export default async function ProjectPage({
  params,
}: {
  params: { id: string }
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const project = await prisma.project.findFirst({
    where: {
      id: params.id,
      workspace: {
        members: {
          some: {
            userId: user.id,
          },
        },
      },
    },
    include: {
      workspace: true,
      tasks: {
        orderBy: [
          { status: 'asc' },
          { priority: 'desc' },
          { createdAt: 'desc' },
        ],
      },
    },
  })

  if (!project) {
    notFound()
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="mb-6">
          <Link
            href={`/dashboard/workspaces/${project.workspaceId}`}
            className="text-blue-600 hover:text-blue-700 text-sm"
          >
            ← Back to {project.workspace.name}
          </Link>
        </div>

        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-6 h-6 rounded-full"
              style={{ backgroundColor: project.color }}
            />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {project.name}
              </h2>
              {project.description && (
                <p className="text-gray-600 mt-1">{project.description}</p>
              )}
            </div>
          </div>
          <Link
            href={`/dashboard/projects/${params.id}/tasks/new`}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            New Task
          </Link>
        </div>

        {project.tasks.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <p className="text-gray-600 mb-4">
              No tasks yet. Create your first task to get started!
            </p>
            <Link
              href={`/dashboard/projects/${params.id}/tasks/new`}
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Create Task
            </Link>
          </div>
        ) : (
          <KanbanBoard initialTasks={project.tasks} projectId={project.id} />
        )}
      </div>
    </div>
  )
}
