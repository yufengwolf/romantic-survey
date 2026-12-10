import type { Score } from '@/types'

/**
 * 邀请链接编解码
 * ────────────────
 * 发起方答完后把答案 + 模式 + 身份打包进 URL，对方打开即自动带入。
 *
 * Payload 结构（v=3）：
 *   { v: 3, s: "123421...(25字符)", n?: "昵称", m?: "lan"|"cloud", i?: "A"|"B", exp: 1730000000, ck: "abc1234" }
 *
 *  i = initiator：发起方身份（A=男生/蓝色，B=女生/粉色）
 *  对方解码后自动推导自己身份 = initiator 的对面
 *  exp = Unix 秒过期时间（默认 7 天）
 *  ck = 载荷校验和，只防误改/过期；纯前端没有密钥，不能等价于加密签名
 *  v=2 旧链接无 exp/ck，已不再接受
 *
 * 字符集：base64url（无 padding、-/_ 替换 +//）
 */

export type InviteMode = 'lan' | 'cloud'
export type Gender = 'A' | 'B'  // A=男生(蓝), B=女生(粉)

export interface InvitePayload {
  v: 3
  /** 25 个答案字符，每题对应 '1' | '2' | '3' | '4' */
  s: string
  /** 发起方昵称（可选） */
  n?: string
  /** 来源模式：lan=同 WiFi 免费，cloud=异地接力（后续付费校验） */
  m?: InviteMode
  /** 发起方身份：A=男生/蓝，B=女生/粉，对方自动走相反身份 */
  i?: Gender
  /** Unix 秒过期时间 */
  exp: number
  /** 载荷校验和（非加密签名） */
  ck: string
}

export interface DecodedInvite {
  answers: Record<number, Score>
  /** 发起方昵称（未填写时为空串） */
  initiatorName: string
  mode: InviteMode
  /** 发起方身份（用来推导出接收方身份） */
  initiator: Gender
  /** 接收方自动推导的身份 */
  receiverGender: Gender
}

const CURRENT_VERSION = 3
const INVITE_TTL_SECONDS = 7 * 24 * 60 * 60
const CHECKSUM_SALT = 'companion-survey-v3'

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

// 非加密校验和：只用于发现链接被误改或构造错误，不提供防伪造能力
function checksum(input: string): string {
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0
    h2 = Math.imul(h2 + c + (h2 << 5), 0x85ebca6b) >>> 0
  }
  return ((h1 ^ h2) >>> 0).toString(36).padStart(7, '0')
}

function checksumInput(body: Omit<InvitePayload, 'ck'>): string {
  return `${CHECKSUM_SALT}:${JSON.stringify(body)}`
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
  const body: Omit<InvitePayload, 'ck'> = {
    v: CURRENT_VERSION,
    s: chars.join(''),
    m: mode,
    i: initiator,
    exp: Math.floor(Date.now() / 1000) + INVITE_TTL_SECONDS,
  }
  if (nickname) body.n = nickname
  const ck = checksum(checksumInput(body))
  return toBase64url(JSON.stringify({ ...body, ck }))
}

/**
 * 从 base64url 字符串解码，校验版本、过期时间、校验和、长度与合法字符。
 * 返回 null 表示 URL 无效或已过期。
 */
export function decodeInvite(
  encoded: string,
  nowMs = Date.now(),
): DecodedInvite | null {
  if (!encoded) return null
  try {
    const json = fromBase64url(encoded)
    const payload = JSON.parse(json) as Record<string, unknown>
    if (payload.v !== CURRENT_VERSION) return null

    const exp = payload.exp
    if (typeof exp !== 'number' || !Number.isFinite(exp)) return null
    if (Math.floor(nowMs / 1000) >= exp) return null

    const { ck: receivedCk, ...rest } = payload
    if (typeof receivedCk !== 'string') return null
    if (checksum(checksumInput(rest as Omit<InvitePayload, 'ck'>)) !== receivedCk) {
      return null
    }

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
    const initiatorName = typeof payload.n === 'string' ? payload.n : ''
    return {
      answers,
      initiatorName,
      mode,
      initiator,
      receiverGender,
    }
  } catch {
    return null
  }
}

/** 直接从 URLSearchParams 读取 ?a=xxx 并解码 */
export function decodeInviteFromSearch(search: string, nowMs = Date.now()): DecodedInvite | null {
  const params = new URLSearchParams(search)
  const a = params.get('a')
  return a ? decodeInvite(a, nowMs) : null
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
  // 显式带发起方性别：接收方据此判断自己身份，避免把女生答案当成男生
  url.searchParams.set('i', initiator)
  return url.toString()
}
