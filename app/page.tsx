import Link from "next/link";
import type { Metadata } from "next";
import { Stars } from "@/components/portal/Stars";
import { ScrollReveal } from "@/components/portal/ScrollReveal";
import { JourneyTimeline } from "@/components/portal/JourneyTimeline";

export const metadata: Metadata = {
  title: "Bookfront — Done-for-you websites for service businesses",
  description:
    "We build your site. You take bookings. Live in 2 business days. $199 once, then $50/month.",
};

export default function PortalHome() {
  return (
    <>
      {/* Starfield — twinkling canvas stars behind everything */}
      <Stars />

      {/* Neon glow orbs — larger, atmospheric depth */}
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red"  style={{ top: "-5%",  left:  "15%", opacity: 0.45 }} />
        <div className="glow glow-blue" style={{ top:  "30%", right: "5%",  opacity: 0.4  }} />
        <div className="glow glow-red"  style={{ top:  "65%", left:  "50%", opacity: 0.25, width: "45vmax", height: "45vmax" }} />
        <div className="glow glow-blue" style={{ top:  "85%", left:  "5%",  opacity: 0.3,  width: "38vmax", height: "38vmax" }} />
      </div>
      <div className="grain" aria-hidden />

      {/* Nav */}
      <header className="portal-nav">
        <span className="display text-xl text-ice">Bookfront</span>
        <div className="flex items-center gap-3">
          <Link href="/s/northline" className="btn btn-glass text-sm">See a demo</Link>
          <Link href="/request" className="btn btn-primary text-sm">Get my website</Link>
        </div>
      </header>

      <main className="relative z-10">

        {/* ── Hero ── */}
        <section className="portal-hero">
          <div className="pane pane-hero portal-hero-pane">
            <p className="portal-eyebrow">Done-for-you · live in 2 business days</p>
            <h1 className="display portal-headline">
              <span className="text-shimmer">We build it.</span>
              <br />
              You book it.
            </h1>
            <p className="portal-subheadline">
              Fill a 5-minute form. We build your polished, mobile-ready website
              with online booking built right in — then manage it for you at $50/month.
            </p>
            <div className="portal-hero-actions">
              <Link href="/request" className="btn btn-primary portal-cta">
                Request your website →
              </Link>
              <Link href="/s/northline" className="btn btn-glass portal-cta-secondary">
                See live demos
              </Link>
            </div>
            <p className="portal-hero-price">
              $199 one-time setup · $50/month · cancel anytime
            </p>
          </div>
        </section>

        {/* ── Business types strip ── */}
        <section className="portal-section portal-strip">
          <p className="text-chrome text-sm text-center">
            Barbershops · hair salons · nail studios · dental offices · auto detailers · and any service business
          </p>
        </section>

        {/* ── Customer journey (glowing zigzag timeline) ── */}
        <section className="portal-section">
          <ScrollReveal>
            <h2 className="section-title text-center">Your customer&apos;s experience</h2>
            <p className="section-lead text-center mx-auto mb-12">
              From first visit to loyal repeat — every touchpoint is automatic.
              You focus on your craft; the site handles everything else.
            </p>
          </ScrollReveal>
          <JourneyTimeline />
        </section>

        {/* ── Live demos ── */}
        <section className="portal-section">
          <ScrollReveal>
            <h2 className="section-title text-center">See real examples</h2>
            <p className="section-lead text-center mx-auto mb-8">
              Tap to explore — fully working demos with live booking.
            </p>
          </ScrollReveal>
          <div className="portal-demo-grid">
            <Link href="/s/northline" className="pane portal-demo-card">
              <div className="portal-demo-badge">Barbershop</div>
              <h3 className="portal-demo-name">Northline Barber Co.</h3>
              <p className="portal-demo-location">Chestermere, AB</p>
              <p className="portal-demo-desc">3 barbers · 6 services · live booking</p>
              <span className="portal-demo-link">Explore demo →</span>
            </Link>
            <Link href="/s/brentwood-dental" className="pane portal-demo-card">
              <div className="portal-demo-badge portal-demo-badge-teal">Dental office</div>
              <h3 className="portal-demo-name">Brentwood Dental Centre</h3>
              <p className="portal-demo-location">Calgary, AB</p>
              <p className="portal-demo-desc">2 dentists · 5 services · emergency slots</p>
              <span className="portal-demo-link">Explore demo →</span>
            </Link>
            <Link href="/s/velvet-nails" className="pane portal-demo-card">
              <div className="portal-demo-badge portal-demo-badge-rose">Nail studio</div>
              <h3 className="portal-demo-name">Velvet Nail Studio</h3>
              <p className="portal-demo-location">St. Albert, AB</p>
              <p className="portal-demo-desc">2 nail techs · 6 services · appointment-only</p>
              <span className="portal-demo-link">Explore demo →</span>
            </Link>
            <Link href="/s/apex-auto" className="pane portal-demo-card">
              <div className="portal-demo-badge portal-demo-badge-orange">Auto detailing</div>
              <h3 className="portal-demo-name">Apex Auto Detailing</h3>
              <p className="portal-demo-location">Red Deer, AB</p>
              <p className="portal-demo-desc">2 detailers · 6 services · ceramic coating</p>
              <span className="portal-demo-link">Explore demo →</span>
            </Link>
          </div>
        </section>

        {/* ── What's included ── */}
        <section className="portal-section">
          <ScrollReveal>
            <h2 className="section-title text-center">Everything in every site</h2>
            <p className="section-lead text-center mx-auto mb-8">
              Included at $199 + $50/month. No hidden extras.
            </p>
          </ScrollReveal>
          <div className="portal-features-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="pane portal-feature">
                <span className="portal-feature-icon">{f.icon}</span>
                <h3 className="portal-feature-title">{f.title}</h3>
                <p className="portal-feature-body">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Add-on packages ── */}
        <section className="portal-section">
          <ScrollReveal>
            <h2 className="section-title text-center">Optional add-ons</h2>
            <p className="section-lead text-center mx-auto mb-8">
              Bolt on exactly what you need. Cancel any add-on independently.
            </p>
          </ScrollReveal>
          <div className="portal-addons-grid">
            {ADDONS.map((a) => (
              <div key={a.title} className={`pane portal-addon${a.featured ? " portal-addon-featured" : ""}`}>
                <div className="portal-addon-header">
                  <span className="portal-addon-icon">{a.icon}</span>
                  <div>
                    <h3 className="portal-addon-title">{a.title}</h3>
                    <p className={`portal-addon-price${a.free ? " portal-addon-price-free" : ""}`}>{a.price}</p>
                  </div>
                  {a.badge && <span className="portal-badge ml-auto">{a.badge}</span>}
                </div>
                <p className="portal-addon-body">{a.body}</p>
                {a.soon && <p className="portal-addon-soon">Available soon</p>}
              </div>
            ))}
          </div>
        </section>

        {/* ── Pricing ── */}
        <section className="portal-section">
          <ScrollReveal>
            <h2 className="section-title text-center">Simple pricing</h2>
            <p className="section-lead text-center mx-auto mb-8">No contracts. No surprises.</p>
          </ScrollReveal>
          <div className="portal-pricing-grid">
            <div className="pane portal-price-card">
              <p className="portal-price-label">One-time setup</p>
              <p className="portal-price-amount">$199 <span className="portal-price-unit">CAD</span></p>
              <ul className="portal-price-list">
                <li>Custom site built by us</li>
                <li>AI-written copy for every section</li>
                <li>Online booking configured</li>
                <li>Your subdomain (yourshop.bookfront.ca)</li>
                <li>Google Calendar sync</li>
              </ul>
            </div>
            <div className="pane portal-price-card portal-price-card-featured">
              <p className="portal-price-label">Monthly — after go-live</p>
              <p className="portal-price-amount">$50 <span className="portal-price-unit">CAD / mo</span></p>
              <ul className="portal-price-list">
                <li>2 revision requests / month</li>
                <li>Email + SMS booking reminders</li>
                <li>Unlimited bookings</li>
                <li>Custom domain (CNAME)</li>
                <li>Extra revisions: $25 each</li>
              </ul>
            </div>
          </div>
        </section>

        {/* ── AI Receptionist ── */}
        <section className="portal-section">
          <div className="pane portal-ai-pane">
            <div className="portal-ai-icon">📞</div>
            <div className="portal-ai-body">
              <p className="portal-eyebrow" style={{ marginBottom: "0.5rem" }}>Try it yourself</p>
              <h2 className="display text-2xl sm:text-3xl mb-3 text-ice">
                This portal runs an AI receptionist
              </h2>
              <p className="text-chrome mb-4" style={{ maxWidth: "50ch" }}>
                The same AI we offer as an add-on answers calls for us 24/7 — no hold music,
                no voicemail. Ask it anything: pricing, turnaround, what&apos;s included.
              </p>
              <div className="portal-ai-number">
                <span className="portal-ai-num-label">Call or text anytime</span>
                <span className="portal-ai-num-value">Coming soon</span>
                <span className="text-chrome text-xs">Retell AI · Alberta number · setup in progress</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="portal-section portal-cta-section">
          <div className="pane pane-strong portal-cta-pane">
            <h2 className="display text-3xl sm:text-4xl mb-4">
              Ready to get started?
            </h2>
            <p className="text-chrome mb-8 max-w-prose">
              Fill a 5-minute form. We&apos;ll have your site live within 2 business days.
              No calls needed, no agencies, no waiting.
            </p>
            <Link href="/request" className="btn btn-primary text-base px-8 py-4">
              Request your website — $199 setup
            </Link>
            <p className="mt-4 text-sm text-chrome">
              Questions?{" "}
              <a href="mailto:hello@bookfront.ca" className="text-ice underline">
                hello@bookfront.ca
              </a>
            </p>
          </div>
        </section>
      </main>

      <footer className="portal-footer">
        <p className="text-chrome text-sm">
          © 2026 Bookfront · Alberta, Canada ·{" "}
          <Link href="/s/northline" className="underline">Barbershop demo</Link>
          {" · "}
          <Link href="/s/brentwood-dental" className="underline">Dental demo</Link>
        </p>
      </footer>
    </>
  );
}

// ── Data ──────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: "🪟",
    title: "Beautiful glass-theme site",
    body: "One-page site with hero, services, team, hours, FAQ, reviews. Looks like a $3,000 custom build.",
  },
  {
    icon: "📅",
    title: "Online booking built in",
    body: "Clients book 24/7. No third-party app, no marketplace. Your customer list stays yours.",
  },
  {
    icon: "📱",
    title: "Mobile-first, always",
    body: "Designed at 380 px — looks perfect on every phone. Booking takes under 60 seconds.",
  },
  {
    icon: "✉️",
    title: "Automatic SMS + email reminders",
    body: "Confirmation, day-before and morning-of texts sent automatically. Fewer no-shows, zero work.",
  },
  {
    icon: "✏️",
    title: "2 free revisions / month",
    body: "Need to update prices or hours? Send us a message — done the same day.",
  },
  {
    icon: "🔗",
    title: "Your own domain",
    body: "Instant subdomain included. Bring your own .ca or .com by CNAME at any time.",
  },
];

const ADDONS = [
  {
    icon: "📞",
    title: "AI Receptionist",
    price: "+$99 / month",
    body: "Dedicated Alberta phone number staffed 24/7 by AI. Books appointments, answers pricing questions, handles FAQs. 250 minutes included.",
    badge: "Most popular",
    featured: true,
    free: false,
    soon: false,
  },
  {
    icon: "💬",
    title: "AI Chat Widget",
    price: "+$29 / month",
    body: "Chat bubble on your site. Powered by Claude AI — knows your services, prices and hours. Captures leads when you're busy.",
    badge: null,
    featured: false,
    free: false,
    soon: true,
  },
  {
    icon: "⭐",
    title: "Google Reviews Widget",
    price: "Free — included",
    body: "Your Google star rating and top reviews appear on your site automatically, updated nightly.",
    badge: null,
    featured: false,
    free: true,
    soon: true,
  },
  {
    icon: "📆",
    title: "Google Calendar Sync",
    price: "Free — included",
    body: "Two-way sync between your Bookfront booking calendar and Google Calendar.",
    badge: null,
    featured: false,
    free: true,
    soon: false,
  },
  {
    icon: "📸",
    title: "Instagram Feed",
    price: "+$15 / month",
    body: "Your last 6 Instagram posts appear on your site automatically. Keeps it fresh with no extra effort.",
    badge: null,
    featured: false,
    free: false,
    soon: true,
  },
  {
    icon: "📣",
    title: "SMS Re-engagement",
    price: "+$29 / month",
    body: "Automatically messages clients who haven&apos;t visited in 30 days with a personalized offer.",
    badge: null,
    featured: false,
    free: false,
    soon: true,
  },
];
