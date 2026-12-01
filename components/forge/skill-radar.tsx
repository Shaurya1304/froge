'use client'

import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import type { Developer } from '@/lib/mock-data'
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart } from 'recharts'

const chartConfig = {
  score: { label: 'Portfolio signal', color: 'var(--chart-1)' },
} satisfies ChartConfig

const scoresBySpecialty: Record<string, number[]> = {
  'Full Stack': [91, 88, 65, 68, 87],
  Frontend: [98, 63, 70, 61, 85],
  Backend: [66, 97, 74, 83, 88],
  'AI / ML': [68, 78, 98, 93, 81],
  DevOps: [62, 84, 71, 80, 97],
  'Data Engineering': [60, 78, 81, 98, 87],
}

const dimensions = ['Frontend', 'Backend', 'AI / ML', 'Data', 'Delivery']

export function SkillRadar({ developer }: { developer: Developer }) {
  const baseline = scoresBySpecialty[developer.specialty] ?? [75, 75, 75, 75, 75]
  const experienceLift = Math.min(6, Math.floor(developer.experience / 2))
  const data = dimensions.map((skill, index) => ({
    skill,
    score: Math.min(99, baseline[index] + (index === 4 ? experienceLift : 0)),
  }))

  return (
    <ChartContainer config={chartConfig} className="skill-radar-chart" role="img" aria-label={`Illustrative skill strengths for ${developer.name}`}>
      <RadarChart data={data} outerRadius="68%" accessibilityLayer>
        <PolarGrid stroke="rgba(148, 163, 184, 0.22)" />
        <PolarAngleAxis dataKey="skill" tick={{ fill: '#78869a', fontSize: 10 }} tickLine={false} />
        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
        <Radar dataKey="score" stroke="var(--color-score)" fill="var(--color-score)" fillOpacity={0.16} strokeWidth={2} dot={{ r: 3, fill: 'var(--color-score)' }} isAnimationActive />
      </RadarChart>
    </ChartContainer>
  )
}
