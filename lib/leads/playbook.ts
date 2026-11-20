import { AI_BOOKING, AI_RECEPTIONIST as AI, BUNDLE_SETUP, CANCEL, CHRISTMAS_PREPAID_MONTHS as MONTHS, EXTRAS, FIRST_MONTH, PLAN_NAMES, PREPAID_YEAR, PRICING, SMS_ALLOWANCE, TEAM_MEMBERS, money } from "@/lib/pricing";

/**
 * What a Bookfront caller needs to know, shown on the Playbook tab of /leads.
 * Prices come from lib/pricing so this never drifts from the website.
 */
export interface PlaybookSection {
  title: string;
  /** Plain paragraphs or question-and-answer pairs. */
  items: { q?: string; a: string }[];
}

const m = (n: number) => money(n);

export const PLAYBOOK: PlaybookSection[] = [
  {
    title: "Before you dial",
    items: [
      { a: "Open the business's card. It says what to offer (a website, the AI receptionist, or both) and has a script written for that business. Tap their website and their Google listing so you have seen what a client sees." },
      { a: "If the card says \"Offer: AI receptionist\", their website is already good. Do not offer them a new one. Talk about the calls they miss." },
      { a: "The talking points come from an automatic check of their page. It can be wrong. If a point says the site is broken or the phone number is missing, look for yourself before you say it." },
      { a: "Call Monday to Friday, 9:30 to 11:30 am or 1:30 to 4 pm. Shops are busiest at lunch, after 4 pm and on Saturdays." },
      { a: "You are calling a business about a business service. Be brief, be kind, and stop the moment they say they are not interested." },
    ],
  },
  {
    title: "The call, step by step",
    items: [
      { q: "1. Say who you are", a: "\"Hi, this is [your name] calling from Bookfront, a Canadian company here in Alberta. This call may be recorded for quality and training purposes. Am I speaking with the owner or manager? ... Do you have one minute?\" Always say the recording sentence, even when you are not recording. If they ask you not to record, stop the recording and carry on, or offer to call back." },
      { q: "2. Say why you picked them", a: "Read the opening line on their card. It names something true about their business, such as their Google reviews or their website." },
      { q: "3. Say what we do, in one breath", a: "\"We build websites for local businesses, with online booking and text reminders built in. We do all the work, and you don't have to learn any software.\"" },
      { q: "4. Ask one question", a: "\"How do most of your clients book with you right now?\" Then listen. If they say by phone: \"And what happens to calls when you're with a client?\"" },
      { q: "5. Offer the next step", a: `"The easiest way to see it is to try it. Can I text or email you a link to a demo? You can book a pretend appointment and see the reminder texts. Or you can book 15 minutes with our founder, Harpreet." The demo is bookfront.ca/demo-shop and the examples are at bookfront.ca/demos.` },
      { q: "6. Write it down", a: "Set the status, write what they said in Notes, and set a follow-up date if they asked you to call back. Do this before the next call." },
    ],
  },
  {
    title: "What we sell, and the prices",
    items: [
      { q: "Website", a: `Two plans. Each has a one-time setup and a monthly fee. Without a code they pay the setup and the first month today, then monthly. "${PLAN_NAMES.basic}": a custom website with their services, prices, photos, map and reviews, in English and French, for a business that does not take appointments. Setup ${m(PRICING.basicSetupRegular)}, then ${m(PRICING.basicMonthlyRegular)} a month (${m(FIRST_MONTH.basic)} today). Changes are ${m(EXTRAS.extraRevision)} each. "${PLAN_NAMES.booking}": the same, plus online booking, reminders, two changes a month and ${SMS_ALLOWANCE.included} texts a month. Setup ${m(PRICING.setupRegular)}, then ${m(PRICING.monthlyRegular)} a month (${m(FIRST_MONTH.booking)} today). Extra team members: +${m(TEAM_MEMBERS.setupFee)} setup and ${m(TEAM_MEMBERS.monthly)} a month each, with ${TEAM_MEMBERS.textsEach} more texts. More texts: ${m(SMS_ALLOWANCE.blockPrice)} per ${SMS_ALLOWANCE.blockSize}. CHRISTMAS (until ${EXTRAS.promoEnds}) is 60% off only when they pay the setup and ${MONTHS} months up front: ${m(PREPAID_YEAR.basic)} today for the Business website, ${m(PREPAID_YEAR.booking)} with online booking, then the regular monthly from month ${MONTHS + 1}. No discount for paying monthly. The animated look adds ${m(EXTRAS.animatedMonthly)} a month to either (${m(EXTRAS.animatedLaunch)} a month in a prepaid year).` },
      { q: "AI receptionist", a: `A phone number answered by AI day and night. We train it on their business, set up their own toll-free number (we pay for it) and look after it. ${AI.baseMinutes} minutes a month plus ${AI.bonusMinutes} bonus minutes, up to ${AI.simultaneousCalls} calls at once; extra callers are forwarded to their own phone. Over the minutes: ${m(AI.overagePerMinute)} a minute, or ${AI.extraPackMinutes} minutes for ${m(AI.extraPackPrice)}. Setup ${m(AI.setupFee)}, then ${m(AI.regularMonthly)} a month (${m(AI.firstMonth)} today). With CHRISTMAS, paid for the year: ${m(PREPAID_YEAR.aiAlone)} today. With a website the monthly is ${AI.bundleOffPercent}% lower (${m(AI.bundleMonthly)}) and setup for both is ${m(BUNDLE_SETUP.basicAi)}, or ${m(BUNDLE_SETUP.bookingAi)} with booking. On its own it can add "${AI_BOOKING.name}": +${m(AI_BOOKING.setupFee)} setup, ${m(AI_BOOKING.monthly)} a month with ${AI_BOOKING.texts} texts. Premium AI +${m(AI.premiumMonthly)} a month, never discounted.` },
      { q: "Their own web address", a: `They can connect a domain they already own for free. Or we register a .ca in their business's name for ${m(EXTRAS.managedDomainMonthly)} a month (${m(EXTRAS.managedDomainLaunch)} a month in a CHRISTMAS prepaid year). It comes with up to three email addresses, like contact@theirbusiness.ca, forwarded to the inbox they already use. A mailbox to send from that address costs extra.` },
      { q: "How long it takes", a: `${PRICING.standardDaysMin} to ${PRICING.standardDaysMax} business days from the day we have their details. Priority build is ${PRICING.priorityDays} business days for ${m(PRICING.priorityFee)} (${m(PRICING.priorityLaunch)} with CHRISTMAS).` },
      { q: "Contract and refunds", a: `No contract. Cancel within ${CANCEL.days} days of ordering and they get everything back, setup included, less any use beyond ${CANCEL.freeMinutes} AI call minutes (${m(CANCEL.perMinute)} a minute) or ${CANCEL.freeTexts} texts (${m(CANCEL.perText)} each). After ${CANCEL.days} days: a monthly plan stops billing the day they cancel; a prepaid CHRISTMAS year is not refunded, but the service runs to the end of the year. The regular website price is locked for ${EXTRAS.priceLockYears} years and the regular AI receptionist price for ${EXTRAS.aiPriceLockYears} years. That is our promise on price; the customer is not locked in.` },
      { q: "All prices", a: "In Canadian dollars, before GST. The full list is at bookfront.ca/pricing. Never quote a price that is not on that page: say \"I'll have Harpreet confirm that for you\"." },
    ],
  },
  {
    title: "Questions they ask",
    items: [
      { q: "\"I already have a website.\"", a: "\"That's great. Can clients book on it, and does it remind them by text? That's the part most sites don't do. We can also move you over and keep your address.\" If their site is modern and has booking, talk about the AI receptionist instead." },
      { q: "\"I use Booksy / Fresha / Square for booking.\"", a: "\"Those work well. They also list you beside your competitors. A website of your own shows only you, and it's what Google shows when people search your name.\" Don't argue. Offer the demo." },
      { q: "\"I get all my clients from Instagram or word of mouth.\"", a: "\"That's the best kind. A website is for the people who hear about you and look you up before they call. Right now they find only the map listing.\"" },
      { q: "\"How much is it?\"", a: `Give the price plainly: "A business website is ${m(PRICING.basicSetupRegular)} to set up, then ${m(PRICING.basicMonthlyRegular)} a month. Until Christmas it's 50% off, plus another 10% when you pay the year: ${m(PREPAID_YEAR.basic)} today covers the setup and your first 12 months. With online booking it's ${m(PREPAID_YEAR.booking)} for the year. And if you change your mind within ${CANCEL.days} days, you get all of it back."` },
      { q: "\"Is it WordPress? Do I have to update it?\"", a: "\"No. We build it and look after it. If you want something changed, you tell us. Two changes a month are included.\"" },
      { q: "\"Who are you? Is this a scam?\"", a: "\"Fair question. Bookfront is run by Tru Agentic AI Inc., a federally registered Canadian corporation. Everything is on bookfront.ca, including our prices and refund policy. You pay by card through Stripe and can cancel anytime.\"" },
      { q: "\"Is the AI going to sound like a robot to my clients?\"", a: "\"You can hear it yourself: call (855) 772-2650, that's our own line and it's answered by the same AI. It always tells callers it's an automated assistant, and it takes a message for you when someone needs a person.\"" },
      { q: "\"Can you help me with Google ads or my Google ranking?\"", a: "\"We can set up and run ads; that's quoted separately because it depends on your budget. We don't promise a ranking, and you should be careful with anyone who does.\"" },
      { q: "\"Send me an email.\"", a: "Ask for the address, write it in Notes, set status to Call back with a date a few days out. Harpreet sends the email." },
      { q: "A question you can't answer", a: "\"Good question. I want to give you the right answer, so I'll have Harpreet get back to you today.\" Write the question in Notes." },
    ],
  },
  {
    title: "What never to say",
    items: [
      { a: "Never promise more bookings, a Google ranking, or a number of new clients." },
      { a: "Never say their website is bad or that they are losing money. Say what you saw: \"it didn't open on my phone\", \"it still says 2017 at the bottom\"." },
      { a: "Never say you are calling from Google, or that their listing has a problem." },
      { a: "Never take a card number on the phone. They sign up at bookfront.ca/request." },
      { a: "If they say \"don't call again\", say \"Of course, sorry to bother you\", set the status to Do not call again, and move on. We never call that business again." },
    ],
  },
  {
    title: "What each status means",
    items: [
      { q: "No answer", a: "Nobody picked up, or you reached voicemail. Don't leave more than one voicemail. Try twice more on other days, then leave it." },
      { q: "Call back", a: "They asked for another time or for an email. Always set the follow-up date." },
      { q: "Interested", a: "They want the demo, a call with Harpreet, or a price in writing. Write exactly what they asked for. Harpreet follows up the same day." },
      { q: "Not interested", a: "A polite no. Write the reason if they gave one; it helps us learn." },
      { q: "Do not call again", a: "They asked not to be called. This is permanent." },
      { q: "Signed up", a: "They became a customer." },
    ],
  },
];
