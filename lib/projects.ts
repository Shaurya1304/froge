import { asc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { projects } from '@/lib/db/schema'
import { matchProjects } from '@/lib/project-matching'

export async function getProjectsForUser(userId: string) {
  const existing = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(asc(projects.createdAt))

  if (existing.length) return existing

  await db.insert(projects).values(matchProjects.map(project => ({
    userId,
    slug: project.id,
    title: project.title,
    shortTitle: project.shortTitle,
    summary: project.summary,
    prioritySkills: project.prioritySkills,
    contextSignals: project.contextSignals,
    targetExperienceYears: project.targetExperienceYears,
    maxHourlyRate: project.maxHourlyRate,
    startWindowWeeks: project.startWindowWeeks,
  }))).onConflictDoNothing({ target: [projects.userId, projects.slug] })

  return db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(asc(projects.createdAt))
}
