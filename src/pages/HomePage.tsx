import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { sections } from '@/data/questions'
import { useHistoryStore } from '@/store'
import { buildRetestHint } from '@/services/history'

// 飘浮爱心装饰
function FloatingHearts() {
  const hearts = [
    { left: '8%', top: '12%', size: 18, delay: 0, dur: 7 },
    { left: '85%', top: '18%', size: 14, delay: 1.2, dur: 8 },
    { left: '15%', top: '72%', size: 12, delay: 2, dur: 6 },
    { left: '78%', top: '65%', size: 20, delay: 0.6, dur: 9 },
    { left: '50%', top: '8%', size: 10, delay: 1.8, dur: 7.5 },
  ]
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {hearts.map((h, i) => (
        <motion.svg
          key={i}
          className="absolute text-rose-300/50"
          style={{ left: h.left, top: h.top, width: h.size, height: h.size }}
          viewBox="0 0 24 24"
          animate={{ y: [0, -18, 0], opacity: [0.35, 0.7, 0.35] }}
          transition={{ duration: h.dur, delay: h.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            fill="currentColor"
            d="M12 21s-7.5-4.9-10-9.3C.4 8.9 2 5 5.7 5c2 0 3.4 1.1 4.3 2.6C10.9 6.1 12.3 5 14.3 5 18 5 19.6 8.9 22 11.7 19.5 16.1 12 21 12 21z"
          />
        </motion.svg>
      ))}
    </div>
  )
}

// 价值主张
const valueProps = [
  { icon: '🪞', title: '先看见自己', desc: '答完立刻拿到你的关系名片' },
  { icon: '🫶', title: '再看见我们', desc: '双人合盘，找出优势与认知差异' },
  { icon: '🛠️', title: '带走一课', desc: '一个可执行的相处小任务，而不只是分数' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const [shareTip, setShareTip] = useState<string | null>(null)
  const snapshots = useHistoryStore((s) => s.snapshots)
  const retest = buildRetestHint(snapshots)

  const handleShare = async () => {
    const url = window.location.href
    const text = '来测测你们的默契度：25 道题，看看你们有多懂彼此'
    try {
      if (navigator.share) {
        await navigator.share({ title: '情侣关系健康度测评', text, url })
        return
      }
      await navigator.clipboard.writeText(`${text} ${url}`)
      setShareTip('链接已复制，发给 TA 吧')
    } catch {
      setShareTip('长按复制浏览器链接发给 TA')
    }
    setTimeout(() => setShareTip(null), 2500)
  }

  return (
    <div className="relative h-full overflow-hidden bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100 flex flex-col">
      <FloatingHearts />

      <div className="relative z-10 flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm md:max-w-4xl md:grid md:grid-cols-2 md:gap-16 md:items-center">
          {/* 左：标题与入口 */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center md:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/70 border border-rose-100 text-xs text-rose-500 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
              情侣关系健康度测评
            </div>

            <h1 className="text-[34px] leading-[1.2] md:text-5xl md:leading-[1.15] font-bold text-rose-950 tracking-tight">
              你们，到底有多懂
              <br className="hidden md:block" />
              <span className="text-rose-500">彼此？</span>
            </h1>
            <p className="mt-4 text-sm md:text-base text-rose-400 leading-relaxed">
              25 道题 · 5 个维度 · 各自作答后自动对比
              <br className="hidden md:block" />
              找出你们感受不一样的地方
            </p>

            {/* 维度芯片 */}
            <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-6">
              {sections.map((s, i) => (
                <motion.span
                  key={s.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="px-3 py-1.5 rounded-full bg-white/70 border border-rose-100 text-xs text-rose-600"
                >
                  {s.name}
                </motion.span>
              ))}
            </div>

            {/* CTA 区 */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="mt-8"
            >
              {retest && (
                <div className="mb-3 rounded-2xl border border-rose-100 bg-white/80 px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-rose-700">
                        {retest.needsRetest
                          ? `距上次测评已 ${retest.daysSince} 天`
                          : `上次测评 · ${retest.daysSince} 天前`}
                      </div>
                      <div className="mt-0.5 text-[11px] text-rose-400 truncate">
                        {retest.snapshot.names.a} ♥ {retest.snapshot.names.b} · 默契 {retest.snapshot.telepathyPercent}%
                        {retest.needsRetest && ' · 关系会变，值得再看一次'}
                      </div>
                    </div>
                    <span className="shrink-0 text-lg">📈</span>
                  </div>
                </div>
              )}

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/mode')}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-lg font-semibold shadow-lg shadow-rose-200/80"
              >
                {retest ? '再测一次，看看变化' : '开始测评'}
              </motion.button>

              <div className="mt-3">
                <button
                  onClick={handleShare}
                  className="w-full h-12 rounded-2xl bg-white/85 border border-rose-100 text-rose-600 text-sm font-medium shadow-sm"
                >
                  分享给 TA，一起测
                </button>
              </div>

              <div className="h-6 mt-2 text-center md:text-left">
                {shareTip && (
                  <motion.span
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-emerald-600"
                  >
                    {shareTip}
                  </motion.span>
                )}
              </div>
              <p className="text-xs text-rose-300 md:mt-1">
                预计 5-10 分钟 · 数据只留在你们自己的设备里
              </p>
            </motion.div>
          </motion.div>

          {/* 右：价值点预览卡（桌面端展示，移动端在下方） */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-10 md:mt-0 space-y-3"
          >
            {valueProps.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="bg-white/80 backdrop-blur-sm border border-rose-100 rounded-2xl p-4 flex items-start gap-3 shadow-[0_14px_32px_-20px_rgba(190,24,93,0.4)]"
              >
                <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-lg shrink-0">
                  {v.icon}
                </div>
                <div>
                  <div className="font-semibold text-rose-950 text-sm">{v.title}</div>
                  <div className="text-xs text-rose-400 mt-0.5">{v.desc}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
