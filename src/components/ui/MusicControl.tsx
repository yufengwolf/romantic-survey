import { useRef, useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx } from 'clsx'

// 获取基础路径（用于 GitHub Pages 部署）
const BASE_PATH = import.meta.env.BASE_URL || '/'
const MUSIC_SRC = `${BASE_PATH}background-music.mp3`

export function MusicControl() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  // 尝试自动播放
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !isLoaded || hasInteracted) return

    // 尝试直接自动播放
    audio.volume = 0.3
    audio.play()
      .then(() => {
        setIsPlaying(true)
        setHasInteracted(true)
      })
      .catch(() => {
        // 浏览器阻止自动播放，监听用户首次交互
        console.log('自动播放被阻止，等待用户交互')
      })
  }, [isLoaded, hasInteracted])

  // 监听用户首次交互，自动播放音乐
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !isLoaded || hasInteracted) return

    const handleFirstInteraction = () => {
      audio.volume = 0.3
      audio.play()
        .then(() => {
          setIsPlaying(true)
          setHasInteracted(true)
        })
        .catch((err) => {
          console.error('播放失败:', err)
        })

      // 移除监听器
      document.removeEventListener('click', handleFirstInteraction)
      document.removeEventListener('touchstart', handleFirstInteraction)
      document.removeEventListener('keydown', handleFirstInteraction)
    }

    document.addEventListener('click', handleFirstInteraction)
    document.addEventListener('touchstart', handleFirstInteraction)
    document.addEventListener('keydown', handleFirstInteraction)

    return () => {
      document.removeEventListener('click', handleFirstInteraction)
      document.removeEventListener('touchstart', handleFirstInteraction)
      document.removeEventListener('keydown', handleFirstInteraction)
    }
  }, [isLoaded, hasInteracted])

  const handleToggle = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return

    setHasInteracted(true)

    if (isPlaying) {
      audio.pause()
    } else {
      audio.volume = 0.3
      audio.play().catch((err) => {
        console.error('播放失败:', err)
      })
    }
  }, [isPlaying])

  return (
    <>
      {/* 隐藏的音频元素 */}
      <audio
        ref={audioRef}
        src={MUSIC_SRC}
        loop
        preload="auto"
        onLoadedData={() => setIsLoaded(true)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* 控制按钮 - 右上角 */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.3 }}
        onClick={handleToggle}
        className={clsx(
          'fixed top-4 right-4 z-50',
          'w-10 h-10 rounded-full',
          'flex items-center justify-center',
          'shadow-md transition-colors duration-300',
          !isLoaded && 'opacity-50',
          isPlaying
            ? 'bg-slate-800 text-white'
            : 'bg-white/90 text-slate-600 border border-slate-200 backdrop-blur-sm'
        )}
        title={isPlaying ? '关闭音乐' : '开启音乐'}
      >
        <AnimatePresence mode="wait">
          <motion.svg
            key={isPlaying ? 'playing' : 'paused'}
            initial={{ scale: 0, rotate: 0 }}
            animate={{
              scale: 1,
              rotate: isPlaying ? 360 : 0
            }}
            exit={{ scale: 0 }}
            transition={{
              scale: { duration: 0.2 },
              rotate: {
                duration: 3,
                repeat: isPlaying ? Infinity : 0,
                ease: 'linear'
              }
            }}
            className="w-5 h-5"
            fill={isPlaying ? 'currentColor' : 'none'}
            stroke={isPlaying ? 'none' : 'currentColor'}
            viewBox="0 0 24 24"
          >
            {isPlaying ? (
              // 音符图标（播放中）
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
            ) : (
              // 音符图标（暂停）
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            )}
          </motion.svg>
        </AnimatePresence>
      </motion.button>
    </>
  )
}
