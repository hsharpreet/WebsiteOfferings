# 0019 Sign-up as a plan grid; animated design is a +$4.99 upgrade

Date: 2026-11-17 · Decided by: Harry

- Sign-up step 2 is a "build your plan" grid (like a computer maker's configurator): row Website,
  row Website with booking, row AI receptionist. Left tile = the plain version, right tile = its
  upgrade. Each tile has "Demo" and "What's included" under its bottom-right corner.
- The five original demos are the **animated** look: `addons: ["animated"]`, a flat **$4.99/mo**
  on either website plan, its own Stripe product (`STRIPE_PRICE_ANIMATED`), never discounted.
- New simple-look demos: `/s/paws-pantry` (Website, no booking) and `/s/stillwater` (with booking),
  rendered by `components/site/SimpleSitePage.tsx` when a site has `simple` set.
- Plan prices did not change: Website $49 ($19.60 with CHRISTMAS), with booking $99 ($39.60).
  So animated = $24.59 and $44.59 with the code (Harry had said "$19.99 / $24.99"; see STATUS).
