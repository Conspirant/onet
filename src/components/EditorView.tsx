import { useState, useEffect, useCallback, useMemo } from 'react';
import { Eye } from 'lucide-react';

interface EditorViewProps {
  sentence: string;
  originalSentence: string;
  timeRemaining: number;
  observers: number;
  onSubmit: (newSentence: string) => Promise<boolean>;
  submitting: boolean;
}

// Calculate actual character changes (simplified Levenshtein-like)
// Calculate actual character changes (Levenshtein distance)
function calculateCharDelta(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));

  for (let i = 0; i <= a.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= b.length; j++) matrix[j][0] = j;

  for (let j = 1; j <= b.length; j++) {
    for (let i = 1; i <= a.length; i++) {
      const indicator = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1, // deletion
        matrix[j - 1][i] + 1, // insertion
        matrix[j - 1][i - 1] + indicator // substitution
      );
    }
  }

  return matrix[b.length][a.length];
}

export function EditorView({
  sentence: initialSentence,
  originalSentence,
  timeRemaining,
  observers,
  onSubmit,
  submitting,
}: EditorViewProps) {
  const [editedSentence, setEditedSentence] = useState(originalSentence);

  // Calculate character delta properly
  const charDelta = useMemo(() => {
    return calculateCharDelta(originalSentence, editedSentence);
  }, [editedSentence, originalSentence]);

  const isTimeCritical = timeRemaining <= 3;
  const isCatastrophic = timeRemaining <= 1;
  // No strict limit anymore (set to 1000 to be practically unlimited)
  const isOverLimit = charDelta > 1000;
  const isEmpty = editedSentence.trim() === '';
  const canSubmit = !isOverLimit && !isEmpty && !submitting && editedSentence !== originalSentence;

  const handleSubmit = useCallback(async () => {
    if (!canSubmit) return;
    await onSubmit(editedSentence);
  }, [canSubmit, editedSentence, onSubmit]);

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`flex flex-col items-center justify-center min-h-screen px-6 py-12 ${isTimeCritical && !isCatastrophic ? 'screen-shake' : ''} ${isCatastrophic ? 'screen-shake-violent' : ''}`}>
      {/* Catastrophic red vignette */}
      {isCatastrophic && (
        <div className="fixed inset-0 pointer-events-none z-40 catastrophic-vignette" />
      )}

      {/* Critical red vignette (softer) */}
      {isTimeCritical && !isCatastrophic && (
        <div className="fixed inset-0 pointer-events-none z-40 critical-vignette" />
      )}

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 md:p-6 flex flex-col md:flex-row justify-between items-center z-50 gap-4 md:gap-0">
        {/* Title */}
        <div className="animate-fade-in">
          <h1 className={`text-[9px] md:text-xs tracking-[0.3em] md:tracking-[0.4em] uppercase border px-2 py-1 md:px-3 md:py-1.5 rounded-full backdrop-blur-sm transition-colors duration-300 ${isCatastrophic ? 'text-primary border-primary/30 bg-primary/10 animate-pulse' : 'text-muted-foreground/50 border-white/5 bg-white/5'
            }`}>
            The One Turn
          </h1>
        </div>

        {/* Modern Observer Badge */}
        <div className="animate-fade-in flex items-center gap-4 scale-90 md:scale-100 origin-right">
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md border border-white/10 px-3 py-1.5 md:px-4 md:py-2 rounded-full shadow-2xl">
            <div className="relative flex h-2 w-2">
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </div>
            <span className="text-[10px] md:text-xs font-medium tracking-wider text-white/90">
              {observers} <span className="text-white/40 ml-1 uppercase text-[8px] md:text-[10px]">Live</span>
            </span>
          </div>
        </div>
      </div>

      {/* Timer - floating below */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 animate-fade-in z-40">
        <span className={`text-2xl font-mono tracking-wider transition-all duration-300 ${isCatastrophic
          ? 'timer-catastrophic text-4xl'
          : isTimeCritical
            ? 'timer-critical'
            : 'text-bone-dim'
          }`}>
          {formatTime(timeRemaining)}
        </span>
      </div>

      {/* Edit area - center */}
      <div className="max-w-3xl w-full animate-slide-up">
        <div className={`relative transition-all duration-300 ${isTimeCritical ? 'edit-glow' : ''}`}>
          <textarea
            value={editedSentence}
            onChange={(e) => setEditedSentence(e.target.value)}
            className="w-full bg-transparent text-2xl md:text-3xl lg:text-4xl leading-relaxed tracking-wide font-light text-center resize-none border-none outline-none focus:ring-0 min-h-[200px] placeholder:text-muted-foreground/30"
            style={{ caretColor: 'hsl(var(--blood))' }}
            autoFocus
            disabled={submitting}
            placeholder="Type your change..."
          />

          {/* Underline effect */}
          <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-px transition-all duration-300 ${isCatastrophic
            ? 'w-48 bg-gradient-to-r from-transparent via-primary to-transparent'
            : 'w-24 bg-gradient-to-r from-transparent via-primary/50 to-transparent'
            }`} />
        </div>
      </div>

      {/* Controls - bottom */}
      <div className="absolute bottom-12 left-0 right-0 flex flex-col items-center gap-6 animate-fade-in animation-delay-200">
        {/* Character counter */}
        <div className="flex items-center gap-4 text-xs tracking-widest uppercase">
          <span className="text-muted-foreground">
            {charDelta} characters changed
          </span>
        </div>

        {/* Submit button */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="btn-submit px-12 py-4 text-sm tracking-[0.3em] uppercase font-medium text-primary-foreground"
        >
          {submitting ? 'Submitting...' : 'Submit'}
        </button>

        {/* Warning */}
        <p className="text-muted-foreground text-xs tracking-widest text-center max-w-md opacity-40">
          Your words will remain, but your name will fade.
        </p>
      </div>
    </div>
  );
}
