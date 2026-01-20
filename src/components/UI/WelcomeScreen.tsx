import { useReaderStore } from '../../store/useReaderStore'
import { Upload, Clipboard } from 'lucide-react'
import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'

export function WelcomeScreen() {
    const setContent = useReaderStore(s => s.setContent)

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0]
        if (!file) return;

        const reader = new FileReader()
        reader.onload = (e) => {
            const text = e.target?.result
            if (typeof text === 'string') {
                setContent(text, file.name)
            }
        }
        reader.onerror = () => {
            alert("Error reading file")
        }
        reader.readAsText(file)
    }, [setContent])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        onDropRejected: (fileRejections) => {
            alert(`File rejected. Reason: ${fileRejections[0].errors[0].message}`);
        }
        // accept prop removed to allow all files and avoid MIME issues
    })

    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText()
            if (text) setContent(text, "Clipboard")
        } catch (e) {
            console.error("Paste failed", e)
            alert("Clipboard access denied. Please paste manually into a file or enable permissions.")
        }
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-8">
            <div className="max-w-2xl w-full space-y-8">
                <div className="text-center space-y-4">
                    <h1 className="text-5xl font-bold tracking-tight">FocusRead</h1>
                    <p className="text-xl text-muted-foreground">
                        Master speed reading with the "Gap" method. Eliminate subvocalization and focus your mind.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
                    {/* File Drop Area */}
                    <div
                        {...getRootProps()}
                        className={`
                    border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer transition-colors
                    ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/20 hover:border-primary/50 hover:bg-muted/50'}
                `}
                    >
                        <input {...getInputProps()} />
                        <Upload className="w-12 h-12 text-muted-foreground mb-4" />
                        <p className="font-medium">Drop a .txt file here</p>
                        <p className="text-sm text-muted-foreground mt-2">or click to select</p>
                    </div>

                    {/* Paste Button area */}
                    <button
                        onClick={handlePaste}
                        className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-10 flex flex-col items-center justify-center hover:border-primary/50 hover:bg-muted/50 transition-colors"
                    >
                        <Clipboard className="w-12 h-12 text-muted-foreground mb-4" />
                        <p className="font-medium">Paste from Clipboard</p>
                        <p className="text-sm text-muted-foreground mt-2">Click to paste text</p>
                    </button>
                </div>

                <div className="text-center text-sm text-muted-foreground">
                    Supports .txt files. PDF/Epub coming soon.
                </div>
            </div>
        </div>
    )
}
