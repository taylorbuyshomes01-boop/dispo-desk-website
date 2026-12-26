-- Dispo rep assignment (synced from GoHighLevel) used for 3-tier row-level access.
ALTER TABLE deals ADD COLUMN assigned_dispo_rep_email TEXT;
ALTER TABLE deals ADD COLUMN assigned_dispo_rep_name TEXT;
CREATE INDEX IF NOT EXISTS idx_deals_rep_email ON deals(assigned_dispo_rep_email);
