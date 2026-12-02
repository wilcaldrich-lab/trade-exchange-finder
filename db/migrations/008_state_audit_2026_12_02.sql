-- State and city audit on 2026-12-02. Idempotent.
-- Atlantic Barter: its own site publishes a Wilmington, DE mailing address.
-- Trade Network: its own August 2025 post says it left the Lansing office; the
-- published mailing address is Grand Rapids, MI.
-- CTX Club: listed in the NATE directory; added from public directory info only.

UPDATE entries SET city = 'Wilmington', last_checked = DATE '2026-12-02', updated_at = now()
WHERE slug = 'atlantic-barter' AND city IS DISTINCT FROM 'Wilmington';

UPDATE entries SET
  city = 'Grand Rapids',
  description = description || ' Its August 2025 post says it moved out of its Lansing office in June 2025 and now uses a Grand Rapids mailing address; its Lansing phone number is still published.',
  source_urls = source_urls || ARRAY['https://www.tradenetwork.org/post/more-than-just-a-building']::text[],
  last_checked = DATE '2026-12-02',
  updated_at = now()
WHERE slug = 'trade-network' AND city IS DISTINCT FROM 'Grand Rapids';

INSERT INTO entries (
  name, slug, website, city, state_region, country, phone, email, networks, description,
  cash_fee_percent, monthly_dues, annual_dues, joining_fee, fees_notes, approx_member_count,
  member_count_notes, year_founded, source_urls, website_http_status, last_checked
) VALUES (
  'CTX Club (California Trade Exchange)',
  'ctx-club',
  NULL,
  'Glendale',
  'CA',
  'US',
  '(323) 590-0437',
  'info@ctxclub.com',
  ARRAY['NATE']::text[],
  'CTX Club, short for California Trade Exchange, is a Glendale, California trade exchange founded by Jacques Skuteeki. The NATE directory lists it as a member since 2017 at 201 N. Brand Blvd., Suite 200, and the owner''s AskTheBarterExpert site publishes the same address. Members trade products and services for credits instead of cash. Its own website (ctxclub.com) could not be reached when checked on 2026-12-02, so no website link is shown.',
  NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
  ARRAY['https://natebarter.com/directory/', 'http://askthebarterexpert.com/about-the-barter-expert']::text[],
  NULL,
  DATE '2026-12-02'
)
ON CONFLICT (slug) DO NOTHING;
