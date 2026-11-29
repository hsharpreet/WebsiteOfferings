# AI line test calls (WEB-085 step 22)

The owner makes the calls. The script does not dial.

```
node scripts/test-call-sheet.mjs <slug>
node scripts/test-call-sheet.mjs <slug> --intake path\to\intake.json
node scripts/test-call-sheet.mjs <slug> --out docs/test-reports/ai-test-calls/<slug>.md
```

The sheet names the ten calls, what to say, and what a pass looks like. Hours, services and the address come from that shop's intake or `lib/clients/<slug>.ts`.

Write Pass or Fail in the table at the bottom of the sheet. Save the filled copy here as `<slug>.md` when the shop is fake or the number is already public. Keep a real client's private number out of git.

`sample-salon.md` is the blank sheet for the fake Sample Salon. Do not treat it as a result. Nobody has called that shop.

Full steps: `docs/playbook/DELIVERY.md`, section "Test calls for a new AI line".
