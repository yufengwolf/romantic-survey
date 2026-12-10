import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { TIP_CONFIG } from '@/config/tip'

type CopyState = 'idle' | 'busy' | 'copied' | 'failed'

/**
 * 结果页末尾的自愿赞赏入口：只展示微信收款码，不校验支付、不影响功能。
 *
 * 全局不支持纵向滚轮，所以不再做「底部展开收起」——那是靠向下滚动才能看到
 * 的交互。改成点击卡片直接弹出居中的二维码弹窗，一屏内完成；主操作是一键
 * 复制收款码图片，失败时回退为长按保存。
 */
export function TipCard() {
  const [open, setOpen] = useState(false)
  const [copyState, setCopyState] = useState<CopyState>('idle')

  if (!TIP_CONFIG.enabled) return null

  const copyImage = async () => {
    setCopyState('busy')
    let url: string | undefined
    try {
      if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        throw new Error('clipboard image unsupported')
      }
      const resp = await fetch(TIP_CONFIG.qr)
      if (!resp.ok) throw new Error('fetch qr failed')
      const srcBlob = await resp.blob()
      url = URL.createObjectURL(srcBlob)

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image()
        el.onload = () => resolve(el)
        el.onerror = () => reject(new Error('decode qr failed'))
        el.src = url!
      })
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      canvas.getContext('2d')?.drawImage(img, 0, 0)
      const png = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png')
      })
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
      setCopyState('copied')
    } catch {
      // 非安全上下文 / 老浏览器不支持图片剪贴板 → 回退长按保存
      setCopyState('failed')
    } finally {
      if (url) URL.revokeObjectURL(url)
    }
  }

  const close = () => {
    setOpen(false)
    // 下次打开重置状态，不残留上一次的「已复制」
    window.setTimeout(() => setCopyState('idle'), 200)
  }

  const btnText =
    copyState === 'busy'
      ? '复制中…'
      : copyState === 'copied'
        ? '已复制，去微信粘贴 ✓'
        : copyState === 'failed'
          ? '请长按上方图片保存'
          : '一键复制收款码图片'

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-2xl border border-rose-100 bg-white/75 px-4 py-3 flex items-center justify-center gap-2 text-sm font-medium text-rose-500 shadow-sm min-h-[48px]"
      >
        <span aria-hidden="true">☕</span>
        请我喝杯奶茶（自愿赞赏）
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-6"
            onClick={close}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: 'spring', damping: 24, stiffness: 300 }}
              className="relative w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={close}
                className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 text-lg leading-none"
                aria-label="关闭"
              >
                ×
              </button>
              <div className="text-base font-semibold text-rose-950">请我喝杯奶茶 ☕</div>
              <p className="mt-1 text-xs text-rose-400">完全自愿，不影响任何功能</p>
              <img
                src={TIP_CONFIG.qr}
                alt="微信收款码"
                className="mx-auto mt-4 block w-48 h-auto rounded-xl bg-white"
              />
              <p className="mt-3 text-xs leading-relaxed text-rose-400">
                复制图片后打开微信扫一扫 → 从相册选择
              </p>
              <button
                type="button"
                onClick={copyImage}
                disabled={copyState === 'busy'}
                className="mt-5 w-full h-11 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-400 text-white font-semibold disabled:opacity-60"
              >
                {btnText}
              </button>
              {copyState === 'copied' && (
                <p className="mt-2 text-[11px] text-emerald-600">收款码已存入剪贴板</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
