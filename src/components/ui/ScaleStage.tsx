import type { ReactNode } from 'react'

/**
 * 一屏自适应舞台。
 *
 * 不再做「固定 390×844 画布 + transform scale」——那套逻辑在桌面上把画布
 * 锁成约 500px 宽居中，左右大片留白，还会把字号一起放大，正是「内容挤在中
 * 间、字巨大」的根源。
 *
 * 现在 ScaleStage 只是一个铺满视口的容器：
 * - 宽度 100% 铺满，各页面用 flex / 百分比自适应横向排布；
 * - 字号一律用 CSS 原值（rem/px），不随屏幕放大；
 * - 高度由各页面自己在 h-full 内分配，FitHeight 仅作极矮屏的最后兜底。
 *
 * 不含 transform，因此内部 fixed 浮层（海报预览、完整报告、音乐按钮、赞赏
 * 弹窗）都相对视口定位，全屏铺满，不会再被限制在一块画布里。
 */
export function ScaleStage({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 overflow-hidden bg-rose-100">
      {children}
    </div>
  )
}
