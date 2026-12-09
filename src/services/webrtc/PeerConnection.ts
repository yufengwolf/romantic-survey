/**
 * WebRTC P2P 连接服务（极简信令）
 * 局域网内两台设备直连，无需中间服务器
 *
 * 编码体积极限优化：
 *   - 同 WiFi 下，只需要一个 host candidate 就能直连
 *   - 等待 setLocalDescription 自动追加 a=candidate: 行到 SDP
 *   - 编码时只传 SDP 对象（iceCandidates 数组根本不用带）
 *   - 预期 Offer/Answer 码 ≈ 800~1000 字符，QRCode M 级（2331）装得下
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

  /**
   * 创建 Offer（发起方）
   * 等第一个 host candidate 追加到 SDP 后立刻返回
   */
  async createOffer(): Promise<string> {
    await this.initPeerConnection()

    // 必须在 setLocalDescription 之前
    this.dataChannel = this.pc!.createDataChannel('survey', { ordered: true })
    this.setupDataChannel(this.dataChannel)

    const offer = await this.pc!.createOffer()
    await this.pc!.setLocalDescription(offer)

    // 关键：等 ICE 收集第一个 host candidate —— 浏览器会把它追加进 localDescription.sdp 的 a=candidate: 行
    await this.waitForOneHostCandidate()

    return this.encode({ sdp: this.pc!.localDescription!.toJSON() })
  }

  /**
   * 处理 Offer + 创建 Answer（加入方）
   */
  async handleOfferAndCreateAnswer(offerCode: string): Promise<string> {
    await this.initPeerConnection()

    const { sdp: offerSdp } = this.decode(offerCode)
    await this.pc!.setRemoteDescription(new RTCSessionDescription(offerSdp))

    const answer = await this.pc!.createAnswer()
    await this.pc!.setLocalDescription(answer)

    await this.waitForOneHostCandidate()
    return this.encode({ sdp: this.pc!.localDescription!.toJSON() })
  }

  /**
   * 处理 Answer（发起方）
   * 只需要 setRemoteDescription —— SDP 里已经带了对方的 host candidate
   */
  async handleAnswer(answerCode: string): Promise<void> {
    const { sdp: answerSdp } = this.decode(answerCode)
    await this.pc!.setRemoteDescription(new RTCSessionDescription(answerSdp))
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
      // 只收一个候选，同 WiFi 一个 host 就够
      iceCandidatePoolSize: 1,
    })

    // 监听连接状态
    this.pc.onconnectionstatechange = () => {
      this.callbacks.onStateChange?.(this.getState())
    }

    // 监听加入方的数据通道（发起方是主动 createDataChannel）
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
   * 等 ICE 至少收了一个 host candidate。
   * 此时 pc.localDescription.sdp 已经被浏览器自动追加了 a=candidate: 行。
   * 同 WiFi 下这个 candidate 就够直连了，完全不需要 Relay / SRFLX。
   * 超时 2 秒兜底，防止极端环境卡住。
   */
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

  /** base64url 编码：URL 安全、无 padding */
  private encode(data: SignalingData): string {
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
