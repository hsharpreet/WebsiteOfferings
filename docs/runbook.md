# Runbook
For whoever is on call (today: Harry). doc-syncer fills each section as it becomes real. Commands must be copy-pasteable.

## Deploy            (filled in T-1.6)
## Roll back         (filled in T-1.6)
## Monitoring        (filled in T-1.7)
## Restore database  (Supabase backups - fill in week 2)
## Rebuild the VPS from scratch (target: < 1 hour)
## Add a custom domain by hand (week 9)
## Refund / cancel a customer (week 9)
## Rotate a secret
## Incident checklist
1. Is it everyone or one tenant? (check `/api/health`, then one tenant URL)
2. Cloudflare status -> VPS up? -> container healthy? -> Supabase status?
3. Post a status note; fix; write 5 lines on what happened in the Notion log.
