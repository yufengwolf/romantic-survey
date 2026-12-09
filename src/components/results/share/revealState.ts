import type { StoryBundle } from '@/services/story'

// 揭晓动画是否本次会话已播放过（同一结果不重播）
export function revealKey(story: StoryBundle): string {
  return `reveal:${story.telepathy.diffSum}:${story.type.id}`
}

export function shouldPlayReveal(story: StoryBundle): boolean {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return false
  }
  try {
    return !sessionStorage.getItem(revealKey(story))
  } catch {
    return true
  }
}

export function markRevealPlayed(story: StoryBundle): void {
  try {
    sessionStorage.setItem(revealKey(story), '1')
  } catch {
    // 忽略隐私模式下的写入失败
  }
}
