# Auto-post at 8:00 AM and 2:00 PM

_Research only. Pages opened this session (environment date 2026-11-30; the owner asked on 2026-12-01). No sign-up, no Meta app, no token, no post. Nothing in this file is a secret._

## Read this on your phone

Post the pictures with Meta’s own API, from the website server, not from the PC and not from a paid scheduler.

Facebook will hold a post and publish it at 8:00 or 2:00 even if our server blinks. Instagram will not. Instagram has no “publish later” field, so a job on the server has to send it at those times. Alberta time (`America/Edmonton`), including the spring and fall clock change.

You do the Meta clicks once (about an evening). After that, HQ runs it. You do not get an app review, and you do not pay. App review is for tools that post to other people’s pages. Bookfront only posts to Bookfront.

Until that token exists, keep using Meta Business Suite. Batch the week in one sitting. There is no spreadsheet upload for these photo posts. About 15 to 20 minutes, free, and the posts are public.

One safety check after the token: HQ sends one test post. You open Facebook and Instagram in a private window. If a stranger could not see it, we delete it and stay on Business Suite. We do not wait weeks for a review.

Buffer’s free plan can post for you, but only 10 posts can wait on each account. Two a day fills that in five days, so someone still has to top it up. Later has no free plan. Metricool’s free plan stops at 20 posts a month. That is ten days at this pace.

## The pick

| | What | Cost | Your clicks | HQ unattended? |
| --- | --- | --- | --- | --- |
| **Do this** | Graph API on the VPS. Facebook scheduled ahead. Instagram sent at 8:00 and 14:00 | $0 | One evening, then a private-window check | Yes, after the token is on the server |
| Bridge | Meta Business Suite, one post at a time, once a week | $0 | About 15–20 min a week | No |
| Skip | Buffer free, Later, Metricool free, self-hosted Postiz | $0 to about US$25/mo | A new account, or a Docker install | Only inside a tight cap, or after the same Meta app |

No open decision. The rule was the fastest path that is allowed and free.

## A. Meta Graph API

### Facebook can be scheduled. Instagram cannot.

Facebook Page text and link posts: `POST /{page-id}/feed` with `published=false` and `scheduled_publish_time`. The time is a UNIX timestamp in seconds, an ISO 8601 string, or a PHP `strtotime()` string. It must be **10 minutes to 30 days** after the call.

Source, updated 17 Apr 2026, examples on Graph v27.0: [Pages API, Posts](https://developers.facebook.com/docs/pages/publishing/).

The same guide’s photo section shows `POST /{page-id}/photos` with a `url`. The example that came back does not include `scheduled_publish_time`. HQ’s first test should try the photo with `published=false` and a time 15 minutes out. If Meta rejects that pair, the job publishes the Facebook photo at 8:00 and 14:00 the same way it publishes Instagram. Do not block the plan on the photo field.

Instagram publishing is two calls: `POST /{ig-user-id}/media` (a container), then `POST /{ig-user-id}/media_publish`. The guide updated 20 Oct 2026 has no future-publish field. It tells apps that schedule for people to enforce the rate limit themselves, which only makes sense if the app, not Instagram, holds the clock.

Source: [Content Publishing](https://developers.facebook.com/docs/instagram-platform/content-publishing).

A container that is not published within 24 hours comes back `EXPIRED`. Do not create Monday’s Instagram container on Sunday. Keep the JPEG and the caption, and create the container at 8:00 or 14:00.

Source, the status list on that same guide (the `EXPIRED` line is in Meta’s troubleshooting section): [Content Publishing](https://developers.facebook.com/docs/instagram-platform/content-publishing). Container lifetime is also on [IG User Media](https://developers.facebook.com/docs/instagram-api/reference/ig-user/media/) (“Containers expire after 24 hours”).

Pictures have to be JPEG. Meta fetches `image_url` itself, so the file must be on a public https address at that moment. Reels use `media_type=REELS`. A carousel uses `media_type=CAROUSEL` and up to 20 children. Our daily files are stills, so the job is a single JPEG. Reels wait until a video file is actually in the queue.

Rate limit, same guide, two sentences that disagree: the Rate Limit section says **100** API-published posts in a moving 24 hours; the carousel section still says **50**. A carousel counts as one post either way. Two posts a day is under both. The job should read `GET /{ig-user-id}/content_publishing_limit` and stop at the `quota_total` Meta returns, not at a number baked into our script.

Page we post as: `1531466693386139`. Instagram professional account already linked: `17841480887252306`. Confirm the link with `GET /1531466693386139?fields=instagram_business_account` before the first real post. If the id differs, stop and use the id Meta returns.

### Permissions, and why this does not need app review

Bookfront posts only to a Page and an Instagram account we own. That is Standard access. Advanced access and App Review are for an app that serves other businesses.

| Claim | Source | Updated |
| --- | --- | --- |
| Standard access is automatic. It is enough when everyone who uses the app has a role on it. Advanced access is a separate approval | [Access levels](https://developers.facebook.com/docs/graph-api/overview/access-levels) | 30 Jun 2026 |
| “If your app only serves your Instagram professional account or an account you manage, Standard Access is all your app needs.” Advanced access needs App Review and business verification | [Instagram Platform overview](https://developers.facebook.com/docs/instagram-platform/overview/) | 29 Oct 2026 |
| “My app is only for a business I own or manage” → Standard access → App Review **not required**. A tech provider serving many businesses → Advanced → review required | [App Review for Instagram API](https://developers.facebook.com/docs/instagram-platform/app-review) | 30 Jun 2026 |
| Business apps have no Development/Live switch. They use access levels. A Consumer app in Development mode is different: “test posts” made in that mode can be seen only by role users until the app is Live | [App modes](https://developers.facebook.com/docs/development/build-and-test/app-modes) (5 May 2025) and [Build and test](https://developers.facebook.com/docs/development/build-and-test) | Build and test: 5 May 2025 |
| Business type shows no mode toggle in the dashboard | [App dashboard](https://developers.facebook.com/docs/development/create-an-app/app-dashboard) | 17 Apr 2026 |

Create a **Business** app. Do not create a Consumer app and leave it in Development mode. Do not press “Become a Tech Provider”. That path is the review path ([Create an app for the Pages API](https://developers.facebook.com/docs/pages-api/create-an-app), 14 May 2025).

Page publishing permissions, from the Posts guide (17 Apr 2026): `pages_manage_posts`, `pages_read_engagement`, `pages_manage_engagement`, `pages_read_user_engagement`, and `pages_show_list`. Add `publish_video` only if a post is a video. The person or system user behind the token must be able to do `CREATE_CONTENT`, `MANAGE`, and `MODERATE` on the Page.

Instagram, Facebook Login path (the account is already on the Page), from the Content Publishing requirements table (20 Oct 2026): `instagram_basic`, `instagram_content_publish`, and `pages_read_engagement`. The same table says that if the Page role was granted in Business Manager, the app also needs `ads_management` and `ads_read`. Our Page sits in a business portfolio, so that condition applies. Those two let the token manage ads. See the token step below for how to keep that small.

An Instagram professional account whose Page requires [Page Publishing Authorization](https://www.facebook.com/business/m/one-sheeters/page-publishing-authorization) cannot be published to until that is done (Content Publishing guide). A live ad does not prove this box is ticked. If the first call fails for that reason, you complete the banner Meta shows. That is not an app review.

### Which token lasts

| Token | How long | Use it? |
| --- | --- | --- |
| Short-lived user token | Hours | No |
| Long-lived user token | About 60 days | No. It is only a step |
| Page token made from a long-lived user token | No expiry date on the token itself | Backup only. It dies if you change your Facebook password, remove the app, or lose the Page. [Long-lived access tokens](https://developers.facebook.com/docs/facebook-login/guides/access-tokens/get-long-lived), updated 30 Jun 2026 |
| System user token | Can be non-expiring. The generate-token API also offers 60 days, and some businesses are forced to use 60 days | **Yes.** It is not tied to your password. [Marketing API authentication](https://developers.facebook.com/docs/marketing-api/get-started/authentication) (24 Jun 2026) says this token does not expire. [Install apps and generate tokens](https://developers.facebook.com/docs/marketing-api/system-users/install-apps-and-generate-tokens) documents Never versus 60 days |
| Instagram Login user token | About 60 days, then refresh | No. Extra moving part. The Page is already linked, so use Facebook Login and the system user |

Pick **Never** if the dialog offers it. If Meta only offers 60 days, HQ replaces it before day 50 and the Telegram alert fires at day 45. The token is shown once. It goes in the server environment. It does not go in git, in this file, or in a Telegram chat.

## B. Meta Business Suite, by hand, once a week

This is the bridge, and it is also the fallback if the test post is not public.

There is no CSV upload for a week of photo posts. Creator Studio moved into Business Suite ([help](https://www.facebook.com/business/help/2501187360199777)). The bulk tool Meta documents now is **Bulk upload reels**, and that help page says the upload goes to the Facebook Page, not to Instagram ([How to bulk upload reels](https://www.facebook.com/business/help/563248174101110)). The full body of that page did not load as text in this session; the steps and the Instagram exclusion are from Meta’s own search extract of that URL. It is the wrong tool for a JPEG anyway.

What you do, from [How to schedule and manage posts for your Facebook Page](https://www.facebook.com/help/389849807718635), opened this session:

1. Set the computer’s time zone to Alberta (`America/Edmonton`) before you start. The help page says every scheduled time uses your current time zone. A PC set to another zone will post at the wrong hour.
2. Switch to the Bookfront Page.
3. Click **Meta Business Suite** in the left menu.
4. Click **Create post** under the Page’s profile picture.
5. Add the JPEG and the caption. In the composer, include the Instagram account as well as the Page when both are offered. (The Page help article is written for the Page. Planner also shows the linked Instagram account: [Use Planner](https://www.facebook.com/business/help/1678733516458988).)
6. Next to **Scheduling options**, turn on **Set date and time**.
7. Pick 8:00 AM or 2:00 PM on the right day. Click **Schedule**.
8. Open **Planner** and confirm the post sits on that day. Options there are edit, duplicate, reschedule, move to drafts, or delete.

The same help page: you can schedule from **20 minutes to 29 days** ahead. A Monday batch covers the next seven days. Fourteen posts (two a day) fit in that window. The 29-day sentence is on the Facebook Page article. If Instagram refuses a date the Page accepts, schedule that one closer in. Do not assume a second number.

A second help page with the same toggle, aimed at the Suite composer, is [How to save, schedule or reschedule posts](https://www.facebook.com/business/help/2223502627919449). Its text did not load here. The steps above are the ones that did.

HQ’s part of the bridge: send you a list for the week. Each line is the date, 8:00 or 14:00, the file name, and the caption. You upload and press Schedule. HQ cannot press Schedule for you.

## C. Free tiers of other schedulers

Checked this session. None of them beat the API for “twice a day, every day, no fee, no weekly chore.”

### Buffer — free, but the queue is 5 days at our pace

[buffer.com/pricing](https://buffer.com/pricing), pricing page text read this session. Buffer says prices last changed in November 2025.

- Free is $0. Up to 3 channels. **10 scheduled posts per channel at a time.** When one publishes, a slot opens. 1 user. Instagram business accounts are on the automatic-publishing list.
- Two posts a day fill 10 slots in five days. A full week is 14 posts on Facebook and 14 on Instagram. Someone has to come back mid-week and add more. That is not unattended.
- Paid Essentials is US$6 per channel per month, or US$5 if billed yearly, for channels 1 to 10. Two channels would be about US$10 to US$12 a month. We do not need it.
- Reels and carousels: automatic publishing is on every plan, including Free ([Buffer pricing and features](https://support.buffer.com/articles/buffer-pricing-and-features-6pJrOPuzIt), Instagram scheduling rows). Instagram posts, Reels, and Stories can publish automatically on a professional account ([Scheduling Instagram posts, reels, stories, and notifications](https://support.buffer.com/articles/scheduling-instagram-posts-reels-stories-and-notifications-3XA98S9Q5p)). That article allows up to 20 images and videos in a carousel. An older Buffer article still says 10 ([article 657](https://support.buffer.com/article/657-scheduling-instagram-posts-and-reels)). Our daily post is one JPEG, so the disagreement does not matter. Music on a Reel needs the Instagram account connected through the Facebook Page.

Connecting Buffer is still a sign-up and an approval of Meta access for a company that is not us. Skip it.

### Later — no free plan

[later.com/pricing](https://later.com/pricing/), opened this session. The page says “Free for 14 days” and lists Starter, Growth, and Scale. It does not list a $0 plan. The text extract did not include the dollar figures (they may be drawn as images). The limits in the table were readable:

- Starter: 1 social set (8 profiles), **30 posts per profile per month**, auto-publish on.
- Growth: 2 social sets, 180 posts per profile per month.
- Scale: 6 social sets, unlimited posts.
- The post count includes Reels, Stories, and carousels, and a post counts when you schedule it, not when it goes out (FAQ on that page).
- Auto-publish includes Instagram posts, Instagram Stories, Instagram Reels, Facebook posts, and Facebook Reels (the Social posts row).

Thirty a month is not two a day (about 60) on one profile. Starter would run out. Write-ups dated November 2026 put Starter at US$25 a month or US$18.75 billed yearly. Treat that dollar figure as second-hand until you read the price card yourself. Either way it is not free. Skip it.

### Metricool — free plan is 20 posts a month

[metricool.com/pricing](https://metricool.com/pricing/), opened this session.

- Free: $0 or €0. 1 brand. All networks except LinkedIn and X. **Schedule up to 20 posts per month.**
- The same page shows paid Starter as both “from $20 / up to 5 brands for $20” and “from $25 / up to 5 brands for $25” in different blocks, and “from €16” in the euro block. Do not budget from that page until the toggle you see settles on one number. The free cap of 20 is repeated and is the number that matters.
- Two posts a day is about 60 a month. The free plan covers about ten days. The feature table lists Reels and Stories analytics and auto publication; the checkmarks did not come through as text, so this note does not claim Reels are included on Free. It does not matter. Twenty posts cannot carry the calendar.

### Postiz — free to install, same Meta app, more machinery

[gitroomhq/postiz-app](https://github.com/gitroomhq/postiz-app) is AGPL-3.0. The readme says the cloud product is a subscription with a 7-day trial, and the open-source install is free apart from the server. Self-hosting needs Postgres, Redis, and Temporal ([system requirements](https://docs.postiz.com/self-host/installation/system-requirements)). Facebook and Instagram need a Meta developer app that you create ([provider overview](https://docs.postiz.com/self-host/providers/overview)). Instagram feed posts, carousels, Reels, and Stories are supported ([Instagram provider](https://docs.postiz.com/self-host/providers/instagram), and the [posting-rules page](https://docs.postiz.com/general/platforms/overview) updated 29 Nov 2026).

That is the same token and the same Standard-access question as option A, plus a large app on the VPS. A short job that calls Graph is the faster free path. Do not stand Postiz up for two posts a day.

## What you click (the API path)

Do this in one sitting, on a computer, logged in as the person who manages the Bookfront Page. Labels move. Where a click was not on an official page, it is marked.

1. Open [developers.facebook.com/apps](https://developers.facebook.com/apps). If Meta asks you to register as a developer, do that. The Instagram overview says you must register before you create an app. **(The register screens were not re-walked.)**
2. Create an app. Type: **Business**. Use case: the Pages one. The Pages API create-app page (14 May 2025) calls it **Manage everything on your Page**. Also add **Instagram API setup with Facebook login** (products table on the Instagram overview, 29 Oct 2026).
3. Do not click **Become a Tech Provider**. Do not start App Review. Do not switch any permission to Advanced access. Leave them on Standard.
4. Confirm the app dashboard has **no** Development/Live toggle. Business apps do not have one (app dashboard doc, 17 Apr 2026). If you do see that toggle, the app is the wrong type. Delete it and start again. Do not flip it to Live.
5. Open [Business settings](https://business.facebook.com/settings/). Under **Users**, click **System users**. Click **Add**. Name it `Bookfront poster`. Role: **Employee**, not Admin. An employee only gets the assets you assign. Steps match [Access tokens for Meta technologies](https://developers.facebook.com/docs/pages/access-tokens/) and the system-user generate pages.
6. **Assign assets.** Assign the Bookfront Page only (id `1531466693386139`), not every asset in the portfolio. Give it full control of that Page, or, if the dialog lists tasks, tick `CREATE_CONTENT`, `MANAGE`, and `MODERATE`. Those are the three tasks the Posts guide checks. **(The dialog’s exact checkbox labels were not on the developer page.)** Also assign the new app to this system user, with permission to manage the app, which the same access-token page asks for before **Generate token** works.
7. Click **Generate token** (the page also says **Generate new token**). Choose the new app. Expiration: **Never** if it is offered. If the only choice is 60 days, take it and tell HQ, so the day-45 reminder exists. Tick only: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `pages_manage_engagement`, `pages_read_user_engagement`, `instagram_basic`, `instagram_content_publish`. Because the Page role comes from Business Manager, Meta’s publishing table also names `ads_management` and `ads_read`. Tick those two as well, since the condition matches us. Do not tick anything else.
8. Copy the token once, into the server environment, yourself or by a channel that is not Telegram. Telegram keeps the chat. Git must not have it. This file must not have it. Meta shows it once. If it is lost, generate another and revoke the old one in the same System users screen.
9. Optional check you can do without pasting the token anywhere else: open [Access Token Debugger](https://developers.facebook.com/tools/debug/token), paste it there, and confirm it says Never (or 60 days) and that the Page is in scope. Then close the tab.
10. Tell HQ the token is in place. HQ runs the test in the next section. You open a private window, logged out, and confirm the Facebook post and the Instagram post are both visible. Then we delete the test or leave it if you like it. If either one is invisible to a logged-out browser, say so. HQ stops the API and you keep the Business Suite steps. We do not file a review.

## What HQ automates

The job runs on the **VPS** (the Hostinger box that already serves the site), as a cron. It does not run on the RTX PC. That PC makes the pictures (`scripts/daily-picture.mjs` in VideosEditing) and it can sleep. Instagram will not publish a container made the night before, so something that is awake at 8:00 and 14:00 has to send it. The VPS is that machine.

Clock: `America/Edmonton`. 08:00 and 14:00 local. In winter that is 15:00 and 21:00 UTC. In summer it is 14:00 and 20:00 UTC. The cron uses the zone name, not a fixed UTC hour.

How it reads the week: a folder on the server, outside the git repo, for example `/var/bookfront-social/`. One folder per day:

- `2026-12-02/0800.jpg` and `2026-12-02/0800.txt`
- `2026-12-02/1400.jpg` and `2026-12-02/1400.txt`

The `.txt` is the caption, nothing else. HQ copies the finished JPEG and the caption from the PC onto that folder any time before 7:30 AM. The job does not read Telegram for the files. Telegram stays the alarm.

What the cron does, every five minutes:

1. If a file pair exists and Facebook is not yet scheduled, call the Page photos (or feed) edge with `published=false` and `scheduled_publish_time` set to 08:00 or 14:00 `America/Edmonton`, inside the 10-minute-to-30-day window. Store the returned post id. Facebook then publishes even if the VPS is down at 8:00.
2. At 08:00 and at 14:00, for Instagram only: put the JPEG on a short-lived public https URL, create the container, wait until `status_code` is `FINISHED`, call `media_publish`, store the media id, delete the public copy. Poll about once a minute, and not for more than five minutes, which is what Meta’s guide asks.
3. If the Facebook schedule call was rejected, publish Facebook at the same time as Instagram.
4. Never post twice. If an id is already stored, skip. If the server died after Meta accepted the call but before the id was saved, look up the Page’s scheduled posts and the Instagram media before creating another one.
5. If a slot is still unpublished 45 minutes later, send one Telegram message: the date, 8:00 or 14:00, Facebook or Instagram, and Meta’s error code. No token, no app secret, no caption if the caption is not needed to fix it. If the server was down for more than three hours, do not dump the missed post late in the day. Skip it and send the same alert.
6. At 19:00 local, if tomorrow’s folder is missing, one Telegram warning so the pictures can be copied before morning.
7. If the token is the 60-day kind, Telegram once at day 45: “Meta token needs a new one before day 60.”

The public JPEG URL is unlisted and removed after publish. It is not a page on bookfront.ca.

HQ does not build this until you have done the clicks and the card is in Ready. The card is `WEB-108` in the Backlog. This session did not add the job, the folder, or an environment variable.

## Risks

- **Token leak.** A system user token with `ads_management` can touch ads. Employee user, one Page, token only in the server environment, revoke from Business settings if a laptop is lost.
- **Token death.** Password changes do not kill a system user token. Removing the system user, the app, or the Page does. A 60-day token just expires. The day-45 alert covers that.
- **Invisible test post.** Covered above. That is the gate. Business Suite is the same-day fallback.
- **Account flags.** Two posts a day through the official API is ordinary. Browser bots and unofficial auto-posters are what get Pages restricted. Do not use them. Do not retry in a loop that creates a second live post.
- **Wrong clock.** Business Suite uses the computer’s time zone. The API path uses `America/Edmonton` on purpose so a laptop set to another zone cannot shift the posts.
- **Page Publishing Authorization.** If Meta asks, complete it. It is a Page check, not a weeks-long app review.
- **JPEG and a public URL.** A PNG or a file only on the PC will fail Instagram. The copy step onto the VPS is what makes the URL possible.
- **Third parties.** Buffer, Later, and Metricool are allowed, and they are the wrong shape for a free unattended week. Postiz does not remove the Meta setup.

## Not done

No Meta app, no system user, no token, no test post, no Buffer/Later/Metricool/Postiz account, no cron, no change to the website.
