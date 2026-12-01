import { matchProjects, type MatchProject } from '@/lib/project-matching'

export type DemoProjectId = 'ai-document-assistant' | 'shopify-storefront'
export type DemoMessage = { role: 'assistant' | 'user'; text: string; time: string }
export type ProjectBrief = {
  audience: string
  audienceConfirmed: boolean
  features: string[]
  platform: string
  stack: string[]
  budget: string
  timeline: string
  confirmed: string[]
  assumptions: string[]
  recommendations: string[]
  openQuestions: string[]
}

export type ScriptedProjectDemo = {
  project: MatchProject
  initialMessages: DemoMessage[]
  suggestedAnswers: string[][]
  replies: string[]
  completedMessages: DemoMessage[]
  initialBrief: ProjectBrief
  completedBrief: ProjectBrief
}

const aiDocumentMessages: DemoMessage[] = [
  { role: 'assistant', text: 'Welcome to the guided demo. I’ll build one sample project brief with scripted replies — no model is connected. What are you hoping to build?', time: '10:42 AM' },
  { role: 'user', text: 'I want a tool that helps my team find answers in all our PDFs.', time: '10:43 AM' },
  { role: 'assistant', text: 'A searchable document assistant — got it. Who will use it most often?', time: '10:43 AM' },
]

const aiDocumentInitialBrief: ProjectBrief = {
  audience: 'Internal team',
  audienceConfirmed: false,
  features: ['Search across PDFs', 'Ask questions in natural language', 'Review source passages'],
  platform: 'Not specified',
  stack: [],
  budget: 'Not discussed',
  timeline: 'Not discussed',
  confirmed: ['Find answers in team PDFs'],
  assumptions: ['A browser-based workspace may be a good starting point'],
  recommendations: ['Link answers to their source page or passage'],
  openQuestions: ['Which teams need access?', 'Should answers include source citations?', 'What is the target launch window?'],
}

const aiDocumentCompletedBrief: ProjectBrief = {
  audience: 'Internal team',
  audienceConfirmed: true,
  features: ['Secure PDF upload and organization', 'Semantic document search', 'Answers with source citations'],
  platform: 'Web application',
  stack: ['Next.js', 'Python', 'PostgreSQL'],
  budget: '₹4–6 lakh · needs validation',
  timeline: '10–14 weeks · needs validation',
  confirmed: ['Find answers in team PDFs', 'Internal team audience', 'PDF document support', 'Source-linked answers', 'Web application', 'Technology preference: Next.js, Python, PostgreSQL'],
  assumptions: ['A single internal workspace is a good first release'],
  recommendations: ['Link answers to the source document and page', 'Evaluate retrieval quality against a small test set'],
  openQuestions: ['What document volumes and file sizes should the first release support?'],
}

const aiDocumentAnswers = [
  ['My internal team', 'External customers', 'Both'],
  ['Yes, include page citations'],
  ['Next.js, Python, PostgreSQL', 'React, Node.js, PostgreSQL'],
  ['₹4–6 lakh · 10–14 weeks'],
]

const aiDocumentReplies = [
  'Great. I’ve scoped this for your audience. Should answers link to the exact PDF page or passage?',
  'Source-linked answers are in the brief. Which technical stack should the team start with?',
  'The stack is captured. What budget and first-launch window should I plan around?',
  'Budget and timeline are captured as estimates. Your AI Document Assistant brief is ready to review, then you can find matching developers.',
]

const aiDocumentCompletedMessages: DemoMessage[] = [
  ...aiDocumentMessages,
  { role: 'user', text: 'My internal team', time: '10:44 AM' },
  { role: 'assistant', text: aiDocumentReplies[0], time: '10:44 AM' },
  { role: 'user', text: 'Yes, include page citations.', time: '10:45 AM' },
  { role: 'assistant', text: aiDocumentReplies[1], time: '10:45 AM' },
  { role: 'user', text: 'Next.js, Python, PostgreSQL', time: '10:46 AM' },
  { role: 'assistant', text: aiDocumentReplies[2], time: '10:46 AM' },
  { role: 'user', text: '₹4–6 lakh · 10–14 weeks', time: '10:47 AM' },
  { role: 'assistant', text: aiDocumentReplies[3], time: '10:47 AM' },
]

const shopifyMessages: DemoMessage[] = [
  { role: 'assistant', text: 'Welcome to the guided demo. I’ll build a sample Shopify storefront brief with scripted replies — no model is connected. What are you hoping to sell?', time: '10:42 AM' },
  { role: 'user', text: 'A home goods store with curated product collections.', time: '10:43 AM' },
  { role: 'assistant', text: 'A Shopify storefront for home goods — got it. Who will be shopping there most often?', time: '10:43 AM' },
]

const shopifyInitialBrief: ProjectBrief = {
  audience: 'External customers',
  audienceConfirmed: false,
  features: ['Browse product collections', 'Search and filter products', 'Secure checkout and order updates'],
  platform: 'Not specified',
  stack: [],
  budget: 'Not discussed',
  timeline: 'Not discussed',
  confirmed: ['Create a storefront for a home goods brand'],
  assumptions: ['Shopify can remain the source of truth for products and inventory'],
  recommendations: ['Use collections and filters to help shoppers discover products'],
  openQuestions: ['Which customer markets are in scope?', 'Which product ranges launch first?', 'What is the target launch window?'],
}

const shopifyCompletedBrief: ProjectBrief = {
  audience: 'External customers',
  audienceConfirmed: true,
  features: ['Product catalog with collections and filters', 'Responsive product pages', 'Secure checkout and order updates'],
  platform: 'Web application',
  stack: ['Shopify', 'Next.js', 'TypeScript'],
  budget: '₹3–5 lakh · needs validation',
  timeline: '8–12 weeks · needs validation',
  confirmed: ['Create a storefront for a home goods brand', 'External customer audience', 'Product collections, search, and filters', 'Secure checkout and order updates', 'Web application', 'Technology preference: Shopify, Next.js, TypeScript'],
  assumptions: ['Shopify remains the source of truth for products and inventory'],
  recommendations: ['Keep product discovery mobile-first', 'Show shipping and returns information before checkout'],
  openQuestions: ['Which payment and shipping regions are in scope?', 'How many products and collections launch first?'],
}

const shopifyAnswers = [
  ['External customers', 'Both shoppers and store operators'],
  ['Product collections, search, and filters', 'Product pages and checkout'],
  ['Shopify + Next.js + TypeScript', 'Shopify theme with Liquid'],
  ['₹3–5 lakh · 8–12 weeks'],
]

const shopifyReplies = [
  'I’ve set shoppers as the primary audience. Which storefront features should be ready at launch?',
  'Product discovery is scoped. Should we use a custom Next.js storefront or a standard Shopify theme?',
  'The Shopify and frontend direction are captured. What budget and launch window should I plan around?',
  'Budget and timing are captured as estimates. Your Shopify Storefront brief is ready to review, then you can find developers.',
]

const shopifyCompletedMessages: DemoMessage[] = [
  ...shopifyMessages,
  { role: 'user', text: 'External customers', time: '10:44 AM' },
  { role: 'assistant', text: shopifyReplies[0], time: '10:44 AM' },
  { role: 'user', text: 'Product collections, search, and filters', time: '10:45 AM' },
  { role: 'assistant', text: shopifyReplies[1], time: '10:45 AM' },
  { role: 'user', text: 'Shopify + Next.js + TypeScript', time: '10:46 AM' },
  { role: 'assistant', text: shopifyReplies[2], time: '10:46 AM' },
  { role: 'user', text: '₹3–5 lakh · 8–12 weeks', time: '10:47 AM' },
  { role: 'assistant', text: shopifyReplies[3], time: '10:47 AM' },
]

const getProjectTemplate = (id: DemoProjectId) => matchProjects.find(project => project.id === id)!

export const demoProjectOptions = [getProjectTemplate('ai-document-assistant'), getProjectTemplate('shopify-storefront')]

export const scriptedProjectDemos: Record<DemoProjectId, ScriptedProjectDemo> = {
  'ai-document-assistant': {
    project: getProjectTemplate('ai-document-assistant'),
    initialMessages: aiDocumentMessages,
    suggestedAnswers: aiDocumentAnswers,
    replies: aiDocumentReplies,
    completedMessages: aiDocumentCompletedMessages,
    initialBrief: aiDocumentInitialBrief,
    completedBrief: aiDocumentCompletedBrief,
  },
  'shopify-storefront': {
    project: getProjectTemplate('shopify-storefront'),
    initialMessages: shopifyMessages,
    suggestedAnswers: shopifyAnswers,
    replies: shopifyReplies,
    completedMessages: shopifyCompletedMessages,
    initialBrief: shopifyInitialBrief,
    completedBrief: shopifyCompletedBrief,
  },
}

export function getDemoProjectId(value: unknown): DemoProjectId {
  return value === 'shopify-storefront' ? 'shopify-storefront' : 'ai-document-assistant'
}
