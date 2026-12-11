# 0032: Which shops can be booked (2026-12-11, WEB-151)

- Live site: `/api/book` saves only for a non-demo shop with `onlineBooking: true`. No shop has it yet.
- TEST host and localhost: every shop that has a booking page, including demos and the Royal Fades example.
- Cap: 20 new bookings per shop per hour, counted in `app_settings` (`cap_book:*`).
- Client IP: `cf-connecting-ip` only when the address Traefik saw is a Cloudflare range.
- Going live for a shop = add `onlineBooking: true` to its site file.
