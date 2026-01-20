import { useReaderStore } from '../../store/useReaderStore'
import { Play, Pause, Settings, X } from 'lucide-react'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils'

export function ControlPanel() {
    const [isOpen, setIsOpen] = useState(false)
    const {
        isPlaying, togglePlay, wpm, setWpm,
        gapSize, setGapSize,
        fontSize, setFontSize,
        lineWidth, setLineWidth,
        theme, setTheme,
        setContent // close book
    } = useReaderStore()

    // Prevent keyboard events from bubbling when typing in inputs
    const stopPropagation = (e: React.KeyboardEvent | React.MouseEvent) => e.stopPropagation()

    return (
        <>
            {/* Floating Action Button */}
            <div className="fixed bottom-8 right-8 flex gap-4 z-50">
                <button
                    onClick={togglePlay}
                    className="w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center hover:bg-primary/90 transition-transform active:scale-95"
                >
                    {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
                </button>
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-14 h-14 bg-secondary text-secondary-foreground rounded-full shadow-lg flex items-center justify-center hover:bg-secondary/80 transition-transform active:scale-95"
                >
                    <Settings size={24} />
                </button>
            </div>

            {/* Settings Modal */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm"
                        onClick={() => setIsOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-background text-foreground rounded-2xl p-6 w-full max-w-md shadow-2xl border"
                            onClick={stopPropagation}
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold">Reader Settings</h2>
                                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-muted rounded-full">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-6">
                                {/* WPM Control */}
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <label className="text-sm font-medium">Speed (Words per Minute)</label>
                                        <span className="font-mono bg-muted px-2 rounded">{wpm}</span>
                                    </div>
                                    <input
                                        type="range" min="100" max="1000" step="10"
                                        value={wpm} onChange={(e) => setWpm(Number(e.target.value))}
                                        className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                                    />
                                </div>

                                {/* Gap Size Control */}
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <label className="text-sm font-medium">Gap Height (Lines)</label>
                                        <span className="font-mono bg-muted px-2 rounded">{gapSize}</span>
                                    </div>
                                    <input
                                        type="range" min="1" max="5" step="1"
                                        value={gapSize} onChange={(e) => setGapSize(Number(e.target.value))}
                                        className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                                    />
                                </div>

                                {/* Font Size Control */}
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <label className="text-sm font-medium">Font Size (px)</label>
                                        <span className="font-mono bg-muted px-2 rounded">{fontSize}</span>
                                    </div>
                                    <input
                                        type="range" min="16" max="48" step="1"
                                        value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))}
                                        className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                                    />
                                </div>

                                {/* Theme Control */}
                                <div className="grid grid-cols-3 gap-2">
                                    {(['light', 'dark', 'sepia'] as const).map((t) => (
                                        <button
                                            key={t}
                                            onClick={() => setTheme(t)}
                                            className={cn(
                                                "py-2 px-4 rounded-lg border text-sm capitalize",
                                                theme === t ? "ring-2 ring-primary border-transparent" : "hover:bg-muted"
                                            )}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>

                                {/* Line Width Control */}
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <label className="text-sm font-medium">Text Width (px)</label>
                                        <span className="font-mono bg-muted px-2 rounded">{lineWidth}</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="300"
                                        max="1200"
                                        step="50"
                                        value={lineWidth}
                                        onChange={(e) => setLineWidth(Number(e.target.value))}
                                        className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                                    />
                                </div>

                                {/* Font Size Control */}
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <label className="text-sm font-medium">Font Size (px)</label>
                                        <span className="font-mono bg-muted px-2 rounded">{fontSize}</span>
                                    </div>
                                    <input
                                        type="range" min="16" max="48" step="2"
                                        value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))}
                                        className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                                    />
                                </div>

                                <hr />

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => {
                                            setContent(""); // Clear content to go back
                                            setIsOpen(false);
                                        }}
                                        className="flex-1 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90"
                                    >
                                        Close Book
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}
