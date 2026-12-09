import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/**
 * 高度自适应容器：当子内容的自然高度超过可用高度时，整体等比缩小到刚好装下。
 *
 * 与外层 ScaleStage 叠加使用：ScaleStage 负责「画布 → 视口」，
 * FitHeight 负责「动态内容 → 固定画布」。两者结合保证任何内容量都不会溢出/滚动，
 * 因而在任意屏幕、任意内容下截屏都是完整的一屏。
 *
 * 注意 transform 不影响布局尺寸，所以 ResizeObserver 不会因缩放本身反复触发。
 */
export function FitHeight({
  children,
  className = '',
  minScale = 0.45,
}: {
  children: ReactNode
  className?: string
  minScale?: number
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const measure = () => {
      const wrap = wrapRef.current
      const inner = innerRef.current
      if (!wrap || !inner) return
      const available = wrap.clientHeight
      const natural = inner.offsetHeight
      if (!available || !natural) return
      const next = natural > available ? Math.max(available / natural, minScale) : 1
      setScale((prev) => (Math.abs(prev - next) > 0.001 ? next : prev))
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (wrapRef.current) ro.observe(wrapRef.current)
    if (innerRef.current) ro.observe(innerRef.current)
    return () => ro.disconnect()
  }, [minScale])

  return (
    <div
      ref={wrapRef}
      className={`flex items-center justify-center min-h-0 ${className}`}
    >
      <div
        ref={innerRef}
        className="w-full"
        style={{ transform: `scale(${scale})`, transformOrigin: 'center center' }}
      >
        {children}
      </div>
    </div>
  )
}
