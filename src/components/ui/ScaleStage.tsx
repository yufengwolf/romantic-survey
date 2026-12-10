import { useLayoutEffect, useState, type ReactNode } from 'react'

/**
 * 一屏自适应舞台。
 *
 * 分两种策略：
 * - 手机/窄屏（vw ≤ 480）：严格以宽度铺满，scale = vw / 设计宽，无上限。
 *   视觉宽 = 设计宽 × scale = 视口宽 → 满宽无左右间隙；设计高度动态 = vh / scale。
 * - 桌面/宽屏（vw > 480）：手机画布等比放大但设上限（MAX_SCALE），
 *   避免宽屏上被放到近 5 倍导致字巨大、内容只露一半。画布按设计比例居中，
 *   左右留白属正常手机画布展示，不再强行撑满整个宽屏。
 *
 * 全程等比缩放，文字/图形不变形。设计高度变小时内部 FitHeight 自动压缩内容。
 * transform 会让画布成为内部 fixed/absolute 浮层的包含块，
 * 所以海报预览、完整报告、音乐按钮、调试条都会限制在画布内同步缩放。
 */
const DESIGN_W = 390
/** 手机基准高度，用于桌面画布保持 390×844 比例 */
const DESIGN_H = 844
/** 手机画布在桌面上的最大放大倍数（约 1.35× → 宽 527px，字不至于过大） */
const MAX_SCALE = 1.35
/** 超过此宽度视为桌面/平板，改用居中画布策略 */
const DESKTOP_BREAKPOINT = 480

export function ScaleStage({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState({ scale: 1, height: 844 })

  useLayoutEffect(() => {
    const compute = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      if (!vw || !vh) return
      let scale: number
      let height: number
      if (vw <= DESKTOP_BREAKPOINT) {
        // 手机：宽度铺满，无上限
        scale = vw / DESIGN_W
        height = vh / scale
      } else {
        // 桌面/平板：等比放大但封顶，画布保持设计比例完整可见、居中留白
        scale = Math.min(vw / DESIGN_W, vh / DESIGN_H, MAX_SCALE)
        height = DESIGN_H
      }
      setStage((prev) =>
        Math.abs(prev.scale - scale) > 0.0005 || Math.abs(prev.height - height) > 0.5
          ? { scale, height }
          : prev
      )
    }
    compute()
    window.addEventListener('resize', compute)
    window.addEventListener('orientationchange', compute)
    // iOS 地址栏收起会改变 innerHeight
    window.visualViewport?.addEventListener('resize', compute)
    return () => {
      window.removeEventListener('resize', compute)
      window.removeEventListener('orientationchange', compute)
      window.visualViewport?.removeEventListener('resize', compute)
    }
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden flex items-center justify-center bg-rose-100">
      <div
        className="relative shrink-0 overflow-hidden bg-rose-50"
        style={{
          width: DESIGN_W,
          height: stage.height,
          transform: `scale(${stage.scale})`,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </div>
    </div>
  )
}
