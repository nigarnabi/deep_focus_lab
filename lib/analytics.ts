import { prisma } from './prisma'

export async function getDailyAnalytics(userId: string, date: Date) {
  const startOfDay = new Date(date)
  startOfDay.setHours(0, 0, 0, 0)
  const endOfDay = new Date(date)
  endOfDay.setHours(23, 59, 59, 999)

  const sessions = await prisma.session.findMany({
    where: {
      userId,
      startTime: {
        gte: startOfDay,
        lte: endOfDay,
      },
      status: 'completed',
    },
    include: {
      project: {
        select: {
          id: true,
          name: true,
          color: true,
        },
      },
    },
  })

  const totalMinutes = sessions.reduce(
    (sum, session) => sum + (session.actualDurationMinutes || 0),
    0
  )

  const projectBreakdown = sessions.reduce((acc, session) => {
    if (session.project) {
      if (!acc[session.project.id]) {
        acc[session.project.id] = {
          project: session.project,
          minutes: 0,
          sessionCount: 0,
        }
      }
      acc[session.project.id].minutes += session.actualDurationMinutes || 0
      acc[session.project.id].sessionCount += 1
    }
    return acc
  }, {} as Record<string, any>)

  return {
    date: date.toISOString(),
    totalMinutes,
    sessionCount: sessions.length,
    projectBreakdown: Object.values(projectBreakdown),
  }
}

export async function getWeeklyAnalytics(userId: string, startDate: Date) {
  const endDate = new Date(startDate)
  endDate.setDate(endDate.getDate() + 7)

  const sessions = await prisma.session.findMany({
    where: {
      userId,
      startTime: {
        gte: startDate,
        lt: endDate,
      },
      status: 'completed',
    },
    include: {
      project: {
        select: {
          id: true,
          name: true,
          color: true,
        },
      },
    },
  })

  const dailyBreakdown = []
  for (let i = 0; i < 7; i++) {
    const day = new Date(startDate)
    day.setDate(day.getDate() + i)
    const dayStart = new Date(day)
    dayStart.setHours(0, 0, 0, 0)
    const dayEnd = new Date(day)
    dayEnd.setHours(23, 59, 59, 999)

    const daySessions = sessions.filter(
      (s) => s.startTime >= dayStart && s.startTime <= dayEnd
    )

    dailyBreakdown.push({
      date: day.toISOString(),
      totalMinutes: daySessions.reduce(
        (sum, s) => sum + (s.actualDurationMinutes || 0),
        0
      ),
      sessionCount: daySessions.length,
    })
  }

  const totalMinutes = sessions.reduce(
    (sum, session) => sum + (session.actualDurationMinutes || 0),
    0
  )

  const projectBreakdown = sessions.reduce((acc, session) => {
    if (session.project) {
      if (!acc[session.project.id]) {
        acc[session.project.id] = {
          project: session.project,
          minutes: 0,
          sessionCount: 0,
        }
      }
      acc[session.project.id].minutes += session.actualDurationMinutes || 0
      acc[session.project.id].sessionCount += 1
    }
    return acc
  }, {} as Record<string, any>)

  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    totalMinutes,
    sessionCount: sessions.length,
    dailyBreakdown,
    projectBreakdown: Object.values(projectBreakdown),
  }
}
