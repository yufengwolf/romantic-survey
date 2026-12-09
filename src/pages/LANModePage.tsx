import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { QRCodeDisplay } from '@/components/ui'
import { useSurveyStore, useResultsStore, useConnectionStore } from '@/store'
import {
  PeerConnectionService,
  type P2PMessage,
} from '@/services/webrtc/PeerConnection'
import type { SurveyResults } from '@/types'

type Step = 'select-role' | 'create-offer' | 'wait-answer' | 'join-input' | 'send-answer' | 'connected'

export default function LANModePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('select-role')
  const [offerCode, setOfferCode] = useState('')
  const [answerCode, setAnswerCode] = useState('')
  const [inputCode, setInputCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<string>('未连接')

  const peerRef = useRef<PeerConnectionService | null>(null)

  const { setParticipant, fullReset } = useSurveyStore()
  const { setResultsA, setResultsB, resultsA } = useResultsStore()
  const { setRole, setStatus } = useConnectionStore()
  const resetResults = useResultsStore((s) => s.reset)

  // 清理连接
  useEffect(() => {
    return () => {
      peerRef.current?.close()
    }
  }, [])

  // 处理收到的消息
  const handleMessage = (data: unknown) => {
    const msg = data as P2PMessage
    if (msg.type === 'SURVEY_COMPLETE') {
      const results = msg.payload as SurveyResults
      if (resultsA) {
        setResultsB(results)
      } else {
        setResultsA(results)
      }
      if (resultsA || results) {
        navigate('/results')
      }
    }
  }

  const initPeer = () => {
    peerRef.current = new PeerConnectionService({
      onStateChange: (state) => {
        switch (state) {
          case 'connecting':
            setConnectionStatus('连接中...')
            break
          case 'connected':
            setConnectionStatus('已连接')
            setStep('connected')
            setStatus('connected')
            break
          case 'disconnected':
            setConnectionStatus('已断开')
            break
          case 'failed':
            setConnectionStatus('连接失败')
            setError('连接失败，请重试')
            break
        }
      },
      onMessage: handleMessage,
      onError: (err) => {
        setError(err.message)
      },
    })
  }

  const handleCreateOffer = async () => {
    setIsProcessing(true)
    setError(null)
    try {
      initPeer()
      const code = await peerRef.current!.createOffer()
      setOfferCode(code)
      setStep('wait-answer')
      setRole('initiator')
    } catch {
      setError('创建连接失败')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReceiveAnswer = async () => {
    if (!inputCode.trim()) {
      setError('请输入对方的应答码')
      return
    }
    setIsProcessing(true)
    setError(null)
    try {
      await peerRef.current!.handleAnswer(inputCode.trim())
    } catch {
      setError('应答码无效，请检查后重试')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleJoinWithOffer = async () => {
    if (!inputCode.trim()) {
      setError('请输入主机的连接码')
      return
    }
    setIsProcessing(true)
    setError(null)
    try {
      initPeer()
      const answer = await peerRef.current!.handleOfferAndCreateAnswer(inputCode.trim())
      setAnswerCode(answer)
      setStep('send-answer')
      setRole('joiner')
    } catch {
      setError('连接码无效，请检查后重试')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleStartSurvey = (participant: 'A' | 'B') => {
    fullReset()
    resetResults()
    setParticipant(participant)
    navigate('/survey')
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch { /* ignore */ }
  }

  return (
    <div className="h-[100dvh] overflow-hidden bg-gradient-to-b from-rose-50 via-orange-50 to-rose-100 flex flex-col">
      <div className="w-full max-w-md mx-auto px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col flex-1 min-h-0">
        {/* 返回 */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => navigate('/mode')}
          className="flex items-center gap-1 text-sm text-rose-400 mb-6 min-h-[44px]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          换个方式
        </motion.button>

        {/* 标题 */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h1 className="text-2xl font-bold text-rose-950 mb-1">局域网直连</h1>
          <p className="text-sm text-rose-400">两台手机同一 WiFi，直接交换连接码</p>
          <div className="mt-1 text-xs text-rose-300">
            连接状态: <span className="font-medium">{connectionStatus}</span>
          </div>
        </motion.div>

        {/* 错误提示 */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs text-center">
            {error}
          </div>
        )}

        {/* 步骤内容 */}
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex-1 min-h-0 overflow-y-auto space-y-4"
        >
          {/* 选择角色 */}
          {step === 'select-role' && (
            <>
              <div className="bg-white/90 backdrop-blur-sm border border-rose-100 rounded-2xl p-4">
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <button
                    onClick={handleCreateOffer}
                    disabled={isProcessing}
                    className="p-3 rounded-xl bg-gradient-to-br from-rose-100 to-pink-100 border border-rose-200 hover:border-rose-400"
                  >
                    <div className="text-2xl mb-1">📡</div>
                    <div className="text-xs font-medium text-rose-950">我先答</div>
                    <div className="text-[10px] text-rose-400 mt-0.5">发起连接</div>
                  </button>
                  <button
                    onClick={() => setStep('join-input')}
                    className="p-3 rounded-xl bg-gradient-to-br from-sky-100 to-indigo-100 border border-sky-200 hover:border-sky-400"
                  >
                    <div className="text-2xl mb-1">🔗</div>
                    <div className="text-xs font-medium text-sky-950">TA 先答</div>
                    <div className="text-[10px] text-sky-400 mt-0.5">我加入</div>
                  </button>
                </div>
                <p className="text-[11px] text-rose-400 text-center">
                  同一个 WiFi 下两台设备；双方各复制粘贴一段连接码即可
                </p>
              </div>
            </>
          )}

          {/* 主机：展示 Offer 码 + 粘贴 Answer 码 */}
          {step === 'wait-answer' && (
            <>
              <div className="bg-white/90 backdrop-blur-sm border border-rose-100 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-6 h-6 rounded-full bg-rose-400 text-white text-xs flex items-center justify-center">1</span>
                  <span className="text-xs font-medium text-rose-950">把下方这段连接码发给 TA</span>
                </div>
                <div className="flex justify-center mb-3">
                  <QRCodeDisplay value={offerCode} size={160} title="" silent />
                </div>
                <div className="bg-rose-50 rounded-xl p-3 mb-3">
                  <textarea
                    readOnly
                    value={offerCode}
                    className="w-full h-16 bg-transparent text-[10px] font-mono text-rose-700 resize-none focus:outline-none select-all"
                  />
                </div>
                <button
                  onClick={() => copyToClipboard(offerCode)}
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-rose-400 to-pink-400 text-white text-sm font-medium"
                >
                  复制连接码发给 TA
                </button>
              </div>

              <div className="bg-white/90 backdrop-blur-sm border border-rose-100 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-6 h-6 rounded-full bg-sky-400 text-white text-xs flex items-center justify-center">2</span>
                  <span className="text-xs font-medium text-rose-950">收到 TA 的应答码，粘进去</span>
                </div>
                <textarea
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="粘贴 TA 发来的应答码..."
                  className="w-full h-20 bg-rose-50 rounded-xl p-3 text-[10px] font-mono text-rose-700 resize-none focus:outline-none focus:ring-2 focus:ring-rose-300 mb-3"
                />
                <button
                  onClick={handleReceiveAnswer}
                  disabled={isProcessing || !inputCode.trim()}
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-400 text-white text-sm font-medium disabled:opacity-50"
                >
                  {isProcessing ? '连接中...' : '确认连接'}
                </button>
              </div>
            </>
          )}

          {/* 加入方：粘贴 Offer 码 + 生成 Answer 码 */}
          {step === 'join-input' && (
            <div className="bg-white/90 backdrop-blur-sm border border-rose-100 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full bg-sky-400 text-white text-xs flex items-center justify-center">1</span>
                <span className="text-xs font-medium text-sky-950">把主机发来的连接码粘进去</span>
              </div>
              <textarea
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="粘贴主机发来的连接码..."
                className="w-full h-24 bg-sky-50 rounded-xl p-3 text-[10px] font-mono text-sky-700 resize-none focus:outline-none focus:ring-2 focus:ring-sky-300 mb-3"
              />
              <button
                onClick={handleJoinWithOffer}
                disabled={isProcessing || !inputCode.trim()}
                className="w-full h-10 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-400 text-white text-sm font-medium disabled:opacity-50 mb-2"
              >
                {isProcessing ? '生成中...' : '生成我的应答码'}
              </button>
              <button
                onClick={() => { setStep('select-role'); setInputCode('') }}
                className="w-full text-xs text-rose-400 min-h-[32px]"
              >
                ← 返回选角色
              </button>
            </div>
          )}

          {/* 加入方：展示 Answer 码等主机粘贴 */}
          {step === 'send-answer' && (
            <div className="bg-white/90 backdrop-blur-sm border border-rose-100 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full bg-sky-400 text-white text-xs flex items-center justify-center">2</span>
                <span className="text-xs font-medium text-sky-950">把这段应答码粘回主机那边</span>
              </div>
              <div className="flex justify-center mb-3">
                <QRCodeDisplay value={answerCode} size={160} title="" silent />
              </div>
              <div className="bg-sky-50 rounded-xl p-3 mb-3">
                <textarea
                  readOnly
                  value={answerCode}
                  className="w-full h-16 bg-transparent text-[10px] font-mono text-sky-700 resize-none focus:outline-none select-all"
                />
              </div>
              <button
                onClick={() => copyToClipboard(answerCode)}
                className="w-full h-10 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-400 text-white text-sm font-medium"
              >
                复制应答码
              </button>
            </div>
          )}

          {/* 已连接 */}
          {step === 'connected' && (
            <div className="bg-white/90 backdrop-blur-sm border border-rose-100 rounded-2xl p-5 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-full flex items-center justify-center text-white text-2xl">
                ✓
              </div>
              <h2 className="text-lg font-semibold text-rose-950 mb-1">连接成功</h2>
              <p className="text-xs text-rose-400 mb-5">数据通道已建立，答题结果会自动同步</p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleStartSurvey('A')}
                  className="h-12 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-400 text-white text-sm font-semibold shadow-sm"
                >
                  我是 A，开始答题
                </button>
                <button
                  onClick={() => handleStartSurvey('B')}
                  className="h-12 rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-400 text-white text-sm font-semibold shadow-sm"
                >
                  我是 B，开始答题
                </button>
              </div>

              <p className="text-[11px] text-rose-300 mt-4">
                答完一题数据会自动发给对方，无需手动同步
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
