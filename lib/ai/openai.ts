import OpenAI from 'openai'

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null

export async function generateWeeklySummary(
  sessions: any[],
  tasks: any[]
): Promise<string> {
  if (!openai) {
    return 'OpenAI API key not configured. Please set OPENAI_API_KEY in your environment variables.'
  }

  const totalMinutes = sessions.reduce(
    (sum, s) => sum + (s.actualDurationMinutes || 0),
    0
  )
  const completedTasks = tasks.filter((t) => t.status === 'done')

  const prompt = `Generate a brief, encouraging weekly summary for a knowledge worker based on their focus sessions and tasks.

Statistics:
- Total focus time: ${Math.floor(totalMinutes / 60)} hours ${totalMinutes % 60} minutes
- Number of sessions: ${sessions.length}
- Tasks completed: ${completedTasks.length}
- Average session length: ${sessions.length > 0 ? Math.round(totalMinutes / sessions.length) : 0} minutes

Please provide:
1. A brief overview of their week
2. Key highlights and achievements
3. One actionable suggestion for improvement

Keep it concise (150 words max) and motivating.`

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a productivity coach helping knowledge workers understand their work patterns.',
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: 300,
      temperature: 0.7,
    })

    return response.choices[0]?.message?.content || 'Unable to generate summary.'
  } catch (error) {
    console.error('OpenAI API error:', error)
    return 'Failed to generate summary. Please try again later.'
  }
}

export async function generateDailyPlan(
  tasks: any[],
  avgSessionMinutes: number
): Promise<string> {
  if (!openai) {
    return 'OpenAI API key not configured.'
  }

  const pendingTasks = tasks.filter((t) => t.status !== 'done')
  const highPriorityTasks = pendingTasks.filter((t) => t.priority === 'high')

  const prompt = `Create a focused daily plan for a knowledge worker.

Available tasks:
${pendingTasks
  .slice(0, 10)
  .map((t) => `- ${t.title} (${t.priority} priority)`)
  .join('\n')}

Context:
- High priority tasks: ${highPriorityTasks.length}
- Average session length: ${avgSessionMinutes} minutes

Suggest:
1. Which 3-5 tasks to prioritize today
2. How many focus sessions to plan
3. One tip for staying focused

Be brief (100 words max) and actionable.`

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a productivity coach focused on deep work and prioritization.',
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: 200,
      temperature: 0.7,
    })

    return response.choices[0]?.message?.content || 'Unable to generate plan.'
  } catch (error) {
    console.error('OpenAI API error:', error)
    return 'Failed to generate plan. Please try again later.'
  }
}
