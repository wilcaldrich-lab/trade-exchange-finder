-- Campaign tags for pageviews (for example utm_source=badge from the listed-on badge).
-- A separate table, so the existing pageviews unique key (path, referrer, day) is unchanged.
-- The app still records pageviews if this table does not exist yet.
CREATE TABLE IF NOT EXISTS pageview_campaigns (
  id BIGSERIAL PRIMARY KEY,
  path TEXT NOT NULL,
  referrer TEXT NOT NULL DEFAULT '',
  utm_source TEXT NOT NULL DEFAULT '',
  utm_campaign TEXT NOT NULL DEFAULT '',
  day DATE NOT NULL DEFAULT CURRENT_DATE,
  count INTEGER NOT NULL DEFAULT 1,
  UNIQUE (path, referrer, utm_source, utm_campaign, day)
);

CREATE INDEX IF NOT EXISTS pageview_campaigns_day_idx ON pageview_campaigns (day);
CREATE INDEX IF NOT EXISTS pageview_campaigns_source_idx ON pageview_campaigns (utm_source);
