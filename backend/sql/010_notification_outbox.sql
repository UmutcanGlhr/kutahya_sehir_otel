CREATE TABLE IF NOT EXISTS notification_jobs (
  id BIGSERIAL PRIMARY KEY,
  booking_id BIGINT,
  event_type VARCHAR(20) NOT NULL CHECK (event_type IN ('pending','confirmed','cancelled')),
  channel VARCHAR(10) NOT NULL CHECK (channel IN ('email','sms')),
  recipient_type VARCHAR(20) NOT NULL CHECK (recipient_type IN ('hotel','customer')),
  recipient_address TEXT NOT NULL,
  payload JSONB NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','sent','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 6,
  next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  provider_message_id TEXT,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sent_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_notification_jobs_pending
ON notification_jobs (status, next_attempt_at);

CREATE INDEX IF NOT EXISTS idx_notification_jobs_booking
ON notification_jobs (booking_id, created_at DESC);
