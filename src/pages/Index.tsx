import { useState, useEffect } from 'react';
import { useGlobalState } from '@/hooks/useGlobalState';
import { ObserverView } from '@/components/ObserverView';
import { EditorView } from '@/components/EditorView';
import { VoidFlash } from '@/components/VoidFlash';
import { LoadingView } from '@/components/LoadingView';
import { TurnChoiceOverlay } from '@/components/TurnChoiceOverlay';
import { HelpCircle, ShieldAlert } from 'lucide-react';
import { TutorialModal } from '@/components/TutorialModal';
import { DisclaimerModal } from '@/components/DisclaimerModal';
import { CartoonArrow } from '@/components/CartoonArrow';

const Index = () => {
  const {
    state,
    editorState,
    loading,
    submitting,
    showVoidFlash,
    submitEdit,
  } = useGlobalState();

  const [hasChosenAction, setHasChosenAction] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  // Check for first visit
  useEffect(() => {
    const hasSeenDisclaimer = localStorage.getItem('hasSeenDisclaimer');
    if (!hasSeenDisclaimer) {
      // Short delay to let the app load visually first
      setTimeout(() => setShowDisclaimer(true), 1000);
    }
  }, []);

  const handleDisclaimerClose = () => {
    setShowDisclaimer(false);
    localStorage.setItem('hasSeenDisclaimer', 'true');
  };

  // Reset choice when editor state is lost
  useEffect(() => {
    if (!editorState.isEditor) {
      setHasChosenAction(false);
    }
  }, [editorState.isEditor]);

  const handleWrite = () => {
    setHasChosenAction(true);
  };

  const handlePass = async () => {
    await submitEdit(editorState.originalSentence);
    setHasChosenAction(false);
  };

  if (loading) {
    return <LoadingView />;
  }

  return (
    <>
      <VoidFlash active={showVoidFlash} />

      {/* Tutorial Controls - Always visible */}
      <div className="fixed bottom-6 right-6 z-50 animate-fade-in animation-delay-600 flex flex-col gap-3 items-end">

        {/* Rules Toggle */}
        <button
          onClick={() => setShowDisclaimer(true)}
          className="p-3 rounded-full bg-white/5 border border-white/10 text-white/30 hover:text-red-400 hover:bg-white/10 hover:border-red-500/30 transition-all duration-300 scale-90"
        >
          <ShieldAlert size={18} strokeWidth={1.5} />
        </button>

        <div className="relative group">
          <button
            onClick={() => setShowTutorial(true)}
            className="p-3 rounded-full bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10 transition-all duration-300"
          >
            <HelpCircle size={20} strokeWidth={1.5} />
          </button>

          {/* Cartoon Arrow pointing to help */}
          <div className="absolute bottom-14 right-2 w-20 h-20 text-emerald-400/80 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 md:opacity-100">
            <CartoonArrow className="animate-pulse" />
            <span className="absolute -top-2 left-0 text-[10px] tracking-widest uppercase text-emerald-400 hidden md:block">Tutorial</span>
          </div>
        </div>
      </div>

      <TutorialModal isOpen={showTutorial} onClose={() => setShowTutorial(false)} />
      <DisclaimerModal isOpen={showDisclaimer} onClose={handleDisclaimerClose} />

      {editorState.isEditor ? (
        <>
          {!hasChosenAction && (
            <TurnChoiceOverlay onWrite={handleWrite} onPass={handlePass} />
          )}

          <EditorView
            sentence={state.sentence}
            originalSentence={editorState.originalSentence}
            timeRemaining={editorState.timeRemaining}
            observers={state.observers}
            onSubmit={submitEdit}
            submitting={submitting}
          />
        </>
      ) : (
        <ObserverView
          sentence={state.sentence}
          observers={state.observers}
          isLocked={state.isLocked}
        />
      )}
    </>
  );
};

export default Index;
