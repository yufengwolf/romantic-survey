import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui'
import { sections } from '@/data/questions'

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* 标题区域 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            情侣关系健康度测评
          </h1>
          <p className="text-slate-600 text-lg">
            25道题目 · 5个维度 · 全面了解你们的关系状态
          </p>
        </motion.div>

        {/* 评测说明卡片 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-2xl border border-slate-200 p-6 mb-8"
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            关于这个测评
          </h2>
          <p className="text-slate-600 leading-relaxed mb-4">
            这是一个基于心理学研究设计的关系健康度评估工具。通过5个核心维度、25道精选题目，帮助你们更好地了解彼此的感受和需求。
          </p>
          <p className="text-slate-600 leading-relaxed">
            两人分别独立作答后，系统会自动对比分析，找出认知差异较大的地方，作为你们沟通讨论的起点。
          </p>
        </motion.div>

        {/* 五个维度 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-10"
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            评测维度
          </h2>
          <div className="grid gap-3">
            {sections.map((section, index) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
                className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-semibold">
                  {index + 1}
                </div>
                <div>
                  <div className="font-medium text-slate-800">
                    {section.name}
                  </div>
                  <div className="text-sm text-slate-500">
                    {section.description}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 评分标准 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-slate-800 text-white rounded-2xl p-6 mb-8"
        >
          <h2 className="text-lg font-semibold mb-4">评分标准</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center font-medium">
                4
              </span>
              <span>非常符合 / 总是如此</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center font-medium">
                3
              </span>
              <span>比较符合 / 经常如此</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center font-medium">
                2
              </span>
              <span>一般 / 有时如此</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center font-medium">
                1
              </span>
              <span>很少 / 几乎从不</span>
            </div>
          </div>
        </motion.div>

        {/* 开始按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Button
            size="lg"
            fullWidth
            onClick={() => navigate('/mode')}
            className="py-4"
          >
            开始测评
          </Button>
          <p className="text-center text-sm text-slate-500 mt-4">
            预计用时 5-10 分钟
          </p>
        </motion.div>
      </div>
    </div>
  )
}
