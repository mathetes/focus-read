import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

interface ReaderState {
    // Content
    content: string
    lines: string[] // Repaginated lines ready for rendering
    title: string

    // Navigation
    currentLineIndex: number
    isPlaying: boolean

    // Settings
    wpm: number
    gapSize: number // 1-5 lines
    fontSize: number
    fontFamily: string
    theme: 'light' | 'dark' | 'sepia'
    lineHeight: number // multiplier, e.g. 1.6
    lineWidth: number // max width in pixels


    // Layout
    containerWidth: number

    // Metrics
    startTime: number | null
    elapsedSeconds: number

    // Actions
    setContent: (text: string, title?: string) => void
    setLines: (lines: string[]) => void
    setContainerWidth: (width: number) => void
    play: () => void
    pause: () => void
    togglePlay: () => void
    nextLines: (count?: number) => void
    prevLines: (count?: number) => void
    jumpToLine: (index: number) => void
    setWpm: (wpm: number) => void
    setGapSize: (size: number) => void
    setTheme: (theme: 'light' | 'dark' | 'sepia') => void
    setFontSize: (size: number) => void
    setLineWidth: (width: number) => void
}

export const useReaderStore = create<ReaderState>()(
    devtools((set) => ({
        content: "",
        lines: [],
        title: "Untitled",

        currentLineIndex: 0,
        isPlaying: false,

        wpm: 300,
        gapSize: 1,
        fontSize: 24,
        fontFamily: 'Georgia, serif',
        theme: 'light',
        lineHeight: 2.0, // Wide spacing for the mask
        lineWidth: 600, // Default comfortable reading width

        containerWidth: 800,

        startTime: null,
        elapsedSeconds: 0,

        setContent: (text, title = "Untitled") => set({ content: text, title, currentLineIndex: 0, lines: [] }),
        setLines: (lines) => set({ lines }),
        setContainerWidth: (width) => set({ containerWidth: width }),

        play: () => set({ isPlaying: true }),
        pause: () => set({ isPlaying: false }),
        togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

        nextLines: (count = 1) => set((state) => {
            const next = state.currentLineIndex + count
            return {
                currentLineIndex: Math.min(next, state.lines.length - state.gapSize)
            }
        }),
        prevLines: (count = 1) => set((state) => {
            const next = state.currentLineIndex - count
            return {
                currentLineIndex: Math.max(0, next)
            }
        }),
        jumpToLine: (index) => set({ currentLineIndex: index }),

        setWpm: (wpm) => set({ wpm }),
        setGapSize: (gapSize) => set({ gapSize }),
        setTheme: (theme) => set({ theme }),
        setFontSize: (size) => set({ fontSize: size }),
        setLineWidth: (width) => set({ lineWidth: width }),
    }))
)
