import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button, QRCodeDisplay, QRCodeScanner } from '@/components/ui'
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
  const [showScanner, setShowScanner] = useState(false)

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
      // 判断是 A 还是 B 的结果
      if (resultsA) {
        setResultsB(results)
      } else {
        setResultsA(results)
      }
      // 如果双方都完成，跳转到结果页
      if (resultsA || results) {
        navigate('/results')
      }
    }
  }

  // 初始化 PeerConnection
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

  // 创建 Offer（主机方）
  const handleCreateOffer = async () => {
    setIsProcessing(true)
    setError(null)
    try {
      initPeer()
      const code = await peerRef.current!.createOffer()
      setOfferCode(code)
      setStep('wait-answer')
      setRole('initiator')
    } catch (err) {
      setError('创建连接失败')
    } finally {
      setIsProcessing(false)
    }
  }

  // 处理 Answer（主机方）
  const handleReceiveAnswer = async () => {
    if (!inputCode.trim()) {
      setError('请输入对方的应答码')
      return
    }
    setIsProcessing(true)
    setError(null)
    try {
      await peerRef.current!.handleAnswer(inputCode.trim())
      // 连接成功后会通过 onStateChange 回调处理
    } catch (err) {
      setError('应答码无效，请检查后重试')
    } finally {
      setIsProcessing(false)
    }
  }

  // 处理 Offer 并创建 Answer（加入方）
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
    } catch (err) {
      setError('连接码无效，请检查后重试')
    } finally {
      setIsProcessing(false)
    }
  }

  // 开始答题
  const handleStartSurvey = (participant: 'A' | 'B') => {
    fullReset()
    resetResults()
    setParticipant(participant)
    navigate('/survey')
  }

  // 复制到剪贴板
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* 返回按钮 */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => navigate('/mode')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-8"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回选择
        </motion.button>

        {/* 标题 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
            局域网直连模式
          </h1>
          <p className="text-slate-600">
            两台设备通过局域网直接连接，无需服务器
          </p>
          <div className="mt-2 text-sm text-slate-500">
            连接状态: <span className="font-medium">{connectionStatus}</span>
          </div>
        </motion.div>

        {/* 错误提示 */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* 步骤内容 */}
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* 选择角色 */}
          {step === 'select-role' && (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-semibold text-slate-800 mb-4">选择你的角色</h2>
                <div className="space-y-4">
                  <button
                    onClick={handleCreateOffer}
                    disabled={isProcessing}
                    className="w-full text-left p-4 rounded-xl border-2 border-slate-200 hover:border-slate-400 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">
                        📡
                      </div>
                      <div>
                        <div className="font-medium text-slate-800">我是主机（发起连接）</div>
                        <div className="text-sm text-slate-500">创建连接码，等待对方加入</div>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setStep('join-input')}
                    className="w-full text-left p-4 rounded-xl border-2 border-slate-200 hover:border-slate-400 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">
                        🔗
                      </div>
                      <div>
                        <div className="font-medium text-slate-800">我要加入（连接到主机）</div>
                        <div className="text-sm text-slate-500">输入主机的连接码加入</div>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="bg-slate-100 rounded-xl p-4 text-sm text-slate-600">
                <strong>使用说明：</strong>
                <ol className="list-decimal list-inside mt-2 space-y-1">
                  <li>确保两台设备在同一局域网内（如同一 WiFi）</li>
                  <li>一方选择"主机"，另一方选择"加入"</li>
                  <li>通过复制粘贴交换连接码</li>
                  <li>连接成功后各自开始答题</li>
                </ol>
              </div>
            </>
          )}

          {/* 主机等待：显示 Offer 码 */}
          {step === 'wait-answer' && (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-semibold text-slate-800 mb-4">步骤 1：发送连接码给对方</h2>

                {/* 二维码显示 */}
                <div className="flex justify-center mb-6">
                  <QRCodeDisplay value={offerCode} size={180} title="让对方扫描此二维码" />
                </div>

                {/* 分隔线 */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1 h-px bg-slate-200" />
                  <span className="text-xs text-slate-400">或复制文本</span>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>

                <div className="bg-slate-50 rounded-xl p-4 mb-4">
                  <textarea
                    readOnly
                    value={offerCode}
                    className="w-full h-20 bg-transparent text-xs font-mono text-slate-600 resize-none focus:outline-none"
                  />
                </div>
                <Button
                  fullWidth
                  variant="secondary"
                  onClick={() => copyToClipboard(offerCode)}
                >
                  复制连接码
                </Button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-semibold text-slate-800 mb-4">步骤 2：获取对方的应答码</h2>

                {/* 扫描按钮 */}
                <Button
                  fullWidth
                  variant="secondary"
                  onClick={() => setShowScanner(true)}
                  className="mb-4"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                  </svg>
                  扫描应答码二维码
                </Button>

                {/* 分隔线 */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1 h-px bg-slate-200" />
                  <span className="text-xs text-slate-400">或手动输入</span>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>

                <textarea
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="粘贴对方发来的应答码..."
                  className="w-full h-24 bg-slate-50 rounded-xl p-4 text-xs font-mono text-slate-600 resize-none focus:outline-none focus:ring-2 focus:ring-slate-400 mb-4"
                />
                <Button
                  fullWidth
                  onClick={handleReceiveAnswer}
                  disabled={isProcessing || !inputCode.trim()}
                >
                  {isProcessing ? '连接中...' : '确认连接'}
                </Button>
              </div>
            </>
          )}

          {/* 加入方：输入 Offer 码 */}
          {step === 'join-input' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-semibold text-slate-800 mb-4">获取主机的连接码</h2>

              {/* 扫描按钮 */}
              <Button
                fullWidth
                onClick={() => setShowScanner(true)}
                className="mb-4"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
                扫描二维码
              </Button>

              {/* 分隔线 */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-xs text-slate-400">或手动输入</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <textarea
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="粘贴主机发来的连接码..."
                className="w-full h-24 bg-slate-50 rounded-xl p-4 text-xs font-mono text-slate-600 resize-none focus:outline-none focus:ring-2 focus:ring-slate-400 mb-4"
              />
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setStep('select-role')
                    setInputCode('')
                  }}
                >
                  返回
                </Button>
                <Button
                  fullWidth
                  onClick={handleJoinWithOffer}
                  disabled={isProcessing || !inputCode.trim()}
                >
                  {isProcessing ? '处理中...' : '生成应答码'}
                </Button>
              </div>
            </div>
          )}

          {/* 加入方：显示 Answer 码 */}
          {step === 'send-answer' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-semibold text-slate-800 mb-4">将应答码发送给主机</h2>

              {/* 二维码显示 */}
              <div className="flex justify-center mb-6">
                <QRCodeDisplay value={answerCode} size={180} title="让主机扫描此二维码" />
              </div>

              {/* 分隔线 */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-xs text-slate-400">或复制文本</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <div className="bg-slate-50 rounded-xl p-4 mb-4">
                <textarea
                  readOnly
                  value={answerCode}
                  className="w-full h-20 bg-transparent text-xs font-mono text-slate-600 resize-none focus:outline-none"
                />
              </div>
              <Button
                fullWidth
                variant="secondary"
                onClick={() => copyToClipboard(answerCode)}
              >
                复制应答码
              </Button>
              <p className="text-sm text-slate-500 mt-4 text-center">
                等待主机扫描二维码或粘贴应答码确认连接...
              </p>
            </div>
          )}

          {/* 已连接 */}
          {step === 'connected' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-slate-800 mb-2">连接成功！</h2>
                <p className="text-slate-600">现在可以各自开始答题了</p>
              </div>

              <div className="space-y-3">
                <Button
                  fullWidth
                  size="lg"
                  onClick={() => handleStartSurvey('A')}
                >
                  我是 A，开始答题
                </Button>
                <Button
                  fullWidth
                  size="lg"
                  variant="outline"
                  onClick={() => handleStartSurvey('B')}
                >
                  我是 B，开始答题
                </Button>
              </div>

              <p className="text-xs text-slate-500 mt-4 text-center">
                答题完成后，数据会自动同步给对方
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* 二维码扫描器 */}
      {showScanner && (
        <QRCodeScanner
          onScan={(result) => {
            setInputCode(result)
            setShowScanner(false)
          }}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  )
}
