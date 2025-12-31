import { create } from 'zustand'
import type { ConnectionMode, ConnectionRole, ConnectionStatus } from '@/types'

interface ConnectionState {
  // 连接模式：本地同屏 或 云服务
  mode: ConnectionMode | null
  // 角色：发起者 或 加入者
  role: ConnectionRole | null
  // 连接状态
  status: ConnectionStatus
  // 房间码（云服务模式）
  roomCode: string | null
  // 错误信息
  error: string | null
  // 对方是否已完成答题
  peerCompleted: boolean
}

interface ConnectionActions {
  setMode: (mode: ConnectionMode) => void
  setRole: (role: ConnectionRole) => void
  setStatus: (status: ConnectionStatus) => void
  setRoomCode: (code: string) => void
  setError: (error: string | null) => void
  setPeerCompleted: (completed: boolean) => void
  reset: () => void
}

type ConnectionStore = ConnectionState & ConnectionActions

const initialState: ConnectionState = {
  mode: null,
  role: null,
  status: 'disconnected',
  roomCode: null,
  error: null,
  peerCompleted: false,
}

export const useConnectionStore = create<ConnectionStore>((set) => ({
  ...initialState,

  setMode: (mode) => set({ mode }),
  setRole: (role) => set({ role }),
  setStatus: (status) => set({ status }),
  setRoomCode: (code) => set({ roomCode: code }),
  setError: (error) => set({ error }),
  setPeerCompleted: (completed) => set({ peerCompleted: completed }),
  reset: () => set(initialState),
}))
