-- Run via the authorized private Cloudflare console or CLI; no public endpoint.
SELECT COUNT(DISTINCT checkout_key) AS distinct_checkout_sessions_with_download_start,
       COALESCE(SUM(start_count), 0) AS authorized_download_starts,
       MIN(first_started_at) AS earliest_recorded_start,
       MAX(last_started_at) AS latest_recorded_start
FROM gumpli_download_starts;
SELECT version, COUNT(DISTINCT checkout_key) AS distinct_checkout_sessions,
       SUM(start_count) AS authorized_download_starts
FROM gumpli_download_starts GROUP BY version ORDER BY version;
