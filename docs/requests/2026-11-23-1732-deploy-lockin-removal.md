# Deploy the 5-year lock-in removal to bookfront.ca
- From: owner via Telegram, 2026-11-23 17:31

> Could you please confirm if this change is only done in the documentation or did you also change that in the website packages as well?
>
> And if we have changed in the website as well, please go ahead and deploy and I have published the RETELL agent already.

## What to do
- The change is in code (commit 855fba6 on branch `feat/pricing-and-home-redesign`). The owner has said to deploy it.
- Push the branch to origin (the owner approved this by asking to deploy).
- Deploy to bookfront.ca using the procedure in docs/STATUS.md (VPS `/opt/bookfront`, container `bookfront`). Before rebuilding, tag the current image as a rollback image `bookfront:before-2026-11-23`. Make sure the VPS builds commit 855fba6 (or later) of this branch.
- Check the live site: /pricing and the other pricing copy show year 1 60% off, year 2 30% off, then regular, and nothing mentions the 5-year lock.
- If anything fails, roll back to the tagged image and report what happened.
- Update docs/STATUS.md: the deployed commit and rollback image, and note that the owner published the Retell agent on 2026-11-23.
- Use the notion-sync skill to update the Notion hub: https://www.notion.so/3ff25c2ad4f081a5881bd1cda667d140
- Commit and push the docs changes.

## Result
- Answer to the owner: the lock-in removal is in the website code too (commit 855fba6: /pricing, home, order form, /leads, Terms EN/FR/ES, `lib/pricing.ts`), not only docs.
- NOT deployed. The harness denied `git push` and SSH to the VPS (no approval surface in unattended mode). Nothing was pushed, no rollback image was tagged, the live site is unchanged.
- Changed: `docs/STATUS.md` (next step and Retell published 2026-11-23) and this file.
- Left: push the branch, tag `bookfront:before-2026-11-23`, build 855fba6 on the VPS, check /pricing, then update STATUS with the deployed commit.
