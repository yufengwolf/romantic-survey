import type { Score } from '@/types'

/**
 * 邀请链接编解码
 * ────────────────
 * A 答完后把答案 + 模式打包进 URL 参数，B 打开即自动带入。
 *
 * 两个版本区分：
 *   ?a=xxx&m=lan   局域网模式（同 WiFi，免费）
 *   ?a=xxx&m=cloud  云端接力模式（异地，后续付费 Worker 校验）
 *
 * Payload 结构（v=1）：
 *   { v: 1, s: "123421...(25字符)", n?: "昵称", m?: "lan" | "cloud" }
 *
 * 字符集：base64url（无 padding、-/_ 替换 +//）
 */

export type InviteMode = 'lan' | 'cloud'

export interface InvitePayload {
  v: 1
  /** 25 个答案字符，每题对应 '1' | '2' | '3' | '4' */
  s: string
  /** A 的昵称（可选） */
  n?: string
  /** 来源模式：lan=同 WiFi 免费，cloud=异地接力（后续付费校验） */
  m?: InviteMode
}

export interface DecodedInvite {
  answers: Record<number, Score>
  nicknameA: string
  mode: InviteMode
}

const CURRENT_VERSION = 1

function toBase64url(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  const b64 = btoa(binary)
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/')
  const pad = padded.length % 4
  const padded2 = pad === 0 ? padded : padded + '='.repeat(4 - pad)
  const binary = atob(padded2)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new TextDecoder().decode(bytes)
}

/**
 * 把 A 的 answers Record<questionId, Score> 按 1..25 顺序编码成 base64url 字符串
 */
export function encodeInvite(
  answers: Record<number, Score>,
  nickname = '',
  mode: InviteMode = 'cloud',
): string {
  const chars: string[] = []
  for (let id = 1; id <= 25; id++) {
    const s = answers[id]
    chars.push(s === undefined ? '0' : String(s))
  }
  const payload: InvitePayload = { v: CURRENT_VERSION, s: chars.join(''), m: mode }
  if (nickname) payload.n = nickname
  const json = JSON.stringify(payload)
  return toBase64url(json)
}

/**
 * 从 base64url 字符串解码，校验版本、长度、合法字符
 * 返回 null 表示 URL 无效
 */
export function decodeInvite(encoded: string): DecodedInvite | null {
  if (!encoded) return null
  try {
    const json = fromBase64url(encoded)
    const payload = JSON.parse(json) as Partial<InvitePayload>

    if (payload.v !== CURRENT_VERSION) return null
    if (typeof payload.s !== 'string' || payload.s.length !== 25) return null
    if (!/^[0-4]+$/.test(payload.s)) return null

    const answers: Record<number, Score> = {}
    for (let i = 0; i < 25; i++) {
      const ch = payload.s[i]
      if (ch === '0') continue // 允许未答占位（防御性）
      answers[i + 1] = Number(ch) as Score
    }
    const mode: InviteMode = payload.m === 'lan' ? 'lan' : 'cloud'
    return {
      answers,
      nicknameA: typeof payload.n === 'string' ? payload.n : 'A',
      mode,
    }
  } catch {
    return null
  }
}

/** 直接从 URLSearchParams 读取 ?a=xxx 并解码 */
export function decodeInviteFromSearch(search: string): DecodedInvite | null {
  const params = new URLSearchParams(search)
  const a = params.get('a')
  return a ? decodeInvite(a) : null
}

/** 生成带邀请参数的完整 URL（当前 origin + Vite base + path） */
export function buildInviteUrl(
  answers: Record<number, Score>,
  nickname = '',
  mode: InviteMode = 'cloud',
  path = '/survey',
): string {
  const token = encodeInvite(answers, nickname, mode)
  // 必须用 import.meta.env.BASE_URL 拼 —— Vite 配置了 base='/companion-survey/'
  // 如果只拿 window.location.origin，生成的 URL 会丢掉子路径前缀
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const url = new URL(`${base}${path}`, window.location.origin)
  url.searchParams.set('a', token)
  url.searchParams.set('m', mode)
  return url.toString()
}
