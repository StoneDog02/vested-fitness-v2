-- Push notification tokens for the native (iOS/Android) app.
-- One row per installed device. A user can have several devices; a token
-- belongs to exactly one user (re-registering on a shared phone moves it).
CREATE TABLE device_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expo_push_token TEXT NOT NULL UNIQUE,
  platform TEXT NOT NULL CHECK (platform IN ('ios', 'android')),
  device_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_device_tokens_user ON device_tokens (user_id);

COMMENT ON TABLE device_tokens IS
  'Expo push tokens for the mobile app, one per installed device. Written only by the API (service role).';

-- Locked down on purpose: tokens are only read/written server-side through the
-- API, which checks who the caller is. With RLS on and no policies, the
-- anon/authenticated roles cannot touch this table directly.
ALTER TABLE device_tokens ENABLE ROW LEVEL SECURITY;
