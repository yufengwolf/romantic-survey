// 连接模式
export type ConnectionMode = 'local' | 'cloud' | 'lan'

// 连接角色
export type ConnectionRole = 'initiator' | 'joiner'

// 连接状态
export type ConnectionStatus =
  | 'disconnected'
  | 'creating'
  | 'waiting'
  | 'connecting'
  | 'connected'
  | 'error'

// 连接状态管理
export interface ConnectionState {
  mode: ConnectionMode | null
  role: ConnectionRole | null
  status: ConnectionStatus
  roomCode: string | null
  error: string | null
  peerCompleted: boolean
}

// WebRTC 信令数据
export interface SignalData {
  sdp: RTCSessionDescriptionInit
  iceCandidates: RTCIceCandidateInit[]
}

// P2P 消息类型
export type P2PMessageType =
  | 'PING'
  | 'PONG'
  | 'SURVEY_COMPLETE'
  | 'REQUEST_RESULTS'
  | 'SYNC_STATUS'

export interface P2PMessage {
  type: P2PMessageType
  payload?: unknown
  timestamp: number
}

// 云服务信令接口（用户实现）
export interface SignalingService {
  createRoom(): Promise<string>
  joinRoom(roomCode: string): Promise<void>
  sendSignal(data: SignalData): Promise<void>
  onSignal(callback: (data: SignalData) => void): () => void
  close(): void
}
