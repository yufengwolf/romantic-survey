import type { PosterTheme } from './PosterThemeTokens'

interface PosterRadarProps {
  labels: string[]          // 5 个维度名
  valuesA: number[]         // A 各维度分（5-20）
  valuesB: number[]         // B 各维度分（5-20）
  theme: PosterTheme
  size?: number
  fullMark?: number
  fontSize?: number
}

// 纯 SVG 手绘五边形双人雷达（无 recharts，html-to-image 导出 100% 确定性）
export function PosterRadar({
  labels,
  valuesA,
  valuesB,
  theme,
  size = 300,
  fullMark = 20,
  fontSize = 15,
}: PosterRadarProps) {
  // 预留左右横向留白，保证两侧维度名不被裁切
  const w = size + fontSize * 7
  const h = size
  const cx = w / 2
  const cy = h / 2
  const radius = size / 2 - fontSize * 2.2
  const n = labels.length

  // 顶点坐标（从正上方开始，顺时针）
  const pointAt = (i: number, r: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)] as const
  }

  const polygon = (values: number[]) =>
    values
      .map((v, i) => {
        const [x, y] = pointAt(i, (Math.max(0, v) / fullMark) * radius)
        return `${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ')

  // 网格环（40%/70%/100%）
  const rings = [0.4, 0.7, 1].map((ratio) =>
    Array.from({ length: n }, (_, i) => {
      const [x, y] = pointAt(i, radius * ratio)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    }).join(' ')
  )

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {rings.map((pts, i) => (
        <polygon
          key={i}
          points={pts}
          fill="none"
          stroke={theme.radarGrid}
          strokeWidth={1}
        />
      ))}
      {labels.map((_, i) => {
        const [x, y] = pointAt(i, radius)
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            stroke={theme.radarGrid}
            strokeWidth={1}
          />
        )
      })}
      <polygon
        points={polygon(valuesA)}
        fill={theme.radarA}
        fillOpacity={0.22}
        stroke={theme.radarA}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <polygon
        points={polygon(valuesB)}
        fill={theme.radarB}
        fillOpacity={0.18}
        stroke={theme.radarB}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {labels.map((label, i) => {
        const [x, y] = pointAt(i, radius + fontSize * 1.15)
        const anchor =
          Math.abs(x - cx) < size * 0.06 ? 'middle' : x > cx ? 'start' : 'end'
        return (
          <text
            key={label}
            x={x}
            y={y}
            textAnchor={anchor}
            dominantBaseline="middle"
            fontSize={fontSize}
            fill={theme.textSecondary}
          >
            {label}
          </text>
        )
      })}
    </svg>
  )
}
