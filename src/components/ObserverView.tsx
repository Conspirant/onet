import { Eye } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { ShareButton } from './ShareButton';
import { QuoteDisplay } from './QuoteDisplay';

interface ObserverViewProps {
  sentence: string;
  observers: number;
  isLocked: boolean;
}

export function ObserverView({ sentence, observers, isLocked }: ObserverViewProps) {
  const [displayedSentence, setDisplayedSentence] = useState(sentence);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayedObservers, setDisplayedObservers] = useState(observers);

  // ... (keeping state logic same) ...
  const prevSentenceRef = useRef(sentence);
  const prevObserversRef = useRef(observers);

  // Handle sentence change with dissolve effect
  useEffect(() => {
    if (prevSentenceRef.current !== sentence && prevSentenceRef.current !== '') {
      setIsTransitioning(true);

      // Dissolve out
      setTimeout(() => {
        setDisplayedSentence(sentence);
        // Reform
        setTimeout(() => {
          setIsTransitioning(false);
        }, 600);
      }, 600);
    } else {
      setDisplayedSentence(sentence);
    }

    prevSentenceRef.current = sentence;
  }, [sentence]);

  // Handle observer count change with smooth transition
  useEffect(() => {
    if (prevObserversRef.current !== observers) {
      const start = prevObserversRef.current;
      const end = observers;
      const duration = 500;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const current = Math.round(start + (end - start) * progress);
        setDisplayedObservers(current);

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }

    prevObserversRef.current = observers;
  }, [observers]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12 relative overflow-hidden">

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 md:p-6 flex flex-col md:flex-row justify-between items-center z-50 gap-4 md:gap-0">
        {/* Title */}
        <div className="animate-fade-in opacity-0">
          <h1 className="text-[9px] md:text-xs tracking-[0.3em] md:tracking-[0.4em] uppercase text-muted-foreground/50 border border-white/5 px-2 py-1 md:px-3 md:py-1.5 rounded-full bg-white/5 backdrop-blur-sm">
            The One Turn
          </h1>
        </div>

        <div className="flex items-center gap-3 md:gap-4 scale-90 md:scale-100 origin-right">
          {/* Modern Observer Badge */}
          <div className="animate-fade-in opacity-0 flex items-center gap-2 bg-black/40 backdrop-blur-md border border-white/10 px-3 py-1.5 md:px-4 md:py-2 rounded-full shadow-2xl">
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </div>
            <span className="text-[10px] md:text-xs font-medium tracking-wider text-white/90">
              {displayedObservers} <span className="text-white/40 ml-1 uppercase text-[8px] md:text-[10px]">People Watching</span>
            </span>
          </div>

          <div className="animate-fade-in opacity-0 animation-delay-200">
            <ShareButton />
          </div>
        </div>
      </div>

      {/* The sentence - center */}
      <div className="max-w-3xl w-full text-center">
        <p className={`text-2xl md:text-3xl lg:text-4xl leading-relaxed tracking-wide font-light opacity-0 animate-fade-in animation-delay-200 transition-all duration-600 ${isTransitioning ? 'sentence-dissolve' : 'sentence-breathing'
          }`}>
          {displayedSentence.split('').map((char, i) => (
            <span
              key={`${i}-${char}`}
              className={`inline-block transition-all ${isTransitioning ? 'char-dissolve' : 'char-stable'}`}
              style={{
                transitionDelay: isTransitioning ? `${Math.random() * 300}ms` : '0ms',
                animationDelay: `${Math.random() * 200}ms`
              }}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </p>
      </div>

      {/* Status message - bottom */}
      <QuoteDisplay />


    </div>
  );
}
