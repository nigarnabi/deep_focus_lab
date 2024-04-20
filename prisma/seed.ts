import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  const hashedPassword = await bcrypt.hash('password123', 12)

  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name: 'Demo User',
      password: hashedPassword,
      emailVerified: new Date(),
    },
  })

  console.log('Created demo user:', user.email)

  const workspace = await prisma.workspace.create({
    data: {
      name: 'Personal',
      description: 'My personal workspace',
      timezone: 'UTC',
      defaultSessionMinutes: 25,
      members: {
        create: {
          userId: user.id,
          role: 'admin',
        },
      },
    },
  })

  console.log('Created workspace:', workspace.name)

  const project = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Redesign company website',
      color: '#3B82F6',
      workspaceId: workspace.id,
    },
  })

  console.log('Created project:', project.name)

  const tasks = await prisma.task.createMany({
    data: [
      {
        title: 'Design homepage mockup',
        description: 'Create initial design for the homepage',
        projectId: project.id,
        priority: 'high',
        status: 'done',
      },
      {
        title: 'Implement responsive navigation',
        projectId: project.id,
        priority: 'high',
        status: 'in-progress',
      },
      {
        title: 'Optimize images for web',
        projectId: project.id,
        priority: 'medium',
        status: 'todo',
      },
      {
        title: 'Write content for about page',
        projectId: project.id,
        priority: 'low',
        status: 'backlog',
      },
    ],
  })

  console.log('Created tasks:', tasks.count)

  const sessions = []
  for (let i = 0; i < 10; i++) {
    const startTime = new Date()
    startTime.setDate(startTime.getDate() - i)
    startTime.setHours(9 + i % 8, 0, 0, 0)

    const endTime = new Date(startTime)
    endTime.setMinutes(endTime.getMinutes() + 25)

    await prisma.session.create({
      data: {
        userId: user.id,
        projectId: project.id,
        startTime,
        endTime,
        plannedDurationMinutes: 25,
        actualDurationMinutes: 25,
        type: 'focus',
        status: 'completed',
        tags: ['deep-work'],
      },
    })
  }

  console.log('Created 10 demo sessions')

  await prisma.notificationPreference.create({
    data: {
      userId: user.id,
      weeklySummaryEmail: true,
      streakReminderEmail: true,
      sessionFinishedToast: true,
      dailyPrompt: true,
    },
  })

  console.log('Created notification preferences')

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
