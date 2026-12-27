-- When the deal's Slack channel was archived by the 10-day post-close sweep. Cleared if the deal reopens. (ISO text, same convention as closed_at, so it works on both SQLite and Postgres.)
ALTER TABLE deals ADD COLUMN slack_archived_at TEXT;
