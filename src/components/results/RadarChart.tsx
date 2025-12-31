import {
  RadarChart as RechartsRadar,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Legend,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import type { SurveyResults } from '@/types'
import { getRadarChartData } from '@/services/survey/ScoreCalculator'

interface RadarChartProps {
  resultsA: SurveyResults
  resultsB?: SurveyResults
  labelA?: string
  labelB?: string
}

export function RadarChart({
  resultsA,
  resultsB,
  labelA = 'A',
  labelB = 'B',
}: RadarChartProps) {
  const data = getRadarChartData(resultsA, resultsB)

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsRadar cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis
            dataKey="section"
            tick={{ fill: '#64748b', fontSize: 12 }}
            tickLine={false}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 20]}
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            tickCount={5}
            axisLine={false}
          />
          <Radar
            name={labelA}
            dataKey="myScore"
            stroke="#334155"
            fill="#334155"
            fillOpacity={0.3}
            strokeWidth={2}
          />
          {resultsB && (
            <Radar
              name={labelB}
              dataKey="partnerScore"
              stroke="#8b5cf6"
              fill="#8b5cf6"
              fillOpacity={0.2}
              strokeWidth={2}
            />
          )}
          <Legend
            wrapperStyle={{ paddingTop: 20 }}
            formatter={(value) => (
              <span className="text-slate-600 text-sm">{value}</span>
            )}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '8px 12px',
            }}
            formatter={(value: number, name: string) => [
              `${value} 分`,
              name,
            ]}
            labelFormatter={(label) => `${label}`}
          />
        </RechartsRadar>
      </ResponsiveContainer>
    </div>
  )
}
