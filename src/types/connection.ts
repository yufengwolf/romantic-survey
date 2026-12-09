// 答题模式
export type ConnectionMode = 'local' | 'cloud' | 'lan'

// 连接角色（LAN 模式用）
export type ConnectionRole = 'initiator' | 'joiner'

// 连接状态
export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'error'

export interface ConnectionState {
  mode: ConnectionMode | null
  role: ConnectionRole | null
  status: ConnectionStatus
  error: string | null
}
