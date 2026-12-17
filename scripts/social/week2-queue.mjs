// Adds the 8 week 2 posts to the social queue as "waiting" (NOT approved). Run once.
import { spawnSync } from 'node:child_process';

// 8:30 AM / 7:00 PM Mountain (MST, UTC-7 in December).
const items = [
  ['wk2-1218-am-online-booking', '2026-12-18T15:30:00Z', 'Clients pick a service, a person and a time. We set up online booking on your website for you, so booking takes under a minute.', '#SmallBusiness #Alberta #OnlineBooking #Barbershop #SalonOwner'],
  ['wk2-1218-pm-text-reminders', '2026-12-19T02:00:00Z', 'Text and email reminders, sent for you: a confirmation, a reminder the day before and another the morning of. Nothing for you to do.', '#SmallBusiness #Alberta #OnlineBooking #NailSalon #SalonOwner'],
  ['wk2-1219-am-custom-website', '2026-12-19T15:30:00Z', 'A custom-designed website for your business, built for you. Not a WordPress or drag-and-drop template, and fast on phones.', '#SmallBusiness #Alberta #SmallBusinessWebsite #Barbershop #LocalBusiness'],
  ['wk2-1219-pm-we-run-it', '2026-12-20T02:00:00Z', 'You did not open your business to learn website software. We set it up, then every month we take care of hosting, security updates and backups.', '#SmallBusiness #Alberta #SmallBusinessWebsite #SalonOwner #LocalBusiness'],
  ['wk2-1220-am-see-examples', '2026-12-20T15:30:00Z', 'See real examples. Each one is a working website built for a different kind of business. Open one and look around the way your clients would.', '#SmallBusiness #Alberta #Barbershop #NailSalon #DentalOffice'],
  ['wk2-1221-am-christmas50', '2026-12-21T15:30:00Z', 'CHRISTMAS50 takes 50% off setup and your first 12 monthly payments (from $20/mo, then $40/mo). Prices in CAD, before GST. Ends Dec 31, 2026 or after the first 100 businesses.', '#SmallBusiness #Alberta #SmallBusinessWebsite #OnlineBooking'],
  ['wk2-1221-pm-ai-backup', '2026-12-22T02:00:00Z', 'The phone rings while you are with a client? Our AI receptionist can be your backup phone support, in the hours you choose. It takes up to 2 calls at once and always tells callers it is an automated assistant.', '#SmallBusiness #Alberta #AIReceptionist #Barbershop #SalonOwner'],
  ['wk2-1222-am-how-it-works', '2026-12-22T15:30:00Z', 'How it works: we build your website and a person checks every page. Your website is live in 5 to 10 business days from the day we have your details.', '#SmallBusiness #Alberta #SmallBusinessWebsite #OnlineBooking #SalonOwner'],
];
for (const [name, at, text, tags] of items) {
  const caption = `${text}\n\nMore: ${tags}\n\nbookfront.ca`;
  const r = spawnSync(process.execPath, ['scripts/social/social.mjs', 'add', '--kind', 'image', '--url', `https://bookfront.ca/social/${name}.jpg`, '--caption', caption, '--targets', 'instagram,facebook', '--post-at', at], { encoding: 'utf8' });
  console.log(name, at, r.status, (r.stdout + r.stderr).trim());
}
