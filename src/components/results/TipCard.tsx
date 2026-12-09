import { useState } from 'react'
import { TIP_CONFIG } from '@/config/tip'

/** 结果页末尾的自愿赞赏入口：只展示微信收款码，不校验支付、不影响功能。 */
export function TipCard() {
  const [open, setOpen] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  if (!TIP_CONFIG.enabled) return null

  return (
    <div className="rounded-2xl border border-rose-100 bg-white/75 p-3 text-center shadow-sm">
      {dismissed ? (
        <p className="py-2 text-xs text-rose-400">谢谢你的鼓励 ☕</p>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 text-sm font-medium text-rose-500"
          >
            <span aria-hidden="true">☕</span>
            请我喝杯奶茶（自愿赞赏）
            <svg
              className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <p className="text-[11px] text-rose-300">完全自愿，不影响任何功能</p>

          {open && (
            <div className="mt-3">
              <img
                src={TIP_CONFIG.qr}
                alt="微信收款码"
                className="mx-auto block w-40 h-auto rounded-xl bg-white"
              />
              <p className="mt-2 text-[11px] leading-relaxed text-rose-400">
                截图或长按保存 → 微信扫一扫 → 从相册选择
              </p>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                className="mt-2 min-h-[36px] text-xs text-rose-300 underline underline-offset-2"
              >
                已赞赏，收起
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
