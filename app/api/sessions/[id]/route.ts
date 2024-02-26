import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

const updateSessionSchema = z.object({
  endTime: z.string().optional(),
  actualDurationMinutes: z.number().int().positive().optional(),
  notes: z.string().optional(),
  status: z.enum(['in-progress', 'completed', 'abandoned']).optional(),
})

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const session = await prisma.session.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    })

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    const body = await req.json()
    const data = updateSessionSchema.parse(body)

    const updatedSession = await prisma.session.update({
      where: { id: params.id },
      data: {
        ...data,
        endTime: data.endTime ? new Date(data.endTime) : undefined,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        task: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    })

    return NextResponse.json({ session: updatedSession })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update session' },
      { status: 500 }
    )
  }
}
