import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'

export default async function WorkspacePage({
  params,
}: {
  params: { id: string }
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const workspace = await prisma.workspace.findFirst({
    where: {
      id: params.id,
      members: {
        some: {
          userId: user.id,
        },
      },
    },
    include: {
      projects: {
        where: {
          status: 'active',
        },
        include: {
          _count: {
            select: {
              tasks: true,
            },
          },
        },
      },
    },
  })

  if (!workspace) {
    notFound()
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="text-blue-600 hover:text-blue-700 text-sm"
          >
            ← Back to Workspaces
          </Link>
        </div>

        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {workspace.name}
            </h2>
            {workspace.description && (
              <p className="text-gray-600 mt-1">{workspace.description}</p>
            )}
          </div>
          <Link
            href={`/dashboard/workspaces/${params.id}/projects/new`}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            New Project
          </Link>
        </div>

        {workspace.projects.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <p className="text-gray-600 mb-4">
              No projects yet. Create your first project to get started!
            </p>
            <Link
              href={`/dashboard/workspaces/${params.id}/projects/new`}
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Create Project
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workspace.projects.map((project) => (
              <Link
                key={project.id}
                href={`/dashboard/projects/${project.id}`}
                className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-4 h-4 rounded-full mt-1"
                    style={{ backgroundColor: project.color }}
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {project.name}
                    </h3>
                    {project.description && (
                      <p className="text-gray-600 text-sm mb-4">
                        {project.description}
                      </p>
                    )}
                    <div className="text-sm text-gray-500">
                      {project._count.tasks} tasks
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
