-- ============================================================
-- EchoBox — Supabase Database Setup
-- Run each section in the Supabase SQL Editor in order.
-- ============================================================


-- ── STEP 1: Create the feedback table ──────────────────────

CREATE TABLE IF NOT EXISTS public.feedback (
  id          bigserial PRIMARY KEY,
  message     text        NOT NULL,
  category    text        NOT NULL,
  is_reviewed boolean     NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);


-- ── STEP 2: Enable Row Level Security ──────────────────────

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;


-- ── STEP 3: RLS Policies ───────────────────────────────────

-- Anyone (anon or authenticated) can INSERT feedback
-- No auth check — submissions are anonymous
CREATE POLICY "Allow anonymous insert"
  ON public.feedback
  FOR INSERT
  WITH CHECK (true);


-- Only authenticated users (the admin) can SELECT all rows
CREATE POLICY "Allow authenticated select"
  ON public.feedback
  FOR SELECT
  USING (auth.role() = 'authenticated');


-- Only authenticated users can UPDATE (mark as reviewed)
CREATE POLICY "Allow authenticated update"
  ON public.feedback
  FOR UPDATE
  USING (auth.role() = 'authenticated');


-- Only authenticated users can DELETE rows
CREATE POLICY "Allow authenticated delete"
  ON public.feedback
  FOR DELETE
  USING (auth.role() = 'authenticated');


-- ── STEP 4: Enable Realtime ─────────────────────────────────

ALTER PUBLICATION supabase_realtime ADD TABLE public.feedback;


-- ── STEP 5: Verify policies ─────────────────────────────────
-- Run this to confirm all 4 policies were created:

SELECT tablename, polname, polcmd
FROM pg_policies
WHERE tablename = 'feedback';

-- Expected output: 4 rows
--   feedback | Allow anonymous insert      | INSERT
--   feedback | Allow authenticated select  | SELECT
--   feedback | Allow authenticated update  | UPDATE
--   feedback | Allow authenticated delete  | DELETE
