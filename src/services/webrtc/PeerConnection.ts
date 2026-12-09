/**
 * WebRTC P2P 连接服务
 * 用于局域网内两台设备直连，无需中间服务器
 *
 * 信令码体积优化：
 *   - 只编码 SDP + 第一个 host / srflx candidate（局域网内足够）
 *   - 编码用 base64url（无 padding、短 URL 友好）
 *   - 放弃 "等所有 ICE 候选收完" —— host candidate 就能在同 WiFi 下直连
 */

export interface SignalingData {
  sdp: RTCSessionDescriptionInit
  iceCandidates: RTCIceCandidateInit[]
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
  /** 只保留前几个能在同网络下直连的候选，缩小编码体积 */
  private iceCandidates: RTCIceCandidateInit[] = []
  private callbacks: PeerConnectionCallbacks = {}

  constructor(callbacks?: PeerConnectionCallbacks) {
    this.callbacks = callbacks || {}
  }

  /**
   * 创建 Offer（发起方调用）
   * 不等待所有 ICE 候选收完 —— 收满 host/srflx 候选或 2 秒超时立刻返回
   */
  async createOffer(): Promise<string> {
    await this.initPeerConnection()

    // 创建数据通道（必须在 setLocalDescription 之前）
    this.dataChannel = this.pc!.createDataChannel('survey', { ordered: true })
    this.setupDataChannel(this.dataChannel)

    const offer = await this.pc!.createOffer()
    await this.pc!.setLocalDescription(offer)

    // 先立刻收一批候选再返回
    await this.waitForEarlyIceCandidates(2000, 4)

    return this.encode(this.buildSignaling())
  }

  /**
   * 处理 Offer 并创建 Answer（加入方调用）
   */
  async handleOfferAndCreateAnswer(offerCode: string): Promise<string> {
    await this.initPeerConnection()

    const offerData = this.decode(offerCode)
    await this.pc!.setRemoteDescription(new RTCSessionDescription(offerData.sdp))
    for (const candidate of offerData.iceCandidates) {
      try {
        await this.pc!.addIceCandidate(new RTCIceCandidate(candidate))
      } catch { /* 某些 candidate 可能已经被浏览器隐式加过 */ }
    }

    const answer = await this.pc!.createAnswer()
    await this.pc!.setLocalDescription(answer)

    await this.waitForEarlyIceCandidates(2000, 4)
    return this.encode(this.buildSignaling())
  }

  /**
   * 处理 Answer（发起方调用）
   */
  async handleAnswer(answerCode: string): Promise<void> {
    const answerData = this.decode(answerCode)
    await this.pc!.setRemoteDescription(new RTCSessionDescription(answerData.sdp))
    for (const candidate of answerData.iceCandidates) {
      try {
        await this.pc!.addIceCandidate(new RTCIceCandidate(candidate))
      } catch { /* ignore */ }
    }
  }

  /** 发送消息 */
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
    this.iceCandidates = []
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

    this.iceCandidates = []

    this.pc = new RTCPeerConnection({
      // 局域网内 host candidate 足够直连，只保留 Google STUN 兜底
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
      ],
      // 限制最多收集 4 个候选，体积直接砍半
      iceCandidatePoolSize: 4,
    })

    this.pc.onicecandidate = (event) => {
      if (event.candidate) {
        const c = event.candidate.toJSON()
        // 只保留 host 和 srflx，relay / 空 candidate 丢掉
        const typ = typeof c.candidate === 'string'
          ? (c.candidate.match(/typ (\w+)/)?.[1] ?? '')
          : ''
        if (typ === 'host' || typ === 'srflx') {
          this.iceCandidates.push(c)
        }
      }
    }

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

  /**
   * 等待一小批可用 ICE 候选。
   * - 等满 maxCandidates（通常 4 个 host + srflx）→ 立刻返回
   * - 超时后带着已收到的候选返回（哪怕是 0 个）
   * 在同 WiFi 场景下，这些候选足够让两端直连成功。
   */
  private waitForEarlyIceCandidates(timeoutMs: number, maxCandidates: number): Promise<void> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(), timeoutMs)

      const check = () => {
        if (this.iceCandidates.length >= maxCandidates) {
          clearTimeout(timer)
          resolve()
        } else if (this.pc?.iceGatheringState === 'complete') {
          clearTimeout(timer)
          resolve()
        } else {
          setTimeout(check, 50)
        }
      }
      check()
    })
  }

  private buildSignaling(): SignalingData {
    return {
      sdp: this.pc!.localDescription!.toJSON(),
      iceCandidates: this.iceCandidates,
    }
  }

  private encode(data: SignalingData): string {
    // base64url：无 padding，-/_ 替换 +//，短且 URL 安全
    const json = JSON.stringify(data)
    const binary = btoa(unescape(encodeURIComponent(json)))
    return binary.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  }

  private decode(code: string): SignalingData {
    const padded = code.replace(/-/g, '+').replace(/_/g, '/')
    const pad = padded.length % 4
    const restored = pad === 0 ? padded : padded + '='.repeat(4 - pad)
    const json = decodeURIComponent(escape(atob(restored)))
    return JSON.parse(json)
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
