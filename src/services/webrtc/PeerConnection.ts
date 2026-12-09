/**
 * WebRTC P2P 连接服务（极简信令 + gzip 压缩）
 * 局域网内两台设备直连，无需中间服务器
 *
 * 编码体积极限优化：
 *   - 同 WiFi 下，只需要一个 host candidate 就能直连
 *   - SDP 文本经 gzip 压缩（重复字段 a=ice-pwd/fingerprint/candidate 被彻底吃紧）
 *   - 编码 base64url，预期 Offer/Answer 码 ≈ 400~600 字符
 *   - QRCode M 级上限 2331 字符，400-600 轻松装下且扫得稳
 */

export interface SignalingData {
  sdp: RTCSessionDescriptionInit
}

export type ConnectionState = 'new' | 'connecting' | 'connected' | 'disconnected' | 'failed'

export interface PeerConnectionCallbacks {
  onStateChange?: (state: ConnectionState) => void
  onMessage?: (data: unknown) => void
  onError?: (error: Error) => void
}

export class PeerConnectionService {
  private pc: RTCPeerConnection | null = null
  private dataChannel: RTCDataChannel | null = null
  private callbacks: PeerConnectionCallbacks = {}

  constructor(callbacks?: PeerConnectionCallbacks) {
    this.callbacks = callbacks || {}
  }

  async createOffer(): Promise<string> {
    await this.initPeerConnection()

    // 必须在 setLocalDescription 之前
    this.dataChannel = this.pc!.createDataChannel('survey', { ordered: true })
    this.setupDataChannel(this.dataChannel)

    const offer = await this.pc!.createOffer()
    await this.pc!.setLocalDescription(offer)

    // 等 ICE 把 host candidate 追加进 SDP 的 a=candidate: 行
    await this.waitForOneHostCandidate()

    return this.encode({ sdp: this.pc!.localDescription!.toJSON() })
  }

  async handleOfferAndCreateAnswer(offerCode: string): Promise<string> {
    await this.initPeerConnection()

    const { sdp: offerSdp } = await this.decode(offerCode)
    await this.pc!.setRemoteDescription(new RTCSessionDescription(offerSdp))

    const answer = await this.pc!.createAnswer()
    await this.pc!.setLocalDescription(answer)

    await this.waitForOneHostCandidate()
    return this.encode({ sdp: this.pc!.localDescription!.toJSON() })
  }

  async handleAnswer(answerCode: string): Promise<void> {
    const { sdp: answerSdp } = await this.decode(answerCode)
    await this.pc!.setRemoteDescription(new RTCSessionDescription(answerSdp))
  }

  sendMessage(data: unknown): boolean {
    if (this.dataChannel?.readyState === 'open') {
      this.dataChannel.send(JSON.stringify(data))
      return true
    }
    return false
  }

  close(): void {
    this.dataChannel?.close()
    this.pc?.close()
    this.pc = null
    this.dataChannel = null
  }

  getState(): ConnectionState {
    if (!this.pc) return 'new'
    switch (this.pc.connectionState) {
      case 'new': return 'new'
      case 'connecting': return 'connecting'
      case 'connected': return 'connected'
      case 'disconnected':
      case 'closed': return 'disconnected'
      case 'failed': return 'failed'
      default: return 'new'
    }
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 内部
  // ═══════════════════════════════════════════════════════════════════════

  private initPeerConnection(): Promise<void> {
    if (this.pc) this.close()

    this.pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      iceCandidatePoolSize: 1,
    })

    this.pc.onconnectionstatechange = () => {
      this.callbacks.onStateChange?.(this.getState())
    }

    this.pc.ondatachannel = (event) => {
      this.dataChannel = event.channel
      this.setupDataChannel(this.dataChannel)
    }

    return Promise.resolve()
  }

  private setupDataChannel(channel: RTCDataChannel): void {
    channel.onopen = () => this.callbacks.onStateChange?.('connected')
    channel.onclose = () => this.callbacks.onStateChange?.('disconnected')
    channel.onerror = () => this.callbacks.onError?.(new Error('DataChannel error'))
    channel.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        this.callbacks.onMessage?.(data)
      } catch {
        this.callbacks.onMessage?.(event.data)
      }
    }
  }

  private waitForOneHostCandidate(): Promise<void> {
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, 2000)

      const hasHost = () => {
        const sdp = this.pc?.localDescription?.sdp ?? ''
        return sdp.includes('typ host')
      }

      const check = () => {
        if (hasHost()) {
          clearTimeout(timer)
          resolve()
        } else {
          setTimeout(check, 30)
        }
      }
      check()
    })
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 编码 / 解码
  //  gzip(UTF-8 bytes) → base64url
  //  CompressionStream 原生支持，Safari 16.4+ / Chrome 80+ / Firefox 113+
  // ═══════════════════════════════════════════════════════════════════════

  private async encode(data: SignalingData): Promise<string> {
    const json = JSON.stringify(data)
    const encoder = new TextEncoder()
    const input = encoder.encode(json)

    // gzip 压缩
    const gziped = await this.gzip(input)

    // 二进制 → base64url
    let binary = ''
    const bytes = new Uint8Array(gziped)
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  }

  private async decode(code: string): Promise<SignalingData> {
    // base64url → 二进制
    const padded = code.replace(/-/g, '+').replace(/_/g, '/')
    const pad = padded.length % 4
    const restored = pad === 0 ? padded : padded + '='.repeat(4 - pad)
    const binary = atob(restored)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)

    // gunzip
    const inflated = await this.gunzip(bytes)
    const json = new TextDecoder().decode(inflated)
    return JSON.parse(json)
  }

  private async gzip(input: Uint8Array): Promise<Uint8Array> {
    if (typeof CompressionStream === 'undefined') {
      // 老浏览器 fallback：不压缩（预期在现代浏览器里不走这条）
      return input
    }
    const cs = new CompressionStream('gzip')
    const writer = cs.writable.getWriter()
    writer.write(input)
    writer.close()
    const reader = cs.readable.getReader()
    const chunks: Uint8Array[] = []
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value)
    }
    // 合并
    const total = chunks.reduce((n, c) => n + c.length, 0)
    const merged = new Uint8Array(total)
    let offset = 0
    for (const c of chunks) {
      merged.set(c, offset)
      offset += c.length
    }
    return merged
  }

  private async gunzip(input: Uint8Array): Promise<Uint8Array> {
    if (typeof DecompressionStream === 'undefined') {
      return input
    }
    const ds = new DecompressionStream('gzip')
    const writer = ds.writable.getWriter()
    writer.write(input)
    writer.close()
    const reader = ds.readable.getReader()
    const chunks: Uint8Array[] = []
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value)
    }
    const total = chunks.reduce((n, c) => n + c.length, 0)
    const merged = new Uint8Array(total)
    let offset = 0
    for (const c of chunks) {
      merged.set(c, offset)
      offset += c.length
    }
    return merged
  }
}

// ─────────────────────────────────────────────────────────────────────
// P2P 消息类型
// ─────────────────────────────────────────────────────────────────────

export interface P2PMessage {
  type: 'SURVEY_COMPLETE' | 'SYNC_STATUS' | 'PING' | 'PONG'
  payload?: unknown
  timestamp: number
}

export function createP2PMessage(
  type: P2PMessage['type'],
  payload?: unknown,
): P2PMessage {
  return { type, payload, timestamp: Date.now() }
}
