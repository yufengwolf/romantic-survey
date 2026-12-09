import { useCallback, useRef, useState, type RefObject } from 'react'
import { toPng } from 'html-to-image'

export type PosterExportState = {
  dataUrl: string | null
  busy: boolean
  error: string | null
}

/**
 * 海报导出 hook：
 * toPng(pixelRatio:2) → Web Share(文件) → <a download> → 失败提示长按预览图保存
 */
export function usePosterExport(nodeRef: RefObject<HTMLElement>) {
  const [state, setState] = useState<PosterExportState>({
    dataUrl: null,
    busy: false,
    error: null,
  })
  // 用 ref 防重入，避免 render 回调身份随 state 变化导致上层 effect 循环触发
  const busyRef = useRef(false)

  const render = useCallback(async () => {
    if (!nodeRef.current || busyRef.current) return
    busyRef.current = true
    setState((s) => ({ ...s, busy: true, error: null }))
    try {
      const dataUrl = await toPng(nodeRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        skipFonts: true,
        width: 750,
        height: 1000,
      })
      setState({ dataUrl, busy: false, error: null })
    } catch (e) {
      setState({ dataUrl: null, busy: false, error: '海报生成失败，请重试' })
    } finally {
      busyRef.current = false
    }
  }, [nodeRef])

  // 优先系统分享，其次下载；都不可用则依赖预览图长按保存
  const save = useCallback(async () => {
    const { dataUrl } = state
    if (!dataUrl) return { shared: false, downloaded: false }

    try {
      const blob = await (await fetch(dataUrl)).blob()
      const file = new File([blob], 'couple-report.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: '我们的情侣测评报告' })
        return { shared: true, downloaded: false }
      }
    } catch {
      // 用户取消分享或环境不支持，继续走下载
    }

    const a = document.createElement('a')
    a.href = dataUrl
    a.download = '情侣测评海报.png'
    document.body.appendChild(a)
    a.click()
    a.remove()
    return { shared: false, downloaded: true }
  }, [state.dataUrl])

  return { ...state, render, save }
}
