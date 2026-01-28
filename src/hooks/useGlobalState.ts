import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface GlobalState {
  sentence: string;
  isLocked: boolean;
  secondsRemaining: number;
  observers: number;
}

interface EditorState {
  isEditor: boolean;
  token: string | null;
  timeRemaining: number;
  originalSentence: string;
}

export function useGlobalState() {
  const [state, setState] = useState<GlobalState>({
    sentence: '',
    isLocked: false,
    secondsRemaining: 0,
    observers: 0,
  });
  const [editorState, setEditorState] = useState<EditorState>({
    isEditor: false,
    token: null,
    timeRemaining: 0,
    originalSentence: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showVoidFlash, setShowVoidFlash] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const hasClaimedRef = useRef(false);

  // Fetch initial state and try to claim edit turn
  const initialize = useCallback(async () => {
    try {
      // First, increment observer count
      await supabase.rpc('update_observer_count', { p_delta: 1 });

      // Try to claim edit turn
      const { data: claimData, error: claimError } = await supabase.rpc('claim_edit_turn');
      
      if (claimError) {
        console.error('Error claiming turn:', claimError);
        // Fall back to observer mode
        const { data: stateData } = await supabase.rpc('get_state');
        if (stateData && stateData[0]) {
          setState({
            sentence: stateData[0].sentence,
            isLocked: stateData[0].is_locked,
            secondsRemaining: stateData[0].seconds_remaining,
            observers: stateData[0].observers,
          });
        }
        setLoading(false);
        return;
      }

      if (claimData && claimData[0]) {
        const result = claimData[0];
        
        if (result.success && result.token) {
          // We got the edit turn!
          hasClaimedRef.current = true;
          setEditorState({
            isEditor: true,
            token: result.token,
            timeRemaining: result.seconds_remaining,
            originalSentence: result.sentence,
          });
          setState(prev => ({
            ...prev,
            sentence: result.sentence,
            isLocked: true,
          }));
        } else {
          // Someone else has it
          setState({
            sentence: result.sentence,
            isLocked: true,
            secondsRemaining: result.seconds_remaining,
            observers: 0,
          });
          
          // Fetch observer count separately
          const { data: stateData } = await supabase.rpc('get_state');
          if (stateData && stateData[0]) {
            setState(prev => ({
              ...prev,
              observers: stateData[0].observers,
            }));
          }
        }
      }
    } catch (err) {
      console.error('Initialize error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Countdown timer for editor
  useEffect(() => {
    if (editorState.isEditor && editorState.timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setEditorState(prev => {
          const newTime = prev.timeRemaining - 1;
          if (newTime <= 0) {
            // Time's up - revert to observer
            if (timerRef.current) clearInterval(timerRef.current);
            return {
              ...prev,
              isEditor: false,
              token: null,
              timeRemaining: 0,
            };
          }
          return { ...prev, timeRemaining: newTime };
        });
      }, 1000);

      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [editorState.isEditor, editorState.token]);

  // Real-time subscription for state changes
  useEffect(() => {
    const channel = supabase
      .channel('global_state_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'global_state',
        },
        async (payload) => {
          // Don't update if we're the editor
          if (editorState.isEditor) return;
          
          const newData = payload.new as any;
          if (newData) {
            setState(prev => ({
              ...prev,
              sentence: newData.current_sentence || prev.sentence,
              observers: newData.observer_count || prev.observers,
              isLocked: newData.locked_until ? new Date(newData.locked_until) > new Date() : false,
            }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [editorState.isEditor]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Decrement observer count
      supabase.rpc('update_observer_count', { p_delta: -1 });
    };
  }, []);

  // Initialize on mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  // Poll for state updates when in observer mode
  useEffect(() => {
    if (editorState.isEditor || loading) return;

    const pollInterval = setInterval(async () => {
      const { data } = await supabase.rpc('get_state');
      if (data && data[0]) {
        setState({
          sentence: data[0].sentence,
          isLocked: data[0].is_locked,
          secondsRemaining: data[0].seconds_remaining,
          observers: data[0].observers,
        });
        
        // If unlocked and we haven't claimed, try to claim
        if (!data[0].is_locked && !hasClaimedRef.current) {
          const { data: claimData } = await supabase.rpc('claim_edit_turn');
          if (claimData && claimData[0] && claimData[0].success) {
            hasClaimedRef.current = true;
            setEditorState({
              isEditor: true,
              token: claimData[0].token,
              timeRemaining: claimData[0].seconds_remaining,
              originalSentence: claimData[0].sentence,
            });
          }
        }
      }
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [editorState.isEditor, loading]);

  // Submit edit
  const submitEdit = useCallback(async (newSentence: string) => {
    if (!editorState.token) return false;

    setSubmitting(true);
    setShowVoidFlash(true);

    // Brief void moment
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      const { data, error } = await supabase.rpc('submit_edit', {
        p_token: editorState.token,
        p_new_sentence: newSentence,
      });

      if (error) {
        console.error('Submit error:', error);
        setShowVoidFlash(false);
        setSubmitting(false);
        return false;
      }

      if (data && data[0] && data[0].success) {
        // Success - transition to observer
        setState(prev => ({
          ...prev,
          sentence: newSentence,
          isLocked: false,
        }));
        setEditorState({
          isEditor: false,
          token: null,
          timeRemaining: 0,
          originalSentence: '',
        });

        // Let void flash complete
        setTimeout(() => {
          setShowVoidFlash(false);
          setSubmitting(false);
        }, 700);

        return true;
      } else {
        console.error('Submit failed:', data?.[0]?.message);
        setShowVoidFlash(false);
        setSubmitting(false);
        return false;
      }
    } catch (err) {
      console.error('Submit error:', err);
      setShowVoidFlash(false);
      setSubmitting(false);
      return false;
    }
  }, [editorState.token]);

  return {
    state,
    editorState,
    loading,
    submitting,
    showVoidFlash,
    submitEdit,
  };
}
