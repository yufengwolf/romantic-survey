import type { Score } from '@/types'

/**
 * 邀请链接编解码
 * ────────────────
 * 发起方答完后把答案 + 模式 + 身份打包进 URL，对方打开即自动带入。
 *
 * Payload 结构（v=2）：
 *   { v: 2, s: "123421...(25字符)", n?: "昵称", m?: "lan"|"cloud", i?: "A"|"B" }
 *
 *  i = initiator：发起方身份（A=女生/粉色，B=男生/蓝色）
 *  对方解码后自动推导自己身份 = initiator 的对面
 *
 * 字符集：base64url（无 padding、-/_ 替换 +//）
 */

export type InviteMode = 'lan' | 'cloud'
export type Gender = 'A' | 'B'  // A=男生(蓝), B=女生(粉)

export interface InvitePayload {
  v: 2
  /** 25 个答案字符，每题对应 '1' | '2' | '3' | '4' */
  s: string
  /** 发起方昵称（可选） */
  n?: string
  /** 来源模式：lan=同 WiFi 免费，cloud=异地接力（后续付费校验） */
  m?: InviteMode
  /** 发起方身份：A=男生/蓝，B=女生/粉，对方自动走相反身份 */
  i?: Gender
}

export interface DecodedInvite {
  answers: Record<number, Score>
  nicknameA: string
  mode: InviteMode
  /** 发起方身份（用来推导出接收方身份） */
  initiator: Gender
  /** 接收方自动推导的身份 */
  receiverGender: Gender
}

const CURRENT_VERSION = 2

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
 * 把发起方的 answers + 身份 + 模式打包编码成 base64url 字符串
 */
export function encodeInvite(
  answers: Record<number, Score>,
  nickname = '',
  mode: InviteMode = 'cloud',
  initiator: Gender = 'A',
): string {
  const chars: string[] = []
  for (let id = 1; id <= 25; id++) {
    chars.push(answers[id] === undefined ? '0' : String(answers[id]))
  }
  const payload: InvitePayload = { v: CURRENT_VERSION, s: chars.join(''), m: mode, i: initiator }
  if (nickname) payload.n = nickname
  return toBase64url(JSON.stringify(payload))
}

/**
 * 从 base64url 字符串解码，校验版本、长度、合法字符
 * 返回 null 表示 URL 无效
 * 兼容旧版 v=1 payload（没有 i 字段，默认 initiator='A'）
 */
export function decodeInvite(encoded: string): DecodedInvite | null {
  if (!encoded) return null
  try {
    const json = fromBase64url(encoded)
    const payload = JSON.parse(json) as Record<string, unknown>
    const v = payload.v as number | undefined
    if (v !== 1 && v !== 2) return null

    const s = payload.s
    if (typeof s !== 'string' || s.length !== 25) return null
    if (!/^[0-4]+$/.test(s)) return null

    const answers: Record<number, Score> = {}
    for (let i = 0; i < 25; i++) {
      const ch = s[i]
      if (ch === '0') continue
      answers[i + 1] = Number(ch) as Score
    }
    const mode: InviteMode = payload.m === 'lan' ? 'lan' : 'cloud'
    const initiator: Gender = payload.i === 'B' ? 'B' : 'A'
    const receiverGender: Gender = initiator === 'A' ? 'B' : 'A'
    const nicknameA = typeof payload.n === 'string' ? payload.n : 'A'
    return {
      answers,
      nicknameA,
      mode,
      initiator,
      receiverGender,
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
  initiator: Gender = 'A',
  path = '/survey',
): string {
  const token = encodeInvite(answers, nickname, mode, initiator)
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const url = new URL(`${base}${path}`, window.location.origin)
  url.searchParams.set('a', token)
  url.searchParams.set('m', mode)
  return url.toString()
}
