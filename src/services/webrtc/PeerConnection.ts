/**
 * WebRTC P2P 连接服务
 * 用于局域网内两台设备直连，无需中间服务器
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
  private iceCandidates: RTCIceCandidateInit[] = []
  private callbacks: PeerConnectionCallbacks = {}
  private iceGatheringComplete = false

  constructor(callbacks?: PeerConnectionCallbacks) {
    this.callbacks = callbacks || {}
  }

  /**
   * 创建 Offer（发起方调用）
   * 返回连接码，需要发送给对方
   */
  async createOffer(): Promise<string> {
    await this.initPeerConnection()

    // 创建数据通道
    this.dataChannel = this.pc!.createDataChannel('survey', {
      ordered: true,
    })
    this.setupDataChannel(this.dataChannel)

    // 创建 Offer
    const offer = await this.pc!.createOffer()
    await this.pc!.setLocalDescription(offer)

    // 等待 ICE 收集完成
    await this.waitForIceGathering()

    // 编码连接信息
    const signalingData: SignalingData = {
      sdp: this.pc!.localDescription!.toJSON(),
      iceCandidates: this.iceCandidates,
    }

    return this.encode(signalingData)
  }

  /**
   * 处理 Offer 并创建 Answer（加入方调用）
   * @param offerCode 对方的连接码
   * @returns 自己的应答码，需要发回给对方
   */
  async handleOfferAndCreateAnswer(offerCode: string): Promise<string> {
    await this.initPeerConnection()

    const offerData = this.decode(offerCode)

    // 设置远程描述
    await this.pc!.setRemoteDescription(new RTCSessionDescription(offerData.sdp))

    // 添加 ICE candidates
    for (const candidate of offerData.iceCandidates) {
      await this.pc!.addIceCandidate(new RTCIceCandidate(candidate))
    }

    // 创建 Answer
    const answer = await this.pc!.createAnswer()
    await this.pc!.setLocalDescription(answer)

    // 等待 ICE 收集完成
    await this.waitForIceGathering()

    // 编码应答信息
    const answerData: SignalingData = {
      sdp: this.pc!.localDescription!.toJSON(),
      iceCandidates: this.iceCandidates,
    }

    return this.encode(answerData)
  }

  /**
   * 处理 Answer（发起方调用）
   * @param answerCode 对方的应答码
   */
  async handleAnswer(answerCode: string): Promise<void> {
    const answerData = this.decode(answerCode)

    await this.pc!.setRemoteDescription(new RTCSessionDescription(answerData.sdp))

    for (const candidate of answerData.iceCandidates) {
      await this.pc!.addIceCandidate(new RTCIceCandidate(candidate))
    }
  }

  /**
   * 发送消息
   */
  sendMessage(data: unknown): boolean {
    if (this.dataChannel?.readyState === 'open') {
      this.dataChannel.send(JSON.stringify(data))
      return true
    }
    return false
  }

  /**
   * 关闭连接
   */
  close(): void {
    this.dataChannel?.close()
    this.pc?.close()
    this.pc = null
    this.dataChannel = null
    this.iceCandidates = []
    this.iceGatheringComplete = false
  }

  /**
   * 获取当前连接状态
   */
  getState(): ConnectionState {
    if (!this.pc) return 'new'
    switch (this.pc.connectionState) {
      case 'new':
        return 'new'
      case 'connecting':
        return 'connecting'
      case 'connected':
        return 'connected'
      case 'disconnected':
      case 'closed':
        return 'disconnected'
      case 'failed':
        return 'failed'
      default:
        return 'new'
    }
  }

  private async initPeerConnection(): Promise<void> {
    if (this.pc) {
      this.close()
    }

    this.iceCandidates = []
    this.iceGatheringComplete = false

    // 使用公共 STUN 服务器（局域网内会优先使用本地 IP）
    this.pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    })

    // 监听 ICE 候选
    this.pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.iceCandidates.push(event.candidate.toJSON())
      }
    }

    this.pc.onicegatheringstatechange = () => {
      if (this.pc?.iceGatheringState === 'complete') {
        this.iceGatheringComplete = true
      }
    }

    // 监听连接状态
    this.pc.onconnectionstatechange = () => {
      const state = this.getState()
      this.callbacks.onStateChange?.(state)
    }

    // 监听数据通道（加入方会收到）
    this.pc.ondatachannel = (event) => {
      this.dataChannel = event.channel
      this.setupDataChannel(this.dataChannel)
    }
  }

  private setupDataChannel(channel: RTCDataChannel): void {
    channel.onopen = () => {
      this.callbacks.onStateChange?.('connected')
    }

    channel.onclose = () => {
      this.callbacks.onStateChange?.('disconnected')
    }

    channel.onerror = () => {
      this.callbacks.onError?.(new Error('DataChannel error'))
    }

    channel.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        this.callbacks.onMessage?.(data)
      } catch {
        this.callbacks.onMessage?.(event.data)
      }
    }
  }

  private waitForIceGathering(): Promise<void> {
    return new Promise((resolve) => {
      if (this.iceGatheringComplete || this.pc?.iceGatheringState === 'complete') {
        resolve()
        return
      }

      const checkComplete = () => {
        if (this.iceGatheringComplete || this.pc?.iceGatheringState === 'complete') {
          resolve()
        }
      }

      // 轮询检查
      const interval = setInterval(() => {
        checkComplete()
        if (this.iceGatheringComplete) {
          clearInterval(interval)
        }
      }, 100)

      // 超时保护（5秒）
      setTimeout(() => {
        clearInterval(interval)
        resolve()
      }, 5000)
    })
  }

  /**
   * 编码信令数据为连接码
   */
  private encode(data: SignalingData): string {
    const json = JSON.stringify(data)
    // 使用 Base64 编码
    return btoa(unescape(encodeURIComponent(json)))
  }

  /**
   * 解码连接码为信令数据
   */
  private decode(code: string): SignalingData {
    const json = decodeURIComponent(escape(atob(code)))
    return JSON.parse(json)
  }
}

/**
 * P2P 消息类型
 */
export interface P2PMessage {
  type: 'SURVEY_COMPLETE' | 'SYNC_STATUS' | 'PING' | 'PONG'
  payload?: unknown
  timestamp: number
}

export function createP2PMessage(
  type: P2PMessage['type'],
  payload?: unknown
): P2PMessage {
  return {
    type,
    payload,
    timestamp: Date.now(),
  }
}
