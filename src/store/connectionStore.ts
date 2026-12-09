import { create } from 'zustand'
import type { ConnectionMode, ConnectionRole, ConnectionStatus } from '@/types'

interface ConnectionState {
  mode: ConnectionMode | null
  role: ConnectionRole | null
  status: ConnectionStatus
  error: string | null
}

interface ConnectionActions {
  setMode: (mode: ConnectionMode) => void
  setRole: (role: ConnectionRole) => void
  setStatus: (status: ConnectionStatus) => void
  setError: (error: string | null) => void
  reset: () => void
}

type ConnectionStore = ConnectionState & ConnectionActions

const initialState: ConnectionState = {
  mode: null,
  role: null,
  status: 'disconnected',
  error: null,
}

export const useConnectionStore = create<ConnectionStore>((set) => ({
  ...initialState,

  setMode: (mode) => set({ mode }),
  setRole: (role) => set({ role }),
  setStatus: (status) => set({ status }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}))
