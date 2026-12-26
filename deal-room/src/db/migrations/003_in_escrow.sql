-- Explicit "in escrow" flag (settable by GHL / bot API). Effective status also auto-derives from stage and the buyer_contract milestone.
ALTER TABLE deals ADD COLUMN in_escrow INTEGER NOT NULL DEFAULT 0;
