'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { projects } from '@/lib/db/schema'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Sign in required to edit projects.')
  return session.user.id
}

function parseStringList(value: unknown, label: string, maxItems: number) {
  if (!Array.isArray(value)) throw new Error(`${label} must be a list.`)
  const items = [...new Set(value.map(item => typeof item === 'string' ? item.trim() : '').filter(Boolean))]
  if (items.length < 1 || items.length > maxItems || items.some(item => item.length > 60)) {
    throw new Error(`${label} must contain 1–${maxItems} items of at most 60 characters.`)
  }
  return items
}

function requireInteger(value: unknown, label: string, min: number, max: number) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${label} must be a whole number between ${min} and ${max}.`)
  }
  return value
}

function shortTitleFor(title: string) {
  return title.trim().split(/\s+/).slice(0, 2).join(' ').toUpperCase().slice(0, 14)
}

export async function updateProject(id: string, input: {
  title: string
  summary: string
  prioritySkills: string[]
  contextSignals: string[]
  targetExperienceYears: number
  maxHourlyRate: number
  startWindowWeeks: number
}) {
  const userId = await getUserId()
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error('This project could not be found.')
  }
  if (!input || typeof input.title !== 'string' || typeof input.summary !== 'string') {
    throw new Error('Enter a project title and summary.')
  }

  const title = input.title.trim()
  const summary = input.summary.trim()
  if (title.length < 3 || title.length > 80) throw new Error('Project title must be 3–80 characters.')
  if (summary.length < 10 || summary.length > 600) throw new Error('Project summary must be 10–600 characters.')

  const prioritySkills = parseStringList(input.prioritySkills, 'Priority skills', 15)
  const contextSignals = parseStringList(input.contextSignals, 'Context keywords', 20)
  const targetExperienceYears = requireInteger(input.targetExperienceYears, 'Experience target', 1, 40)
  const maxHourlyRate = requireInteger(input.maxHourlyRate, 'Hourly rate target', 300, 500000)
  const startWindowWeeks = requireInteger(input.startWindowWeeks, 'Start window', 0, 52)

  const [updatedProject] = await db
    .update(projects)
    .set({
      title,
      shortTitle: shortTitleFor(title),
      summary,
      prioritySkills,
      contextSignals,
      targetExperienceYears,
      maxHourlyRate,
      startWindowWeeks,
      updatedAt: new Date(),
    })
    .where(and(eq(projects.id, id), eq(projects.userId, userId)))
    .returning()

  if (!updatedProject) throw new Error('This project could not be found.')

  revalidatePath('/projects')
  revalidatePath('/developers')
  return updatedProject
}
