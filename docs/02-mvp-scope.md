# 2. MVP scope

_Prices and the 6-step intake in the table below are the original plan. Current prices are in `lib/pricing.ts`. Current state is `docs/STATUS.md`. Sign-up is 3 steps. Do not quote $199 from this file._

The MVP is the marketing portal + request intake form + Harry's admin panel + the tenant site with booking.
Voice AI and Google Calendar sync are add-ons targeted for launch; everything else is phase 2.

**Rule for scope fights: if it does not help a business go live, take a booking, or help Harry onboard them, it waits.**

| Area | MVP (launch) | Phase 2 (after 10 paying shops) | Parked |
|---|---|---|---|
| Marketing portal | One-page portal: hero, how it works, pricing, CTA ("Get my website") | Testimonials with real pilots, live-shop gallery | Full marketing sub-site, blog |
| Intake form | 6-step form: business type, name/contact, services, staff, hours, add-ons + payment ($199) | Import from Google Business Profile | Self-serve wizard (owner builds it themselves) |
| Admin panel (Harry) | View requests, create tenant, edit site content, publish, manage revisions | Bulk tools, notes, status board | Multi-user admin team |
| Tenant site | One-page template (glass theme); sections: hero, services, team, reviews, hours, map, FAQ, footer | 4 more themes (Classic, Modern, Luxe, Street); gallery section | Free-form page builder |
| Content | AI-written headline, about, service blurbs, FAQ, SEO tags from intake answers | Import from Instagram | Video backgrounds |
| Booking | Services, staff, weekly hours, holidays, buffers, double-booking guard, email + SMS reminder | Deposits (Stripe), waitlist, recurring | Multi-location, packages |
| Client side | Book / reschedule / cancel by link; email + SMS confirmation | Client accounts, one-tap rebook | Loyalty, review collection |
| Revision system | Client submits request via portal (2/month); Harry receives email; marks done | In-app revision chat thread | Automated revisions (AI) |
| Add-ons | AI receptionist (Retell); one-way iCal calendar feed (free, included) | Two-way calendar read sync via Cronofy/Nylas (on-request add-on); live chat widget; deposits; waitlist | Outbound sales calls |
| Domains | Instant subdomain; bring-your-own domain by CNAME | Buy domain inside app | Email hosting |
| Billing | Stripe: $199 onboarding (payment intent) + $50/month subscription; $25 per extra revision | Metered voice minutes, annual plan | Reseller accounts |
