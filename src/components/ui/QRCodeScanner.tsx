import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from './Button'

interface QRCodeScannerProps {
  onScan: (result: string) => void
  onClose: () => void
}

export function QRCodeScanner({ onScan, onClose }: QRCodeScannerProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const startScanning = async () => {
    if (!containerRef.current) return

    try {
      setError(null)
      setIsScanning(true)

      scannerRef.current = new Html5Qrcode('qr-reader')

      await scannerRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // 扫描成功
          stopScanning()
          onScan(decodedText)
        },
        () => {
          // 扫描中，忽略错误
        }
      )
    } catch (err) {
      setIsScanning(false)
      if (err instanceof Error) {
        if (err.message.includes('Permission')) {
          setError('请允许访问相机权限')
        } else if (err.message.includes('NotFoundError')) {
          setError('未找到相机设备')
        } else {
          setError('无法启动相机: ' + err.message)
        }
      } else {
        setError('无法启动相机')
      }
    }
  }

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
        scannerRef.current.clear()
      } catch {
        // 忽略停止时的错误
      }
      scannerRef.current = null
    }
    setIsScanning(false)
  }

  useEffect(() => {
    return () => {
      stopScanning()
    }
  }, [])

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center p-4"
      >
        <div className="w-full max-w-sm">
          {/* 标题栏 */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white text-lg font-medium">扫描二维码</h3>
            <button
              onClick={() => {
                stopScanning()
                onClose()
              }}
              className="text-white/70 hover:text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* 扫描区域 */}
          <div
            ref={containerRef}
            className="relative bg-black rounded-xl overflow-hidden aspect-square"
          >
            <div id="qr-reader" className="w-full h-full" />

            {/* 未开始扫描时的提示 */}
            {!isScanning && !error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="text-sm opacity-70">点击下方按钮启动相机</p>
              </div>
            )}

            {/* 扫描框装饰 */}
            {isScanning && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64">
                  {/* 四个角 */}
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-white" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-white" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-white" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-white" />

                  {/* 扫描线动画 */}
                  <motion.div
                    className="absolute left-0 right-0 h-0.5 bg-emerald-400"
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  />
                </div>
              </div>
            )}

            {/* 错误提示 */}
            {error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-black/80 p-4">
                <svg className="w-12 h-12 mb-3 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-sm text-center">{error}</p>
              </div>
            )}
          </div>

          {/* 操作按钮 */}
          <div className="mt-4 space-y-3">
            {!isScanning ? (
              <Button fullWidth onClick={startScanning}>
                启动相机扫描
              </Button>
            ) : (
              <Button fullWidth variant="secondary" onClick={stopScanning}>
                停止扫描
              </Button>
            )}

            <p className="text-center text-white/50 text-xs">
              将二维码对准扫描框内
            </p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
