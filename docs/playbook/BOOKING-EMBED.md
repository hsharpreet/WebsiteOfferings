# How a shop adds the booking form to its website

_WEB-089 step 3, 2026-11-28. For HQ to reuse in client onboarding. The script is `public/embed.js`; tests are in `tests/unit/embed-script.test.ts`. Not yet tried on a real WordPress, Wix or Squarespace page (step 7)._

## What the shop pastes

One line, in the page's "custom HTML" or "code" block:

```html
<script src="https://bookfront.ca/embed.js" data-shop="royal-fades" data-mode="inline" async></script>
```

| Attribute | Needed | Meaning |
|---|---|---|
| `data-shop` | yes | The shop's slug (the same as `/book/<slug>`) |
| `data-mode` | no | `inline` (default): the form sits right where the line is. `button`: a "Book now" button that opens the form in a popup |
| `data-lang` | no | `en`, `fr` or `es`. Default: the page's own language, else `en` |
| `data-accent` | no | Button and form colour, 6-digit hex, e.g. `#b3202a` |
| `data-phone` | no | Shown with a link to the booking page if the form does not load in 8 seconds |

Tip for HQ: if the shop already has the colour in its settings, put it in `data-accent`; the form and the button use the same colour.

## Where to paste it

- **WordPress:** add a "Custom HTML" block on the page, paste the line, update.
- **Wix:** Add, Embed code, "Embed HTML" (or Custom code in the site settings for a button). Scripts need a premium plan on some Wix plans: not verified.
- **Squarespace:** a Code block (scripts need the Business plan or higher: from the spec, not verified).
- **Plain HTML:** paste where the form should appear.
- **If the builder strips scripts:** use the plain iframe, which every builder allows: `<iframe src="https://bookfront.ca/book/royal-fades" style="width:100%;height:760px;border:0" title="Book now"></iframe>`. The last fallback is a plain link to `https://bookfront.ca/book/royal-fades`.

## What the customer sees

- Inline: the form fills the column and grows to its height, so there is no scrolling inside the frame.
- Button: a popup on large screens; full screen under 640 px. Esc, the Close button or a click outside closes it, and focus goes back to the button.
- If the form has not loaded after 8 seconds, a short line shows a link to the booking page and the shop's phone number (if `data-phone` is set).

## Limits and privacy

- Two or more lines on one page work (for example a button in the header and the form lower down).
- The script sets no cookies and has no tracking. The form inside the frame is ours: it stores name, phone, email and the appointment only. The shop's own cookie banner is theirs.
- Who may frame the page: `Content-Security-Policy: frame-ancestors`, set per shop in `lib/booking/embed-frames.ts`. A shop with no list is framed by any website for now. To lock a shop to its own site, add its origins there (for example `https://royalfades.ca` and `https://www.royalfades.ca`) and deploy. Step 6 will move this list into the shop's settings in `/admin`.
