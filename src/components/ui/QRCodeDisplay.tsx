import { QRCodeSVG } from 'qrcode.react'
import { motion } from 'framer-motion'

interface QRCodeDisplayProps {
  value: string
  size?: number
  title?: string
}

export function QRCodeDisplay({ value, size = 200, title }: QRCodeDisplayProps) {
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
        <QRCodeSVG
          value={value}
          size={size}
          level="M"
          includeMargin={false}
          bgColor="#ffffff"
          fgColor="#1e293b"
        />
      </div>
      <p className="text-xs text-slate-400 mt-2">
        扫描二维码获取连接码
      </p>
    </motion.div>
  )
}
