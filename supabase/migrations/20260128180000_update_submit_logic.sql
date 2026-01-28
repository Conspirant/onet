-- Revised submit_edit function to handle "Pass" vs "Submit" logic

CREATE OR REPLACE FUNCTION public.submit_edit(p_token UUID, p_new_sentence TEXT)
RETURNS TABLE(success BOOLEAN, message TEXT) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_token UUID;
  v_locked_until TIMESTAMPTZ;
  v_current_sentence TEXT;
  v_char_delta INTEGER;
  v_now TIMESTAMPTZ := now();
  v_is_pass BOOLEAN;
BEGIN
  -- Lock and validate
  SELECT gs.editor_token, gs.locked_until, gs.current_sentence
  INTO v_current_token, v_locked_until, v_current_sentence
  FROM global_state gs
  WHERE gs.id = 1
  FOR UPDATE;
  
  -- Validate token
  IF v_current_token IS NULL OR v_current_token != p_token THEN
    RETURN QUERY SELECT false AS success, 'Invalid token'::TEXT AS message;
    RETURN;
  END IF;
  
  -- Check if time expired
  IF v_locked_until < v_now THEN
    -- Clear the lock
    UPDATE global_state SET editor_token = NULL, locked_until = NULL WHERE id = 1;
    RETURN QUERY SELECT false AS success, 'Time expired'::TEXT AS message;
    RETURN;
  END IF;

  -- Determine if this is a "Pass" (no change) or a "Submit" (change)
  v_is_pass := (p_new_sentence = v_current_sentence);
  
  IF v_is_pass THEN
    -- PASS LOGIC: Release lock immediately
    UPDATE global_state SET
      editor_token = NULL,
      locked_until = NULL, -- Unlock immediately so others can claim
      updated_at = v_now
    WHERE id = 1;
    
    RETURN QUERY SELECT true AS success, 'Passed turn'::TEXT AS message;
  ELSE
    -- SUBMIT LOGIC: Validate changes
    
    -- Validate not empty
    IF TRIM(p_new_sentence) = '' THEN
      RETURN QUERY SELECT false AS success, 'Cannot submit empty sentence'::TEXT AS message;
      RETURN;
    END IF;
    
    -- Simplified check: max 20 characters diff
    IF ABS(LENGTH(p_new_sentence) - LENGTH(v_current_sentence)) > 20 THEN
      RETURN QUERY SELECT false AS success, 'Too many changes (max 20 characters)'::TEXT AS message;
      RETURN;
    END IF;
    
    -- Apply the change and COOLDOWN
    -- Lock for 10 seconds (or desired persistence time) where no one can edit
    UPDATE global_state SET
      current_sentence = p_new_sentence,
      editor_token = NULL,
      locked_until = v_now + interval '10 seconds', -- KEY CHANGE: Lock for 10s cooldown
      updated_at = v_now
    WHERE id = 1;
    
    RETURN QUERY SELECT true AS success, 'Change applied'::TEXT AS message;
  END IF;
END;
$$;
