-- Portable SQL (Postgres + SQLite). Timestamps are ISO-8601 UTC text, dates are YYYY-MM-DD text, booleans are 0/1 integers.
CREATE TABLE IF NOT EXISTS jv_partners (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  phone TEXT,
  ghl_contact_id TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS deals (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  ghl_opportunity_id TEXT UNIQUE,
  ghl_pipeline_id TEXT,
  property_address TEXT NOT NULL,
  city_state TEXT,
  exit_type TEXT NOT NULL CHECK (exit_type IN ('cash','novation','creative','wholetail')),
  stage TEXT,
  jv_partner_id TEXT NOT NULL REFERENCES jv_partners(id),
  seller_coe_date TEXT,
  jv_buyer_coe_date TEXT,
  is_foreclosure INTEGER NOT NULL DEFAULT 0,
  title_opened_date TEXT,
  assigned_realtor TEXT,
  drive_folder_url TEXT,
  slack_channel_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_deals_partner ON deals(jv_partner_id);

CREATE TABLE IF NOT EXISTS deal_outreach_stats (
  deal_id TEXT PRIMARY KEY REFERENCES deals(id),
  texts_sent INTEGER NOT NULL DEFAULT 0 CHECK (texts_sent >= 0),
  investorlift_blasts INTEGER NOT NULL DEFAULT 0 CHECK (investorlift_blasts >= 0),
  investorlift_views INTEGER NOT NULL DEFAULT 0 CHECK (investorlift_views >= 0),
  investorlift_inquiries INTEGER NOT NULL DEFAULT 0 CHECK (investorlift_inquiries >= 0),
  investorlift_offers INTEGER NOT NULL DEFAULT 0 CHECK (investorlift_offers >= 0),
  ping_ping_calls_wavv INTEGER NOT NULL DEFAULT 0 CHECK (ping_ping_calls_wavv >= 0),
  ping_ping_calls_crm INTEGER NOT NULL DEFAULT 0 CHECK (ping_ping_calls_crm >= 0),
  assigned_dispo_rep_name TEXT,
  assigned_dispo_rep_calls INTEGER NOT NULL DEFAULT 0 CHECK (assigned_dispo_rep_calls >= 0),
  showings_scheduled INTEGER NOT NULL DEFAULT 0 CHECK (showings_scheduled >= 0),
  offers_received INTEGER NOT NULL DEFAULT 0 CHECK (offers_received >= 0),
  latest_feedback_summary TEXT,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS deal_daily_reports (
  id TEXT PRIMARY KEY,
  deal_id TEXT NOT NULL REFERENCES deals(id),
  day_number INTEGER CHECK (day_number IN (1,2,3)),
  report_date TEXT NOT NULL,
  texts_sent INTEGER NOT NULL DEFAULT 0 CHECK (texts_sent >= 0),
  investorlift_blasts INTEGER NOT NULL DEFAULT 0 CHECK (investorlift_blasts >= 0),
  investorlift_views INTEGER NOT NULL DEFAULT 0 CHECK (investorlift_views >= 0),
  investorlift_inquiries INTEGER NOT NULL DEFAULT 0 CHECK (investorlift_inquiries >= 0),
  investorlift_offers INTEGER NOT NULL DEFAULT 0 CHECK (investorlift_offers >= 0),
  ping_ping_calls_wavv INTEGER NOT NULL DEFAULT 0 CHECK (ping_ping_calls_wavv >= 0),
  ping_ping_calls_crm INTEGER NOT NULL DEFAULT 0 CHECK (ping_ping_calls_crm >= 0),
  assigned_dispo_rep_name TEXT,
  assigned_dispo_rep_calls INTEGER NOT NULL DEFAULT 0 CHECK (assigned_dispo_rep_calls >= 0),
  buyer_feedback_summary TEXT,
  next_steps TEXT,
  published_to_jv INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_report_day ON deal_daily_reports(deal_id, day_number) WHERE day_number IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_report_post72 ON deal_daily_reports(deal_id, report_date) WHERE day_number IS NULL;

CREATE TABLE IF NOT EXISTS tc_milestones (
  id TEXT PRIMARY KEY,
  deal_id TEXT NOT NULL REFERENCES deals(id),
  key TEXT NOT NULL,
  label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','complete','blocked')),
  notes TEXT,
  updated_by TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE (deal_id, key)
);

CREATE TABLE IF NOT EXISTS deal_messages (
  id TEXT PRIMARY KEY,
  deal_id TEXT NOT NULL REFERENCES deals(id),
  sender_role TEXT NOT NULL CHECK (sender_role IN ('jv_partner','joey','dispo','tc','bot_update')),
  sender_name TEXT,
  body TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'internal_only' CHECK (visibility IN ('public_to_jv','internal_only')),
  attachment_url TEXT,
  slack_ts TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_messages_deal ON deal_messages(deal_id, created_at);

CREATE TABLE IF NOT EXISTS magic_links (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT
);

CREATE TABLE IF NOT EXISTS webhook_audit_log (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  payload_json TEXT,
  status TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('jv','team')),
  role TEXT,
  name TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS slack_events (
  event_id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notify_throttle (
  deal_id TEXT NOT NULL,
  recipient TEXT NOT NULL,
  last_sent_at TEXT NOT NULL,
  PRIMARY KEY (deal_id, recipient)
);

CREATE TABLE IF NOT EXISTS deal_reads (
  deal_id TEXT NOT NULL,
  email TEXT NOT NULL,
  last_read_at TEXT NOT NULL,
  PRIMARY KEY (deal_id, email)
);
