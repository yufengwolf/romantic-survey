// 答题模式
export type ConnectionMode = 'local' | 'cloud'

// 连接状态（仅供后续 Worker 付费校验使用）
export type ConnectionStatus = 'disconnected' | 'connected' | 'error'

export interface ConnectionState {
  mode: ConnectionMode | null
  status: ConnectionStatus
  error: string | null
}
