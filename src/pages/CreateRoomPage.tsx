import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui'
import { useSurveyStore, useConnectionStore, useResultsStore } from '@/store'

export default function CreateRoomPage() {
  const navigate = useNavigate()
  const [isCreating, setIsCreating] = useState(false)
  const [roomCode, setRoomCode] = useState<string | null>(null)

  const { setRole, setRoomCode: storeSetRoomCode, setStatus } = useConnectionStore()
  const { setParticipant, fullReset } = useSurveyStore()
  const resetResults = useResultsStore((s) => s.reset)

  const handleCreateRoom = async () => {
    setIsCreating(true)

    // 模拟创建房间（实际需要对接云服务）
    // TODO: 替换为实际的云服务调用
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // 生成6位随机房间码
    const code = Math.random().toString(36).substring(2, 8).toUpperCase()
    setRoomCode(code)
    storeSetRoomCode(code)
    setRole('initiator')
    setStatus('waiting')
    setIsCreating(false)
  }

  const handleStartSurvey = () => {
    fullReset()
    resetResults()
    setParticipant('A')
    navigate('/survey')
  }

  const handleCopyCode = () => {
    if (roomCode) {
      navigator.clipboard.writeText(roomCode)
    }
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
            创建房间
          </h1>
          <p className="text-slate-600">
            创建房间后，将房间码分享给对方
          </p>
        </motion.div>

        {!roomCode ? (
          // 创建房间按钮
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-slate-100 rounded-full flex items-center justify-center text-4xl">
                🏠
              </div>
              <h2 className="text-lg font-semibold text-slate-800 mb-2">
                你是发起者
              </h2>
              <p className="text-slate-600 mb-6">
                点击下方按钮创建一个新房间，然后将房间码分享给你的伴侣
              </p>
              <Button
                size="lg"
                fullWidth
                onClick={handleCreateRoom}
                disabled={isCreating}
              >
                {isCreating ? '创建中...' : '创建房间'}
              </Button>
            </div>

            <div className="text-center">
              <button
                onClick={() => navigate('/join')}
                className="text-slate-500 hover:text-slate-700 text-sm"
              >
                我有房间码，去加入房间 →
              </button>
            </div>
          </motion.div>
        ) : (
          // 显示房间码
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
              <div className="text-sm text-slate-500 mb-2">房间码</div>
              <div className="text-4xl font-mono font-bold text-slate-900 tracking-widest mb-4">
                {roomCode}
              </div>
              <Button variant="outline" onClick={handleCopyCode}>
                复制房间码
              </Button>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-amber-500 text-xl">⏳</span>
                <div>
                  <div className="font-medium text-amber-800">等待对方加入</div>
                  <p className="text-sm text-amber-700 mt-1">
                    请将上方房间码发送给你的伴侣，让 TA 在"加入房间"页面输入
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center text-sm text-slate-500">
              <p>对方加入后，你们可以各自开始答题</p>
              <p className="mt-1">目前为演示模式，你可以直接开始答题</p>
            </div>

            <Button size="lg" fullWidth onClick={handleStartSurvey}>
              开始答题（演示）
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  )
}
