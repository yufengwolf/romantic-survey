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
 * 生成小红书发布文案。
 * 社交逻辑：先抛「身份标签 + 金句」当钩子（别人愿意截图/对号入座），
 * 再给可讨论的细节，最后用一句「召唤」把互动引向评论区和 @ 对象，而不是干巴巴的报告结论。
 */
export function buildShareText(
  story: StoryBundle,
  brand: ShareBranding
): string {
  const { type, telepathy, highlights, names, combinedSectionScores } = story
  const highlightLine =
    highlights[0]?.kind === 'consensus'
      ? `连「${highlights[0].questionText}」都想到一块去了`
      : `最默契的一题：「${highlights[0]?.questionText ?? ''}」`

  const dims = sections
    .map((s) => `${s.name.slice(0, 2)}${stars(combinedSectionScores[s.id])}`)
    .join(' ')

  return [
    `和${names.b}测完 25 题，我们是「${type.name}」`,
    `「${type.tagline}」`,
    `默契 ${telepathy.percent}% · ${highlightLine}`,
    dims,
    '',
    `@你家的那位，来测测你们是哪种 → ${siteUrl(brand)}`,
    '#情侣测评 #关系类型 #情侣默契 #恋爱日常 #测测你们',
  ].join('\n')
}