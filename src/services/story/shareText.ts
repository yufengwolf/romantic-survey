import type { StoryBundle } from './types'
import type { ShareBranding } from './branding'
import { siteUrl } from './branding'
import { sections } from '@/data/questions'

// 维度合计分(10-40)换算 5 星
function stars(sum: number): string {
  const n = Math.max(1, Math.min(5, Math.round((sum / 40) * 5)))
  return '★'.repeat(n) + '☆'.repeat(5 - n)
}

/**
 * 生成小红书发布文案（含话题标签与引流链接）
 */
export function buildShareText(
  story: StoryBundle,
  brand: ShareBranding
): string {
  const { type, telepathy, highlights, names, combinedSectionScores } = story
  const highlightLine =
    highlights[0]?.kind === 'consensus'
      ? highlights[0].questionText
      : `最默契瞬间：「${highlights[0]?.questionText ?? ''}」`

  const dims = sections
    .map((s) => `${s.name.slice(0, 2)}${stars(combinedSectionScores[s.id])}`)
    .join(' ')

  return [
    `💞 和${names.b}测了情侣关系健康度，我们是「${type.name}」`,
    `「${type.tagline}」`,
    `默契指数 ${telepathy.percent}%（${telepathy.levelLabel}）· 25 道题里我们越选越像`,
    highlightLine,
    dims,
    '',
    `👉 测你们的：${siteUrl(brand)}`,
    '#情侣测评 #情侣默契 #恋爱日常 #关系测试 #情侣必测',
  ].join('\n')
}
