import type { SoloReport } from './soloReport'

/**
 * 半程分享文案：先抛「我是谁」的身份钩子和超能力金句，
 * 再用「你的答案会决定我们变成哪种」召唤对方参与——把点击动机从看报告转成补全关系。
 * 不编造单人阶段的默契百分比。
 */
export function buildSoloShareText(
  report: SoloReport,
  selfName: string,
  partnerName: string,
  url: string
): string {
  return [
    `测完 25 题，原来我是「${report.style.name}」`,
    `「${report.style.tagline}」`,
    `我的超能力：${report.superpower}`,
    `最想被补的一课：${report.growthLesson}`,
    `${selfName || '我'}先交卷了——${partnerName || 'TA'}的答案，会决定我们最后变成哪种关系`,
    `👉 来测你们的：${url}`,
    '#情侣测评 #关系类型 #恋爱日常 #测测你们',
  ].join('\n')
}