import { useEffect } from 'react'
import { useReaderStore } from './store/useReaderStore'
import { ReaderView } from './components/Reader/ReaderView'
import { WelcomeScreen } from './components/UI/WelcomeScreen'
import { ControlPanel } from './components/UI/ControlPanel'

function App() {
  const { content, togglePlay, nextLines, prevLines } = useReaderStore()

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!content) return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowDown':
          e.preventDefault();
          nextLines(1);
          break;
        case 'ArrowUp':
          e.preventDefault();
          prevLines(1);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          prevLines(3); // Jump back
          break;
        case 'ArrowRight':
          e.preventDefault();
          nextLines(3);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [content, togglePlay, nextLines, prevLines]);

  return (
    <div className="h-screen w-full flex flex-col bg-background text-foreground overflow-hidden">
      {!content ? (
        <WelcomeScreen />
      ) : (
        <div className="flex-1 w-full relative overflow-hidden">
          <ReaderView />
          <ControlPanel />
        </div>
      )}
    </div>
  )
}

export default App
