-- Add 3 exchanges checked on 2026-12-07: Ozone (NZ), B2B Barter (AU), Corporate Barter (IN).
-- Idempotent. Inserts by slug and does not update an existing row.
-- Apply with npm run db:migrate (also runs once on server startup).
--
-- Values are copied from data/exchanges.json. monthly_dues, annual_dues, and
-- joining_fee are text. Currency and waiver language stays in fees_notes.
-- Fields that are not columns are not inserted.

INSERT INTO entries (
  name, slug, website, city, state_region, country, phone, email, networks, description,
  cash_fee_percent, monthly_dues, annual_dues, joining_fee, fees_notes, approx_member_count,
  member_count_notes, year_founded, source_urls, website_http_status, last_checked
) VALUES (
  'Ozone',
  'ozone-nz',
  'https://ozone.net.nz/',
  'Auckland',
  'Auckland',
  'NZ',
  '0800 469 663',
  'admin@ozone.net.nz',
  '{}'::text[],
  'Ozone is a New Zealand business-to-business trade exchange and online marketplace. Its homepage says it has helped New Zealand businesses since 2007, and that members buy and sell products and services using Ozone Dollars, New Zealand dollars, or an agreed mix of both. Credits earned from a sale can be spent with any other participating member, not only the business that bought. The terms page names Ozone International Limited as a third-party record keeper of member trades and says members sell at their normal retail price with a minimum 50% Ozone component unless Ozone approves otherwise. The site has a member marketplace with current offers and a posted-office address of PO Box 84 145, Westgate, Auckland. It is distinct from Bartercard New Zealand.',
  NULL,
  'NZ$29.95 + GST (NZ$34.44 incl. GST) per month, Premium membership',
  NULL,
  NULL,
  'The Pricing page lists a Premium membership at NZ$29.95 + GST per month (NZ$34.44 incl. GST), a 5% cash transaction fee plus a 1% Ozone trade fee for purchasers, and a 1% Ozone trade fee for sellers. The Terms and Conditions page gives different figures: a free membership tier, and for Premium a refundable NZ$195 joining fee, NZ$29 monthly, a 3% cash transaction fee and a 1% Ozone currency fee, all GST inclusive. Ask Ozone which schedule applies. Because the two pages disagree and the cash fee applies to purchasers only, no single cash fee percentage is shown.',
  NULL,
  'No member count was published on the pages checked.',
  2007,
  ARRAY['https://ozone.net.nz/', 'https://ozone.net.nz/pricing', 'https://ozone.net.nz/contact-us', 'https://ozone.net.nz/terms-and-conditions']::text[],
  200,
  DATE '2026-12-07'
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO entries (
  name, slug, website, city, state_region, country, phone, email, networks, description,
  cash_fee_percent, monthly_dues, annual_dues, joining_fee, fees_notes, approx_member_count,
  member_count_notes, year_founded, source_urls, website_http_status, last_checked
) VALUES (
  'B2B Barter',
  'b2b-barter',
  'https://b2bbarter.com.au/',
  'Palmwoods',
  'Queensland',
  'AU',
  '07 5443 7640',
  'info@b2bbarter.trade',
  '{}'::text[],
  'B2B Barter (B2B Barter Pty Ltd, ABN 21 610 457 175) is an Australian business trade exchange based in Palmwoods on the Sunshine Coast, Queensland. The site offers two membership types: Flexi Card members accept at least 50% trade, with an overdraft of up to $50,000, and Gold Card members accept 100% trade on most sales, with an overdraft of up to $100,000. Property sales typically involve about 20% trade. The site says members of other exchanges can move their balances over, and it runs a member directory and trade store. It is distinct from Bartercard Australia.',
  NULL,
  '$11 (Gold Card) or $16.50 (Flexi Card) per month',
  NULL,
  '$330 one-off, including GST (described as lifetime membership)',
  'The site says fees are charged one way, on purchases only: 5.5% for Flexi Card members and 5.0% for Gold Card members, with 0% on sales. Because the rate depends on the plan, no single cash fee percentage is shown. The site does not say whether the purchase fee is paid in cash or in trade dollars, so ask B2B Barter before you join.',
  NULL,
  'No member count was published on the pages checked.',
  NULL,
  ARRAY['https://b2bbarter.com.au/', 'https://b2bbarter.com.au/contact-us/', 'https://b2bbarter.com.au/membership-options/', 'https://b2bbarter.com.au/lower-fees/', 'https://b2bbarter.com.au/faqs/']::text[],
  200,
  DATE '2026-12-07'
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO entries (
  name, slug, website, city, state_region, country, phone, email, networks, description,
  cash_fee_percent, monthly_dues, annual_dues, joining_fee, fees_notes, approx_member_count,
  member_count_notes, year_founded, source_urls, website_http_status, last_checked
) VALUES (
  'Corporate Barter (Cconnect Direct Media LLP)',
  'corporate-barter',
  'https://corporatebarter.in/',
  'New Delhi',
  'Delhi',
  'IN',
  '+91-892-961-1711',
  'info@cdmgroup.in',
  '{}'::text[],
  'Corporate Barter (Corporate Barter Exchange) is run by Cconnect Direct Media LLP from Connaught Place, New Delhi. The site describes a deal-structured barter exchange that is strongest in media: a business lists surplus inventory, services or media space, the team matches it with partners and structures the deal, and the business earns barter credits that it can spend on advertising, goods and services in the network. Deals can be 100% barter or a hybrid of cheque and barter. The case studies page names Dabur India Ltd. and Emami Ltd. The site publishes a registered address in Okhla Industrial Area, a corporate office on Barakhamba Road in New Delhi, and a Mumbai office in Worli. This is a centralized, media-focused model, closer to OneUpTrade than to a peer-to-peer member circuit like BXI. The published email address is on the cdmgroup.in domain.',
  NULL,
  NULL,
  NULL,
  NULL,
  'The homepage says the revenue model is a nominal handling fee, calculated as a percentage of the transaction value and paid by the buyer. No percentage, dues, or joining fee was published on the pages checked.',
  NULL,
  'The homepage shows animated counters for inventory traded and premium brand partners, but no figure could be read from the page and no member count is published.',
  NULL,
  ARRAY['https://corporatebarter.in/', 'https://corporatebarter.in/about-us/', 'https://corporatebarter.in/our-story/', 'https://corporatebarter.in/how-it-works/', 'https://corporatebarter.in/contact-us/', 'https://corporatebarter.in/case-studies/']::text[],
  200,
  DATE '2026-12-07'
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO schema_migrations (id)
VALUES ('010_add_round4_exchanges')
ON CONFLICT (id) DO NOTHING;
