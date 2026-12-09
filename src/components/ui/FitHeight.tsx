import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/**
 * 高度兜底容器：正常情况下**不缩放**（scale 保持 1，字号原样、内容铺满）。
 * 只有当子内容在极矮屏上确实超过可用高度时，才等比缩小到刚好装下，避免裁切。
 *
 * 设计原则：内容优先拆成多页、每页只放少量内容、字号正常，让绝大多数屏幕 scale=1。
 * 本组件只做最后一道保险，minScale 下限 0.8，绝不把字缩到看不清。
 *
 * 注意 transform 不影响布局尺寸，所以 ResizeObserver 不会因缩放本身反复触发。
 */
export function FitHeight({
  children,
  className = '',
  minScale = 0.8,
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
