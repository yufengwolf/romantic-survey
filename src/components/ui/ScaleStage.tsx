import { useEffect, useState, type ReactNode } from 'react'

/**
 * 一屏自适应舞台。
 *
 * 把内容放进一个固定设计尺寸的画布，再按视口做等比缩放（contain）。
 * 效果：任意屏幕宽高比下，内容都完整落在可视区内、不出现滚动条，
 * 因此任意时刻截屏都是完整的一屏 —— 满足「截屏完整、无需滚轮」的硬要求。
 *
 * 画布本身用 transform: scale，会成为内部所有 fixed/absolute 浮层的包含块，
 * 所以海报预览、完整报告、Toast 等都会自动限制在画布内同步缩放。
 */
const DESIGN_W = 390
const DESIGN_H = 844

/** 设计画布太矮时（如平板横屏），最多放大到该倍数，避免内容糊掉/过度留白 */
const MAX_SCALE = 1.25

export function ScaleStage({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const compute = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      if (!vw || !vh) return
      const next = Math.min(vw / DESIGN_W, vh / DESIGN_H, MAX_SCALE)
      setScale(next)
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
          height: DESIGN_H,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </div>
    </div>
  )
}
