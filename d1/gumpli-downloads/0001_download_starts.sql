-- No email, IP, token, raw checkout ID, clipboard or device data.
-- One atomic counter per paid/gift checkout session and installer version.
CREATE TABLE IF NOT EXISTS gumpli_download_starts (
  checkout_key TEXT NOT NULL CHECK (length(checkout_key) = 64 AND checkout_key NOT GLOB '*[^0-9a-f]*'),
  version TEXT NOT NULL CHECK (length(version) BETWEEN 1 AND 32),
  first_started_at TEXT NOT NULL,
  last_started_at TEXT NOT NULL,
  start_count INTEGER NOT NULL CHECK (start_count > 0),
  PRIMARY KEY (checkout_key, version),
  CHECK (first_started_at <= last_started_at)
) STRICT;
CREATE INDEX IF NOT EXISTS gumpli_download_starts_last ON gumpli_download_starts(last_started_at);
