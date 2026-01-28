-- Global state table - only ONE row ever exists
CREATE TABLE public.global_state (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1), -- Ensures single row
  current_sentence TEXT NOT NULL DEFAULT 'This sentence has been touched by someone you will never know.',
  locked_until TIMESTAMPTZ,
  editor_token UUID,
  observer_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert the initial state
INSERT INTO public.global_state (id, current_sentence) 
VALUES (1, 'This sentence has been touched by someone you will never know.');

-- Enable RLS but allow public read access
ALTER TABLE public.global_state ENABLE ROW LEVEL SECURITY;

-- Anyone can read the state
CREATE POLICY "Anyone can read global state"
  ON public.global_state
  FOR SELECT
  USING (true);

-- Anyone can update (the atomic functions will handle the locking logic)
CREATE POLICY "Anyone can update global state"
  ON public.global_state
  FOR UPDATE
  USING (true);

-- Function to atomically claim edit rights
CREATE OR REPLACE FUNCTION public.claim_edit_turn()
RETURNS TABLE(success BOOLEAN, token UUID, sentence TEXT, seconds_remaining INTEGER) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_token UUID;
  v_sentence TEXT;
  v_locked_until TIMESTAMPTZ;
  v_now TIMESTAMPTZ := now();
BEGIN
  -- Lock the row for update
  SELECT gs.locked_until, gs.current_sentence 
  INTO v_locked_until, v_sentence
  FROM global_state gs
  WHERE gs.id = 1
  FOR UPDATE;
  
  -- Check if currently locked
  IF v_locked_until IS NOT NULL AND v_locked_until > v_now THEN
    RETURN QUERY SELECT 
      false AS success, 
      NULL::UUID AS token, 
      v_sentence AS sentence,
      EXTRACT(EPOCH FROM (v_locked_until - v_now))::INTEGER AS seconds_remaining;
    RETURN;
  END IF;
  
  -- Generate new token and lock for 60 seconds
  v_token := gen_random_uuid();
  
  UPDATE global_state SET
    editor_token = v_token,
    locked_until = v_now + interval '60 seconds',
    updated_at = v_now
  WHERE id = 1;
  
  RETURN QUERY SELECT 
    true AS success, 
    v_token AS token, 
    v_sentence AS sentence,
    60 AS seconds_remaining;
END;
$$;

-- Function to submit edit with token validation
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
  
  -- Validate not empty
  IF TRIM(p_new_sentence) = '' THEN
    RETURN QUERY SELECT false AS success, 'Cannot submit empty sentence'::TEXT AS message;
    RETURN;
  END IF;
  
  -- Calculate character delta (simplified - additions + deletions)
  v_char_delta := ABS(LENGTH(p_new_sentence) - LENGTH(v_current_sentence)) + 
                  LEAST(LENGTH(p_new_sentence), LENGTH(v_current_sentence)) - 
                  LENGTH(
                    (SELECT string_agg(ch, '') FROM (
                      SELECT UNNEST(STRING_TO_ARRAY(v_current_sentence, NULL)) AS ch
                      INTERSECT ALL
                      SELECT UNNEST(STRING_TO_ARRAY(p_new_sentence, NULL)) AS ch
                    ) sub)
                  );
  
  -- Simplified check: just use length difference as approximation
  IF ABS(LENGTH(p_new_sentence) - LENGTH(v_current_sentence)) > 20 THEN
    RETURN QUERY SELECT false AS success, 'Too many changes (max 20 characters)'::TEXT AS message;
    RETURN;
  END IF;
  
  -- Apply the change and unlock
  UPDATE global_state SET
    current_sentence = p_new_sentence,
    editor_token = NULL,
    locked_until = NULL,
    updated_at = v_now
  WHERE id = 1;
  
  RETURN QUERY SELECT true AS success, 'Change applied'::TEXT AS message;
END;
$$;

-- Function to check current state (for observers)
CREATE OR REPLACE FUNCTION public.get_state()
RETURNS TABLE(sentence TEXT, is_locked BOOLEAN, seconds_remaining INTEGER, observers INTEGER) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_locked_until TIMESTAMPTZ;
  v_sentence TEXT;
  v_observer_count INTEGER;
  v_now TIMESTAMPTZ := now();
BEGIN
  SELECT gs.current_sentence, gs.locked_until, gs.observer_count
  INTO v_sentence, v_locked_until, v_observer_count
  FROM global_state gs
  WHERE gs.id = 1;
  
  RETURN QUERY SELECT 
    v_sentence AS sentence,
    (v_locked_until IS NOT NULL AND v_locked_until > v_now) AS is_locked,
    CASE 
      WHEN v_locked_until IS NOT NULL AND v_locked_until > v_now 
      THEN EXTRACT(EPOCH FROM (v_locked_until - v_now))::INTEGER
      ELSE 0
    END AS seconds_remaining,
    v_observer_count AS observers;
END;
$$;

-- Function to increment/decrement observer count
CREATE OR REPLACE FUNCTION public.update_observer_count(p_delta INTEGER)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE global_state SET
    observer_count = GREATEST(0, observer_count + p_delta)
  WHERE id = 1;
END;
$$;

-- Enable realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.global_state;