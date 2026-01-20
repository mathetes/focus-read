/**
 * Utility to split text into visual lines based on container width.
 * Uses an offscreen canvas or pure math estimation.
 */

export interface PaginationOptions {
    fontSize: number
    fontFamily: string
    containerWidth: number
    lineHeight: number // Not used for splitting, but for info
}

let canvasContext: CanvasRenderingContext2D | null = null;

function getContext() {
    if (!canvasContext) {
        const canvas = document.createElement('canvas');
        canvasContext = canvas.getContext('2d');
    }
    return canvasContext!;
}

export function paginateText(text: string, options: PaginationOptions): string[] {
    const { fontSize, fontFamily, containerWidth } = options;
    if (containerWidth <= 0) return [];

    const ctx = getContext();
    ctx.font = `${fontSize}px ${fontFamily}`;

    // Pre-normalize paragraphs
    // Split by newlines. 
    // We want to preserve paragraph breaks as empty lines or separate blocks?
    // Current strategy: Flatten everything into a list of visual lines.
    // Empty lines in source -> Empty lines in output (to show breaks).

    const paragraphs = text.split(/\n/);
    const resultLines: string[] = [];

    for (const para of paragraphs) {
        const trimmed = para.trim();
        if (!trimmed) {
            resultLines.push(""); // Empty line for paragraph break
            continue;
        }

        const words = trimmed.split(/\s+/);
        let currentLine = "";

        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            const testLine = currentLine ? `${currentLine} ${word}` : word;
            const metrics = ctx.measureText(testLine);

            if (metrics.width > containerWidth && currentLine) {
                // Push current line and start new
                resultLines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = testLine;
            }
        }
        if (currentLine) {
            resultLines.push(currentLine);
        }
        // Optional: Add an empty line after each paragraph to give breath?
        // The user might want continuous text. Let's stick to source structure.
    }

    return resultLines;
}

/**
 * Calculate delay for a specific line based on complexity.
 */
export function calculateLineDelay(line: string, wpm: number): number {
    if (!line.trim()) return 100; // Fast skip empty lines

    const words = line.trim().split(/\s+/).length;
    // Base time: (words / wpm) * 60 * 1000
    // e.g. 10 words, 300 wpm -> 1/30 min = 2 seconds.
    // e.g. 10 words, 600 wpm -> 1 second.
    const baseDelay = (words / wpm) * 60 * 1000;

    let multiplier = 1.0;

    // Punctuation penalties
    if (/[.!?]$/.test(line)) multiplier += 0.2; // End of sentence
    if (/,|:|;/.test(line)) multiplier += 0.1; // Clause

    // Length penalty (Greek/German words?)
    const avgLen = line.length / (words || 1);
    if (avgLen > 8) multiplier += 0.1;

    return Math.max(baseDelay * multiplier, 100); // Minimum 100ms
}
