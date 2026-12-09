import { create } from 'zustand'
import type { ConnectionMode, ConnectionStatus } from '@/types'

interface ConnectionState {
  mode: ConnectionMode | null
  status: ConnectionStatus
  error: string | null
}

interface ConnectionActions {
  setMode: (mode: ConnectionMode) => void
  setStatus: (status: ConnectionStatus) => void
  setError: (error: string | null) => void
  reset: () => void
}

type ConnectionStore = ConnectionState & ConnectionActions

const initialState: ConnectionState = {
  mode: null,
  status: 'disconnected',
  error: null,
}

export const useConnectionStore = create<ConnectionStore>((set) => ({
  ...initialState,

  setMode: (mode) => set({ mode }),
  setStatus: (status) => set({ status }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}))
