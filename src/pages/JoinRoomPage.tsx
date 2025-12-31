import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui'
import { useSurveyStore, useConnectionStore, useResultsStore } from '@/store'

export default function JoinRoomPage() {
  const navigate = useNavigate()
  const [roomCode, setRoomCode] = useState('')
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { setRole, setRoomCode: storeSetRoomCode, setStatus } = useConnectionStore()
  const { setParticipant, fullReset } = useSurveyStore()
  const resetResults = useResultsStore((s) => s.reset)

  const handleJoinRoom = async () => {
    if (roomCode.length !== 6) {
      setError('请输入6位房间码')
      return
    }

    setIsJoining(true)
    setError(null)

    // 模拟加入房间（实际需要对接云服务）
    // TODO: 替换为实际的云服务调用
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // 演示模式：直接成功
    storeSetRoomCode(roomCode.toUpperCase())
    setRole('joiner')
    setStatus('connected')

    // 开始答题
    fullReset()
    resetResults()
    setParticipant('B')
    navigate('/survey')
  }

  const handleInputChange = (value: string) => {
    // 只允许字母和数字，最多6位
    const cleaned = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6)
    setRoomCode(cleaned)
    setError(null)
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
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
            加入房间
          </h1>
          <p className="text-slate-600">
            输入对方分享的房间码
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-6"
        >
          <div className="bg-white rounded-2xl border border-slate-200 p-8">
            <div className="w-20 h-20 mx-auto mb-6 bg-slate-100 rounded-full flex items-center justify-center text-4xl">
              🔗
            </div>

            {/* 房间码输入 */}
            <div className="mb-6">
              <label className="block text-sm text-slate-600 mb-2 text-center">
                请输入6位房间码
              </label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="XXXXXX"
                className="w-full text-center text-3xl font-mono font-bold tracking-widest py-4 border-2 border-slate-200 rounded-xl focus:border-slate-400 focus:outline-none transition-colors"
                maxLength={6}
              />
              {error && (
                <p className="text-red-500 text-sm text-center mt-2">{error}</p>
              )}
            </div>

            <Button
              size="lg"
              fullWidth
              onClick={handleJoinRoom}
              disabled={roomCode.length !== 6 || isJoining}
            >
              {isJoining ? '加入中...' : '加入房间'}
            </Button>
          </div>

          <div className="text-center">
            <button
              onClick={() => navigate('/create')}
              className="text-slate-500 hover:text-slate-700 text-sm"
            >
              我是发起者，去创建房间 →
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
