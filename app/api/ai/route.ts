import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { generateWeeklySummary, generateDailyPlan } from '@/lib/ai/openai'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { type } = await req.json()

    if (type === 'weekly-summary') {
      const endDate = new Date()
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 7)

      const sessions = await prisma.session.findMany({
        where: {
          userId: user.id,
          startTime: {
            gte: startDate,
            lte: endDate,
          },
          status: 'completed',
        },
      })

      const tasks = await prisma.task.findMany({
        where: {
          project: {
            workspace: {
              members: {
                some: {
                  userId: user.id,
                },
              },
            },
          },
          updatedAt: {
            gte: startDate,
          },
        },
      })

      const summary = await generateWeeklySummary(sessions, tasks)

      await prisma.aIRequestLog.create({
        data: {
          userId: user.id,
          requestType: 'weekly-summary',
          promptTokens: 0,
          responseText: summary,
        },
      })

      return NextResponse.json({ summary })
    } else if (type === 'daily-plan') {
      const tasks = await prisma.task.findMany({
        where: {
          project: {
            workspace: {
              members: {
                some: {
                  userId: user.id,
                },
              },
            },
          },
          status: {
            in: ['todo', 'in-progress'],
          },
        },
        take: 20,
      })

      const recentSessions = await prisma.session.findMany({
        where: {
          userId: user.id,
          status: 'completed',
        },
        take: 10,
        orderBy: {
          startTime: 'desc',
        },
      })

      const avgSessionMinutes =
        recentSessions.length > 0
          ? Math.round(
              recentSessions.reduce(
                (sum, s) => sum + (s.actualDurationMinutes || 0),
                0
              ) / recentSessions.length
            )
          : 25

      const plan = await generateDailyPlan(tasks, avgSessionMinutes)

      await prisma.aIRequestLog.create({
        data: {
          userId: user.id,
          requestType: 'daily-plan',
          promptTokens: 0,
          responseText: plan,
        },
      })

      return NextResponse.json({ plan })
    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    }
  } catch (error) {
    console.error('AI API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate AI response' },
      { status: 500 }
    )
  }
}
