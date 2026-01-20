import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useReaderStore } from '../../store/useReaderStore'
import { paginateText, calculateLineDelay } from '../../core/parser'
import { cn } from '../../lib/utils'

export function ReaderView() {
    const containerRef = useRef<HTMLDivElement>(null)

    const {
        content,
        lines,
        currentLineIndex,
        isPlaying,
        wpm,
        gapSize,
        fontSize,
        fontFamily,
        lineHeight,
        theme,
        elapsedSeconds,
        containerWidth,
        lineWidth,

        setLines,
        // setContainerWidth is used via getState to avoid re-renders or dependency cycles
        nextLines,
        pause
    } = useReaderStore()

    // 1. Handle Resize & Pagination
    useEffect(() => {
        if (!containerRef.current) return;

        // Initial measure
        const width = containerRef.current.clientWidth;
        useReaderStore.getState().setContainerWidth(Math.max(300, width - 32));

        const observer = new ResizeObserver(entries => {
            for (let entry of entries) {
                // Subtract 32px for px-4 (16px * 2) padding, clamp to 300 minimum
                // Also clamp to max user-defined lineWidth
                const availableWidth = entry.contentRect.width - 32;
                const constrainedWidth = Math.min(availableWidth, useReaderStore.getState().lineWidth);
                useReaderStore.getState().setContainerWidth(Math.max(300, constrainedWidth));
            }
        });

        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, []);

    // Re-paginate when content/width/font changes
    useEffect(() => {
        if (!content || containerWidth <= 0) return;

        const newLines = paginateText(content, {
            fontSize,
            fontFamily,
            containerWidth: containerWidth,
            lineHeight
        });
        setLines(newLines);
    }, [content, fontSize, fontFamily, containerWidth, setLines, lineHeight]);

    // Force re-measure when lineWidth changes to constrain the existing width
    useEffect(() => {
        if (!containerRef.current) return;
        const width = containerRef.current.clientWidth - 32;
        const constrained = Math.min(width, lineWidth);
        useReaderStore.getState().setContainerWidth(Math.max(300, constrained));
    }, [lineWidth]);


    // 2. Auto-scroll Engine
    useEffect(() => {
        if (!isPlaying) return;

        let timeoutId: any;

        const tick = () => {
            const currentLine = lines[currentLineIndex];
            if (currentLine === undefined) {
                pause();
                return;
            }

            const delay = calculateLineDelay(currentLine, wpm);

            // Update timer roughly every line
            useReaderStore.setState(s => ({ elapsedSeconds: s.elapsedSeconds + (delay / 1000) }));

            timeoutId = setTimeout(() => {
                nextLines(1);
            }, delay);
        };

        tick();
        return () => clearTimeout(timeoutId);
    }, [isPlaying, currentLineIndex, lines, wpm, pause, nextLines]);


    // 3. Render Calculator
    // Line Height in pixels
    const pxLineHeight = fontSize * lineHeight;
    // Gap Height in pixels
    const pxGapHeight = pxLineHeight * gapSize;

    return (
        <div
            className={cn(
                "relative w-full h-full overflow-hidden select-none cursor-pointer group",
                theme === 'dark' ? "bg-zinc-950" :
                    theme === 'sepia' ? "bg-amber-50" :
                        "bg-white"
            )}
            ref={containerRef}
            onClick={pause}
        >
            {/* Progress Bar */}
            <div className="absolute top-0 left-0 w-full h-1 bg-secondary/20 z-20">
                <motion.div
                    className="h-full bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${(currentLineIndex / (lines.length || 1)) * 100}%` }}
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                />
            </div>

            {/* Content Layer */}
            <motion.div
                className="absolute w-full px-4 text-center z-10"
                initial={false}
                animate={{
                    // Shift content up so the current line is at the vertical center
                    // We only render a slice, so we calculate offset relative to the slice start
                    y: `-${((currentLineIndex - Math.max(0, currentLineIndex - 30)) * pxLineHeight) + (pxLineHeight / 2)}px`
                }}
                transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 30
                }}
                style={{
                    top: "50%",
                    fontFamily,
                    fontSize,
                    lineHeight: lineHeight,
                }}
            >
                {lines.slice(Math.max(0, currentLineIndex - 30), Math.min(lines.length, currentLineIndex + 30)).map((line, i) => {
                    // Calculate the absolute index of this line
                    const absoluteIndex = Math.max(0, currentLineIndex - 30) + i;
                    return (
                        <div
                            key={absoluteIndex}
                            className={cn(
                                "whitespace-nowrap overflow-hidden transition-opacity duration-300",
                                // Active line logic
                                Math.abs(currentLineIndex - absoluteIndex) <= Math.floor(gapSize / 2)
                                    ? "opacity-100 font-medium text-foreground"
                                    : "opacity-25 blur-[0.5px] text-muted-foreground"
                            )}
                            style={{ height: pxLineHeight }}
                        >
                            {line}
                        </div>
                    );
                })}
                {lines.length === 0 && (
                    <div className="text-center opacity-50 mt-10 text-base font-normal">
                        No text loaded. Paste something or open a file.
                    </div>
                )}
            </motion.div>

            {/* Mask Layer (The Cardboard) - Top/Bottom Blurs */}
            <div
                className="absolute top-0 left-0 w-full pointer-events-none backdrop-blur-[2px] bg-background/90 transition-all duration-500 z-20"
                style={{ height: `calc(50% - ${pxGapHeight / 2}px)` }}
            />
            <div
                className="absolute bottom-0 left-0 w-full pointer-events-none backdrop-blur-[2px] bg-background/90 transition-all duration-500 z-20"
                style={{ height: `calc(50% - ${pxGapHeight / 2}px)` }}
            />

            {/* Focus Indicator (Subtle Guide) */}
            <div
                className="absolute left-0 w-full pointer-events-none border-t border-b border-primary/10"
                style={{
                    top: `calc(50% - ${pxGapHeight / 2}px)`,
                    height: pxGapHeight
                }}
            />

            {/* Session Timer / HUD */}
            <div className="absolute top-4 right-4 z-20 font-mono text-xs opacity-50 pointer-events-none bg-background/50 px-2 rounded">
                {Math.floor(elapsedSeconds / 60)}:{(Math.floor(elapsedSeconds) % 60).toString().padStart(2, '0')} / 40:00
            </div>

            {/* HUD / Floating Controls */}
            {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="bg-black/50 text-white px-4 py-2 rounded-full backdrop-blur pointer-events-auto cursor-pointer" onClick={() => useReaderStore.getState().play()}>
                        PAUSED - Click to Resume
                    </div>
                </div>
            )}
        </div>
    )
}
