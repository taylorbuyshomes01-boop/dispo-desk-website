-- When a deal first entered a closed stage (Closed & Funded / Terminated / Dead). Drives the 48-hour auto-archive. Cleared if the deal returns to an active stage.
ALTER TABLE deals ADD COLUMN closed_at TEXT;
