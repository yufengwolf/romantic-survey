import type { Score } from '@/types'

/**
 * 邀请链接编解码
 * ────────────────
 * 临时方案：A 答完后把答案塞进 URL 参数 `?a=xxx`，B 打开即自动带入。
 * 后续付费 Worker 只需在外层替换 encode/decode 内部实现（加签名校验），
 * 上层业务代码零改动。
 *
 * Payload 结构（v=1）：
 *   { v: 1, s: "123421...(25字符)", n?: "昵称" }
 *
 * 字符集：base64url（无 padding、-/_ 替换 +//）
 */

export interface InvitePayload {
  v: 1
  /** 25 个答案字符，每题对应 '1' | '2' | '3' | '4' */
  s: string
  /** A 的昵称（可选） */
  n?: string
}

export interface DecodedInvite {
  answers: Record<number, Score>
  nicknameA: string
}

const CURRENT_VERSION = 1

function toBase64url(str: string): string {
  // btoa 只接受 Latin-1，这里把非 ASCII 码也安全处理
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
): string {
  // 按题目 id 1..25 顺序取 score → '1'..'4'
  const chars: string[] = []
  for (let id = 1; id <= 25; id++) {
    const s = answers[id]
    if (s === undefined) {
      // 允许未答（防御性），用 '0' 占位
      chars.push('0')
    } else {
      chars.push(String(s))
    }
  }
  const payload: InvitePayload = { v: CURRENT_VERSION, s: chars.join('') }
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
    if (!/^[1-4]+$/.test(payload.s)) return null

    const answers: Record<number, Score> = {}
    for (let i = 0; i < 25; i++) {
      const score = Number(payload.s[i]) as Score
      answers[i + 1] = score
    }
    return {
      answers,
      nicknameA: typeof payload.n === 'string' ? payload.n : 'A',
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

/** 生成带邀请参数的完整 URL（当前 origin + path） */
export function buildInviteUrl(
  answers: Record<number, Score>,
  nickname = '',
  path = '/survey',
): string {
  const token = encodeInvite(answers, nickname)
  const url = new URL(path, window.location.origin)
  url.searchParams.set('a', token)
  return url.toString()
}
