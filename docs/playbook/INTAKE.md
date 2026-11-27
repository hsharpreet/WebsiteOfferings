# Client intake questionnaire

_Run 48, 2026-11-27. What we ask a new client, and which part of the site each answer fills. Two stages: **A** is what `/onboarding` already collects after payment (`components/onboarding/OnboardingForm.tsx`, `lib/onboarding-details.ts`); **B** is what it does not collect yet (the gaps). Until WEB-085 step 2 adds the B fields to the form, Harry sends B as one short email or text checklist (copy in section 4)._

Legend: ✅ collected today · ⚠️ partly · ❌ gap (ask by email/text now, add to the form in WEB-085) · Plan: W = Website, B = Website + Booking, AI = AI Receptionist.

## 1. Questions → template field

| # | Question | Status | Fills (`TenantSite` / `sites.content`) | Plan |
|---|---|---|---|---|
| 1 | Business name, and a short form for the logo line | ✅ name; ❌ short form | `name`, `wordmark` | all |
| 2 | Email for us to reach you | ✅ | `simple.email`, our notes | all |
| 3 | Business type (barbershop, hair salon, nail studio, dental, auto detailing, other) | ✅ | `kind`, picks the palette class and the starter services | all |
| 4 | City and street address | ✅ | `content.contact.address`, `mapQuery` | all |
| 5 | Public phone number (the one customers call) | ❌ | `content.contact.phone`; AI: the forward-to number | all |
| 6 | Instagram / Facebook / Google Business link | ⚠️ Instagram only | `content.contact.instagram` | all |
| 7 | Do you have an existing website or Google listing? (for photos, reviews, wording) | ❌ | source for `about`, `reviews` | all |
| 8 | Services: name, minutes, price (per team member) | ✅ | `services[]` (`durationMin`, `priceCents`) | all |
| 9 | A one-line description of each service (optional; we write it if blank) | ❌ | `services[].blurb` | all |
| 10 | Team members (name, role) and which services each does | ✅ name, services; ❌ role, photo | `staff[]` | B, AI (W: owner only) |
| 11 | Opening hours, per team member | ✅ | `hours[]`, `staff[].hours` | all |
| 12 | Closed dates (holidays, vacation) | ❌ | `closedDates[]` | all |
| 13 | Booking rules: buffer between clients, how far ahead a client can book, shortest notice, cancel/reschedule notice (default 4 h), walk-ins welcome? | ❌ | `services[].bufferMin`, Cal.com event settings, FAQ | B, AI |
| 14 | Do clients pay online? (Default: no. Pay in shop. We take no card data.) | ❌ | FAQ line, Retell facts | B, AI |
| 15 | Languages for the site and the phone line (EN / FR / ES / other) | ✅ | `simple.lang`, a twin site if two (see Paws Pantry), Retell language | all |
| 16 | Logo (file) or "no logo, make a text one" | ❌ | header wordmark, favicon | all |
| 17 | 3 to 8 photos (shop, work, team) or "use stock" | ❌ | hero, gallery, `staff[].photoUrl` | all |
| 18 | Brand colours: have them (hex or logo), or pick one of our 3 suggested combos | ❌ | palette (section 2) | all |
| 19 | Two or three words for the feel (e.g. classic, modern, calm, bold) | ❌ | headline tone, palette choice | all |
| 20 | Tagline, or "write one for us" | ❌ | `hero.headline`, `subheadline` | all |
| 21 | Any reviews we may quote (name, text) | ❌ | `reviews.items[]` | all |
| 22 | Domain: free subdomain, their own domain, or we buy one for them | ✅ | `domainPreference`, `domainName` (DNS: see OWNER-ACTIONS) | all |
| 23 | Who is the DNS login holder (their registrar), and may we change DNS? | ❌ | go-live step only | own domain |
| 24 | Tax number (GST) to show on receipts | ✅ | `taxInfo` | all |
| 25 | How did you hear about us / referral | ✅ | `referrer` | all |
| 26 | Anything else we should know | ✅ | `notes` | all |
| 27 | **Phone line (AI only):** current business number, and what should happen when the AI cannot help (forward to a number, or take a message) | ❌ | Retell transfer number, fallback | AI |
| 28 | **Phone line (AI only):** after-hours behaviour (default: say closed, still book) | ❌ | Retell prompt (D-011 default) | AI |
| 29 | **Texts (B, AI):** may we text your clients booking confirmations and reminders from a number in your shop's name? Name to show in the text | ❌ | `sms` sender name; consent record | B, AI |
| 30 | **Calendar:** Google Calendar to sync to (we send you an invite) or "use our calendar view" | ❌ | Cal.com connection, iCal feed (ADR 0010) | B, AI |

Gaps to fix in the form (WEB-085 step 2): 5, 6, 7, 9, 12, 13, 14, 16–21, 23, 27–30, plus role and photo on the team tile. About 13 of the 30 questions are collected today; the rest are gaps.

## 2. Suggested colour combos per business type

Pick one of the three for the client, or let them give brand colours. Rows 1 to 5 are the palettes already built (`app/globals.css` `.theme-*`). The other combos are **proposed**: the contrast was computed in this run (WCAG 2.1, ratios shown) but they have not been built or looked at in a browser. Every combo needs a final check with `lib/site/contrast.ts` before it goes live. A client's own brand colours are used only if the button label reaches 4.5:1; otherwise we darken the button and keep the hue.

| Business type | Combo 1 (default, built) | Combo 2 | Combo 3 | Why |
|---|---|---|---|---|
| **Barbershop** | Night navy `#0C1422`, text `#EEF2F8`, pole red button `#DC2F42` (white label 4.64:1, the weakest pair on the site, so keep the label 17 px bold). `.theme-barber` | Stone `#14110E` + brass `#C4A265` (dark label 7.80:1). `.theme-realty` colours | Warm paper `#F6F0E6` + wine button `#9D3459` (6.84:1). Bookfront light | Classic and dark suits barbers; brass or paper for a premium or light shop |
| **Hair salon** | Warm paper `#F6F0E6` + wine `#9D3459` (6.84:1) | Sage: page `#F4F7F2`, text `#1F2A24` (13.73:1), button `#3F6B53` (white 6.11:1) | Blush `#FFF8F9` + rose `#B44069`. `.theme-nail` | Light and calm; sage is the "not a nail salon" option |
| **Nail studio** | Blush `#FFF8F9`, wine text `#4A0520`, rose `#B44069` / `#9D3459` (6.84:1). `.theme-nail` | Plum: page `#FAF5FB`, text `#2A1530` (15.64:1), button `#6B3F7A` (white 8.02:1) | Warm paper + brass (Bookfront light) | Demo "Velvet Nails" is the reference |
| **Dental** | Clinical: page `#F0F9FF`, text `#0C4A6E` (8.87:1), teal button `#0F766E` (white 5.47:1). `.theme-dental` | Clean white `#F8FAFC`, text `#0F172A` (17.06:1), blue `#1D4ED8` (white 6.70:1) | Sage (as salon) | Trust and calm; never dark or red |
| **Auto detailing** | Charcoal `#09090B`, text `#F4F4F5` (18.10:1), orange `#F97316` (dark label `#1C0A00` 6.86:1). `.theme-auto` | Clean white `#F8FAFC` + blue `#1D4ED8` (6.70:1) | Stone `#14110E` + brass `#C4A265` | Industrial dark is the demo; blue for a fleet or ceramic-coating shop |
| **Other / general service** | Warm paper + wine (Bookfront light) | Forest: page `#F3F8F1`, text `#14261A` (14.76:1), button `#2F6B3A` (white 6.39:1) | Clay: page `#FBF5EF`, text `#3A1D12` (14.23:1), button `#A0452A` (white 6.21:1) | Neutral, readable, no trade look |
| **Pet / retail (simple template)** | Teal `#0F766E` (5.47:1) as on Paws Pantry | Forest (above) | Clay (above) | `lib/demo/paws-pantry.ts` |

How to ask the client: show the three swatches as a short message ("Which feels most like you: A dark and classic, B light and warm, C fresh and calm?") plus the three feel-words (question 19). If they send a logo, take the main colour from it and test it first.

## 3. What each plan needs from the client

- **Website (W):** questions 1–12, 15–26. Online booking is off (`simple.booking = false`); the page offers call, email and directions.
- **Website + Booking (B):** all of W, plus 10, 13, 14, 29, 30.
- **AI Receptionist (AI):** all of B, plus 5 (required), 27, 28. The AI reads the same facts as the site (`docs/retell-knowledge-base.md` shape), so the intake is also the agent's knowledge base.

## 4. Copy-paste message for the gaps (Harry sends it; EN, translate for FR/ES)

> Thanks for signing up! To build your site fast, please reply with: (1) your logo file or "no logo"; (2) 3 to 8 photos or "use stock"; (3) your colours, or pick one: A dark and classic, B light and warm, C fresh and calm; (4) the public phone number; (5) any holidays you are closed; (6) how much notice you need for a cancellation (we suggest 4 hours); (7) a line you want as your tagline, or we will write one; (8) your Google or Instagram link. For text reminders, we send them from a number in your shop's name. Reply YES to confirm you are happy with that.
