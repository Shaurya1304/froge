import type { Developer } from '@/lib/mock-data'

export type MatchProject = {
  id: string
  title: string
  shortTitle: string
  summary: string
  prioritySkills: string[]
  contextSignals: string[]
  targetExperienceYears: number
  maxHourlyRate: number
  startWindowWeeks: number
}

export type ProjectEntry = MatchProject & { slug?: string }

export const matchProjects: MatchProject[] = [
  {
    id: 'ai-document-assistant',
    title: 'AI Document Assistant',
    shortTitle: 'DOCS AI',
    summary: 'A secure workspace for searching PDFs and getting evidence-linked answers.',
    prioritySkills: ['Next.js', 'Python', 'PostgreSQL', 'Vector search', 'LLM evaluation'],
    contextSignals: ['document', 'search', 'citation', 'retrieval', 'pdf', 'knowledge base'],
    targetExperienceYears: 5,
    maxHourlyRate: 4000,
    startWindowWeeks: 2,
  },
  {
    id: 'shopify-storefront',
    title: 'Shopify Storefront',
    shortTitle: 'STOREFRONT',
    summary: 'A polished commerce experience with a fast catalog, checkout, and storefront operations.',
    prioritySkills: ['React', 'Shopify', 'TypeScript', 'Payments', 'Product design'],
    contextSignals: ['shopify', 'commerce', 'checkout', 'catalog', 'storefront', 'online store'],
    targetExperienceYears: 4,
    maxHourlyRate: 3200,
    startWindowWeeks: 2,
  },
  {
    id: 'analytics-dashboard',
    title: 'Analytics Dashboard',
    shortTitle: 'ANALYTICS',
    summary: 'A data-rich reporting product that turns operational metrics into clear decisions.',
    prioritySkills: ['Python', 'SQL', 'Data visualization', 'PostgreSQL', 'AWS'],
    contextSignals: ['analytics', 'dashboard', 'reporting', 'metrics', 'data pipeline', 'visualization'],
    targetExperienceYears: 5,
    maxHourlyRate: 3500,
    startWindowWeeks: 3,
  },
  {
    id: 'wellness-companion',
    title: 'Wellness Companion App',
    shortTitle: 'WELLNESS',
    summary: 'A thoughtful mobile companion for daily habits, personal wellbeing, and care routines.',
    prioritySkills: ['React Native', 'TypeScript', 'Supabase', 'Push notifications', 'Product design'],
    contextSignals: ['wellness', 'habit', 'mobile app', 'care', 'health', 'companion'],
    targetExperienceYears: 4,
    maxHourlyRate: 3000,
    startWindowWeeks: 3,
  },
]

const skillAliases: Record<string, string[]> = {
  'next.js': ['next.js', 'nextjs'],
  react: ['react', 'next.js', 'nextjs'],
  'react native': ['react native', 'expo', 'flutter'],
  typescript: ['typescript', 'next.js', 'react native'],
  python: ['python', 'fastapi', 'django', 'airflow'],
  postgresql: ['postgresql', 'postgres', 'pgvector'],
  'vector search': ['vector search', 'vector database', 'vector db', 'pgvector', 'pinecone', 'qdrant', 'chroma', 'weaviate', 'rag', 'langchain', 'llamaindex'],
  'llm evaluation': ['llm evaluation', 'model evaluation', 'evaluation', 'openai', 'llm', 'rag', 'pytorch'],
  shopify: ['shopify', 'liquid', 'commerce'],
  payments: ['payments', 'payment', 'stripe', 'razorpay', 'checkout'],
  'product design': ['product design', 'figma', 'ux', 'user research', 'design system', 'accessibility'],
  sql: ['sql', 'postgresql', 'postgres', 'snowflake', 'bigquery', 'dbt'],
  'data visualization': ['data visualization', 'd3', 'recharts', 'dashboard', 'analytics'],
  aws: ['aws', 'cloud', 's3', 'terraform'],
  supabase: ['supabase'],
  'push notifications': ['push notifications', 'firebase messaging', 'expo notifications'],
}

function includesSignal(text: string, signal: string) {
  const aliases = skillAliases[signal.toLowerCase()] ?? [signal.toLowerCase()]
  return aliases.some(alias => text.includes(alias))
}

function weeksUntilAvailable(availability: string) {
  if (availability.toLowerCase().includes('now')) return 0
  const weeks = availability.match(/(\d+)\s*week/i)
  return weeks ? Number(weeks[1]) : 4
}

export function scoreDeveloperForProject(developer: Developer, project: MatchProject): Developer {
  const portfolioText = developer.portfolio
    .map(item => `${item.name} ${item.description} ${item.stack.join(' ')}`)
    .join(' ')
    .toLowerCase()
  const profileText = `${developer.name} ${developer.role} ${developer.specialty} ${developer.skills.join(' ')} ${developer.bio} ${portfolioText}`.toLowerCase()
  const matchedSkills = project.prioritySkills.filter(skill => includesSignal(profileText, skill))
  const unmatchedSkills = project.prioritySkills.filter(skill => !matchedSkills.includes(skill))
  const matchedContext = project.contextSignals.filter(signal => profileText.includes(signal.toLowerCase()))

  const technical = Math.round(50 + (matchedSkills.length / project.prioritySkills.length) * 50)
  const experienceFit = Math.round(55 + Math.min(developer.experience / project.targetExperienceYears, 1) * 45)
  const similarity = Math.round(52 + (matchedContext.length / project.contextSignals.length) * 48)
  const weeksToStart = weeksUntilAvailable(developer.availability)
  const availabilityFit = Math.max(45, Math.min(100, 100 - Math.max(0, weeksToStart - project.startWindowWeeks) * 12))
  const budgetFit = developer.rate <= project.maxHourlyRate
    ? Math.round(94 + ((project.maxHourlyRate - developer.rate) / project.maxHourlyRate) * 6)
    : Math.max(35, Math.round(94 - ((developer.rate - project.maxHourlyRate) / project.maxHourlyRate) * 50))
  const match = Math.round(
    technical * 0.34 +
    experienceFit * 0.18 +
    similarity * 0.22 +
    availabilityFit * 0.12 +
    budgetFit * 0.14,
  )

  const factors = [
    matchedSkills.length
      ? `Strong technical overlap: ${matchedSkills.slice(0, 3).join(', ')}${matchedSkills.length > 3 ? `, +${matchedSkills.length - 3} more` : ''}.`
      : 'The profile shows adjacent experience, but no priority skills are listed verbatim.',
    matchedContext.length
      ? `Relevant profile signals: ${matchedContext.slice(0, 3).join(', ')}.`
      : `The profile lists ${developer.portfolio.length} sample projects; review them for this brief during an intro call.`,
    developer.rate <= project.maxHourlyRate
      ? `Indicative rate of ₹${developer.rate.toLocaleString('en-IN')}/hr is within the project target.`
      : `Indicative rate is ₹${(developer.rate - project.maxHourlyRate).toLocaleString('en-IN')}/hr above the project target.`,
  ]

  const gaps = [
    ...(unmatchedSkills.length ? [`Not listed on this profile: ${unmatchedSkills.slice(0, 2).join(', ')}.`] : []),
    ...(budgetFit < 80 ? ['The indicative rate is above the project target range.'] : []),
    ...(availabilityFit < 80 ? ['Listed availability may start later than this project’s target window.'] : []),
  ]

  return {
    ...developer,
    match,
    technical,
    experienceFit,
    similarity,
    availabilityFit,
    budgetFit,
    factors,
    gaps: gaps.length ? gaps : ['Confirm scope, milestones, and technical preferences in an introductory conversation.'],
  }
}
