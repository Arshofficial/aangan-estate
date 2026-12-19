# Platform plan: backend, content delivery and film-quality visuals

## 1. What runs where

| Piece | Where | Notes |
|---|---|---|
| Website (HTML, JS, small JSON) | Render static site `aangan-estate`, repo `Arshofficial/aangan-estate` | Render already serves static sites through a global CDN with HTTPS and Brotli compression. |
| Booking API | Render web service `vedara-api`, repo `Arshofficial/vedara-api` | Node 18. Does availability, 48-hour holds, clash protection, Razorpay orders, verification and webhooks, and has the `/admin` page. |
| Database | Render Postgres `vedara-db` | Created by the same Blueprint. **Free Render Postgres expires 30 days after creation**, so move it to a paid plan (from about $7 a month) before real bookings. |
| Films, stills, 3D assets | Object storage plus a CDN (section 3) | Heavy media stays out of both Git repos. |

**Free-plan limits to know:**
- The free web service sleeps after 15 minutes idle and takes about 50 seconds to wake. The site shows the static calendar at once and switches to live data when the API answers.
- For the pitch that is fine. For launch, use the Starter plan (always on).

## 2. Booking flow with the backend (live now)

1. The calendar loads `availability.json` instantly, then `GET /api/availability` from the API. A "Live availability" badge appears once it answers.
2. The guest chooses details and taps **See the estimate**. `POST /api/requests` then:
   - re-checks the slot inside a lock
   - recomputes the price from the server's own rate card
   - holds the date for 48 hours
   - returns the reference

   If the slot was taken a moment earlier, the guest is told and sent back to the calendar.
3. The guest sends the request on WhatsApp or by email, or pays the advance once Razorpay is on. The management sees every request, with contact details and estimate, at `https://vedara-api-81pa.onrender.com/admin`. There they can confirm or cancel requests, and block dates for offline bookings or closures.
4. **Payments.** Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in the API's Render settings. Then:
   - the site's **Pay advance online** button turns on by itself (`/api/config` reports it)
   - the API creates the order, Razorpay Checkout opens, and `/api/verify` and the webhook confirm the booking

   Webhook URL to add in Razorpay: `https://vedara-api-81pa.onrender.com/api/webhooks/razorpay`, with events `payment.captured`, `order.paid` and `payment.failed`, and the secret in `RAZORPAY_WEBHOOK_SECRET`.

Still to add for launch:
- WhatsApp Business or email alerts to the team on each request (Interakt, Gupshup, AiSensy or any SMTP)
- an automatic receipt and GST invoice
- policy pages for Razorpay activation (terms, privacy, refunds, contact)
- a paid database with daily backups

## 3. Content delivery for heavy media

The film on the site today is drawn live in the visitor's browser, so there is little to download, but the quality is capped by what a phone can draw. Film-quality visuals (section 4) are pre-rendered video and images, so delivery matters:

- **Video:** encode to HLS (adaptive bitrate: 360p, 720p, 1080p and 1440p, H.264 plus HEVC/AV1) so phones on 4G start in about a second.
  - **Option A, simplest:** Cloudflare Stream or Bunny Stream. Upload the master file and they handle encoding, the HLS ladder, a player, and Indian edge locations. Bunny is roughly $5–10 a month at this scale.
  - **Option B, cheapest at scale:** Cloudflare R2 (no egress fees) behind a Cloudflare custom domain, with HLS made by `ffmpeg` (already on this Mac).
- **Stills:** AVIF and WebP at 3 widths through `<picture>`/`srcset`, served from the same CDN with `Cache-Control: public, max-age=31536000, immutable` and hashed file names.
- **3D model and characters for the architecture page:** glTF with Meshopt or Draco geometry and KTX2 textures, lazy-loaded per area, from the same bucket.
- **Hero:** a 6–8 second muted loop (about 1.5 MB) plays at once as the poster. **Welcome** streams the full film. The live WebGL film stays as the fallback, so the page still works if the CDN is down.
- **Domain:** a custom domain such as `vedararesort.in`, with the site on `www.` and media on `media.`. It looks professional in the pitch, and Razorpay requires it.

## 4. Film-quality visuals: the realistic route

**What I checked:** the app's connector directory has no 3D, animation or video-generation connector, so the quality jump comes from better tools on this Mac rather than a plug-in. This Mac is an M2 Pro (19-core GPU, Metal), which renders Blender well.

**Recommended: Blender pipeline, scripted by Claude**
1. Install Blender (free, blender.org). Claude builds the estate in Blender from the same approved dimensions with Python scripts, so a plan change is a re-run rather than a remodel.
2. Real materials and light:
   - Poly Haven's free CC0 textures and HDRI skies: marble, terrazzo, plaster, teak, brass, marigold, grass
   - physically based glass for the curtain wall
   - golden-hour and night lighting
3. People:
   - rigged human characters with motion-capture clips (walking, talking, dancing, the pheras), from Mixamo (free with an Adobe account) or a paid Indian-attire character pack
   - crowd scenes use instances
   - this is the biggest visible upgrade, and the one that needs a licence decision
4. Props: free and CC0 libraries (Poly Haven, Quaternius, Kenney) for furniture, plants, lamps and cars. Wedding décor (mandap, flower walls, garlands) is modelled for this project.
5. Render: EEVEE Next for the film (about 2–4 hours for 3 minutes at 1080p on this Mac), Cycles for the hero stills. Output goes to the CDN in section 3.

**To add photoreal people on top:** feed the Blender shots to an AI video model (Runway Gen-4, Kling or Google Veo) as start frames and motion references. This works shot by shot, on your own account. AI clips can drift from the exact architecture, so use them for people-led moments (the pheras, the baraat) and keep the architectural walk-through from Blender.

**Highest-end alternative:** an architectural visualisation studio working in Unreal Engine 5 with MetaHumans, or in Lumion or D5. The plans, Blender scene and shot script above become their brief.

## 5. Order of work

1. ✅ Booking API and database on Render, connected to the site.
2. Floor plans: rebuild both floors once the new drawing arrives, in the model, the film and the Blender scene.
3. Blender scene and first stills, which need your go-ahead to install Blender.
4. Film render, HLS encode, CDN and the hero loop.
5. Razorpay keys, alerts and policy pages, then a paid database and plan for launch.
