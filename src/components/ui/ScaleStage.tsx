import { useLayoutEffect, useState, type ReactNode } from 'react'

/**
 * 一屏自适应舞台。
 *
 * 以「宽度」为基准确定缩放：scale = 视口宽 / 设计宽。
 * 画布的「设计高度」动态取 视口高 / scale，于是缩放后视觉尺寸恰好等于视口：
 *   视觉宽 = 设计宽 × scale = 视口宽  → 满宽、无左右间隙
 *   视觉高 = 设计高 × scale = 视口高  → 满高、无上下间隙
 * 全程等比缩放，文字/图形不变形。设计高度变小（矮屏）时，内部 FitHeight
 * 会按新的可用高度自动压缩内容，保证任意屏幕下完整落在一屏、无滚动。
 *
 * transform 会让画布成为内部 fixed/absolute 浮层的包含块，
 * 所以海报预览、完整报告、音乐按钮、调试条都会限制在画布内同步缩放。
 */
const DESIGN_W = 390

export function ScaleStage({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState({ scale: 1, height: 844 })

  useLayoutEffect(() => {
    const compute = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      if (!vw || !vh) return
      // 严格以宽度铺满，不设上限：视觉宽 = DESIGN_W × scale = vw
      const scale = vw / DESIGN_W
      const height = vh / scale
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
