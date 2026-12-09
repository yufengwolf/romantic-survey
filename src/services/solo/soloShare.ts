import type { SoloReport } from './soloReport'

/**
 * 半程分享文案：先给自己的结论，再用「解锁合盘」制造好奇。
 * 不编造单人阶段的默契百分比。
 */
export function buildSoloShareText(
  report: SoloReport,
  selfName: string,
  partnerName: string,
  url: string
): string {
  return [
    `我刚做完情侣关系健康度测评，我是「${report.style.name}」`,
    `「${report.style.tagline}」`,
    `我的发光项是${report.topSectionName}：${report.superpower}`,
    `最想被补的一课是${report.bottomSectionName}：${report.growthLesson}`,
    `${selfName || '我'}答完了，${partnerName || 'TA'}答完才能解锁我们的合盘结果`,
    `👉 ${url}`,
    '#情侣测评 #情侣默契 #恋爱日常',
  ].join('\n')
}
