-- When the last confirmation email went out for an unconfirmed signup.
-- /api/signup uses it as a cross-instance cooldown so one address cannot be
-- sent repeated confirmation mail (email bombing through the signup form).
-- Nullable and additive: existing rows are unchanged.

ALTER TABLE signups ADD COLUMN IF NOT EXISTS confirm_sent_at TIMESTAMPTZ;

INSERT INTO schema_migrations (id)
VALUES ('007_signup_confirm_cooldown')
ON CONFLICT (id) DO NOTHING;
