import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDailyAnalytics, getWeeklyAnalytics } from '@/lib/analytics'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') // 'daily' | 'weekly'
    const date = searchParams.get('date') || new Date().toISOString()

    const analyticsDate = new Date(date)

    if (type === 'daily') {
      const data = await getDailyAnalytics(user.id, analyticsDate)
      return NextResponse.json(data)
    } else if (type === 'weekly') {
      const data = await getWeeklyAnalytics(user.id, analyticsDate)
      return NextResponse.json(data)
    } else {
      return NextResponse.json(
        { error: 'Invalid type parameter' },
        { status: 400 }
      )
    }
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
