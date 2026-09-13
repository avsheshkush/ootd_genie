-- Step 1: Add columns to clothes table
ALTER TABLE public.clothes
ADD COLUMN IF NOT EXISTS wear_count INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_worn TIMESTAMP WITH TIME ZONE;

-- Step 2: Create index for fast sorting
CREATE INDEX IF NOT EXISTS idx_clothes_wear_count
ON public.clothes(wear_count DESC);

-- Step 3: Create atomic and idempotent wear logging RPC function
CREATE OR REPLACE FUNCTION public.log_clothing_wear(
  p_user_id UUID,
  p_clothing_item_ids UUID[]
)
RETURNS SETOF public.clothes
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verify that every requested item belongs to this user.
  -- This ensures ownership validation is strict (all-or-nothing).
  IF (
    SELECT COUNT(*)
    FROM public.clothes
    WHERE id = ANY(p_clothing_item_ids)
      AND user_id = p_user_id
  ) <> (
    SELECT COUNT(DISTINCT id)
    FROM unnest(p_clothing_item_ids) AS requested(id)
  ) THEN
    RAISE EXCEPTION 'One or more clothing items are invalid or do not belong to the user';
  END IF;

  -- Update clothes: Increment wear_count only once per calendar day based on last_worn
  RETURN QUERY
  UPDATE public.clothes
  SET
    wear_count = CASE
      WHEN last_worn IS NULL
        OR last_worn::date <> CURRENT_DATE
      THEN wear_count + 1
      ELSE wear_count
    END,
    last_worn = CASE
      WHEN last_worn IS NULL
        OR last_worn::date <> CURRENT_DATE
      THEN NOW()
      ELSE last_worn
    END
  WHERE user_id = p_user_id
    AND id = ANY(p_clothing_item_ids)
  RETURNING *;
END;
$$;
