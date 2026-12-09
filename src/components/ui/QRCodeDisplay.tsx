import React, { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { motion } from 'framer-motion'

interface QRCodeDisplayProps {
  value: string
  size?: number
  title?: string
  /** 失败时的降级：true 返回 null，false/undefined 渲染 textarea fallback */
  silent?: boolean
}

/**
 * 二维码展示
 * ────────────
 * WebRTC SDP + ICE 候选编出来的 base64url 可能超长（>1.4KB），
 * 超过 QRCode v40 M 级容量会抛 RangeError: Data too long。
 * 这里包一层错误边界，超长时降级为可复制文本框，让用户手动输入。
 */
export function QRCodeDisplay({ value, size = 180, title, silent }: QRCodeDisplayProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    if (silent) return null
    return (
      <div className="w-full">
        {title && (
          <p className="text-sm text-slate-600 mb-2 text-center">{title}</p>
        )}
        <div className="bg-white/80 rounded-xl p-3 border border-slate-200">
          <p className="text-[11px] text-amber-600 mb-2">
            连接码较长，二维码装不下了，粘贴到对方的输入框吧
          </p>
          <textarea
            readOnly
            value={value}
            className="w-full h-28 bg-slate-50 rounded-lg p-2 text-[11px] font-mono text-slate-600 resize-none focus:outline-none"
          />
          <button
            onClick={async () => {
              try { await navigator.clipboard.writeText(value) } catch { /* ignore */ }
            }}
            className="mt-2 w-full h-8 rounded-lg bg-slate-900 text-white text-xs font-medium"
          >
            一键复制
          </button>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center"
    >
      {title && (
        <p className="text-sm text-slate-600 mb-3">{title}</p>
      )}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <ErrorBoundary onError={() => setFailed(true)}>
          <QRCodeSVG
            value={value}
            size={size}
            level="M"
            includeMargin={false}
            bgColor="#ffffff"
            fgColor="#1e293b"
          />
        </ErrorBoundary>
      </div>
      <p className="text-xs text-slate-400 mt-2">
        扫描二维码获取连接码
      </p>
    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────────────
// 最小 ErrorBoundary：捕获 QRCodeSVG 可能抛的 RangeError
// ─────────────────────────────────────────────────────────────────────

interface EBProps { children: React.ReactNode; onError: () => void }
interface EBState { hasError: boolean }

class ErrorBoundary extends React.Component<EBProps, EBState> {
  state: EBState = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    if (this.props.onError) this.props.onError()
    this.setState({ hasError: true })
  }

  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}
