import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AudioState {
  isPlaying: boolean
  volume: number
}

interface AudioActions {
  setPlaying: (playing: boolean) => void
  togglePlaying: () => void
  setVolume: (volume: number) => void
}

type AudioStore = AudioState & AudioActions

export const useAudioStore = create<AudioStore>()(
  persist(
    (set) => ({
      isPlaying: false,
      volume: 0.3,

      setPlaying: (playing) => set({ isPlaying: playing }),
      togglePlaying: () => set((state) => ({ isPlaying: !state.isPlaying })),
      setVolume: (volume) => set({ volume }),
    }),
    {
      name: 'audio-settings',
      partialize: (state) => ({
        isPlaying: state.isPlaying,
        volume: state.volume,
      }),
    }
  )
)
