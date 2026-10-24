-- Logged sets for a client's workout day. Personal bests are derived from these
-- rows, matched on a normalized exercise name so plan edits do not orphan history.
CREATE TABLE workout_set_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,
  exercise_key TEXT NOT NULL,
  set_number INTEGER NOT NULL CHECK (set_number >= 1),
  weight NUMERIC,
  reps INTEGER,
  performed_on DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CHECK (weight IS NOT NULL OR reps IS NOT NULL),
  CHECK (weight IS NULL OR weight >= 0),
  CHECK (reps IS NULL OR reps >= 0)
);

CREATE INDEX idx_workout_set_logs_user_exercise_date
  ON workout_set_logs (user_id, exercise_key, performed_on);

COMMENT ON TABLE workout_set_logs IS
  'Weight and reps a client performed. One row per set. Replaced for a user and date when that day is submitted again.';
COMMENT ON COLUMN workout_set_logs.exercise_key IS
  'Trimmed, lowercased exercise name. History stays attached when the plan row id changes.';

ALTER TABLE workout_set_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own set logs"
  ON workout_set_logs
  FOR ALL
  USING (
    user_id IN (SELECT id FROM users WHERE auth_id::text = auth.uid()::text)
  )
  WITH CHECK (
    user_id IN (SELECT id FROM users WHERE auth_id::text = auth.uid()::text)
  );
