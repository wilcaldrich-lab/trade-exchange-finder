-- ITEX listing corrections from Steve White (ITEX), emailed 2026-12-03 4:32 PM ET.
-- Idempotent. Updates the existing itex row; adds the OTC Markets profile as a source if missing.

UPDATE entries SET
  description = 'ITEX enables businesses to exchange products and services using our proprietary technology and utilizing ITEX dollars ("ITEX dollars"). ITEX dollars are only usable by member businesses (our "members") to acquire products and services without exchanging cash. We service our member businesses through our franchise network (individually, "franchisee" and together, the "Franchise Network") in the United States and Canada. We administer the trading community and provide record-keeping and payment transaction processing services for our members. We generate revenue by charging percentage-based transaction fees, association fees, and other fees assessed in United States dollars and Canadian dollars where applicable (collectively and as reported on our financial statements, "USD" or "Cash").',
  monthly_dues = '$25 cash + 10 ITEX dollars',
  annual_dues = 'None',
  joining_fee = 'TBD by local franchise',
  fees_notes = 'The 6% cash transaction fee was previously published on itex.com. Monthly dues, annual dues, and the joining fee were confirmed by ITEX on 2026-12-03. Franchise inquiries use franchises@itex.com.',
  approx_member_count = 10000,
  member_count_notes = 'Provided by ITEX on 2026-12-03.',
  year_founded = 1985,
  source_urls = CASE
    WHEN NOT ('https://www.otcmarkets.com/stock/ITEX/profile' = ANY (source_urls))
    THEN source_urls || ARRAY['https://www.otcmarkets.com/stock/ITEX/profile']::text[]
    ELSE source_urls
  END,
  last_checked = DATE '2026-12-04',
  updated_at = now()
WHERE slug = 'itex';
