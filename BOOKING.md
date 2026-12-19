# Booking and payments plan

This is how bookings work on the Vedara Resort site today, and how to grow them into confirmed bookings with online payment through Razorpay (or another Indian gateway) without changing what guests see.

> **Update:** phase 2 is live. The booking API runs at `https://vedara-api-81pa.onrender.com` (repo `Arshofficial/vedara-api`) with a Postgres database. The site uses it for live availability and 48-hour holds, and falls back to `availability.json` when the API is asleep. See `PLATFORM.md`.

## What is live now (phase 1)

The **Book** section on the home page (`#book`) runs entirely in the browser. It has no server.

1. **Space and date.** The guest picks a space (marriage hall, puja hall, pool deck and lawns, or the whole estate), a slot (morning, evening or full day) and 1 to 3 days. The calendar shows the next 12 months from `availability.json`:
   - green dot: free
   - gold dot: one slot left
   - grey dot: someone has it on hold
   - struck through: booked

   Clashes follow the venue's real rules: the whole estate clashes with every space, and a full day clashes with morning and evening.
2. **Details.** Name, phone, optional email, guest count (checked against the space's capacity), occasion, add-ons (décor, catering per plate, residences, DJ) and notes.
3. **Review and book.** An itemised estimate with 18% GST and a 25% advance, and a request reference such as `VR-270121-K4QX`. The guest sends the request in one tap:
   - **WhatsApp**, with every detail pre-filled to the management's number
   - **email**, pre-filled the same way
   - **a phone call**

   The **Pay advance online** button is visible but switched off, with a note that the team will share a payment link. Requests the guest sends are remembered on their device under "Your requests on this device".

What to edit:

| What | Where |
|---|---|
| Phone, WhatsApp number, email | `CONTACT` at the top of `booking.js` |
| Spaces, capacities, rates | `SPACES` in `booking.js` |
| Add-ons and prices | `ADDONS` in `booking.js` |
| GST, advance %, hold hours, months shown | constants under `ADDONS` in `booking.js` |
| Booked and held dates | `availability.json` (one line per booking: `date`, `space`, `slot`, `status` of `booked` or `hold`) |

All rates, dates and contacts in the repo now are **placeholders for the pitch**.

Limits of phase 1: availability is only as current as the last edit to `availability.json`, requests reach the team only if the guest presses send, and no money moves.

## Phase 2: booking backend

Add a small API service on Render next to the static site, for example `api.vedararesort.in`. Node (Express or Fastify) or Python (FastAPI) both work. Use Render Postgres for storage.

**Data model**

- `spaces`: id, name, capacity, rates per slot (the server's rate card is the only one that counts)
- `bookings`:
  - ref
  - space, slot, start date, days
  - guest name, phone, email, guests, occasion, add-ons, notes
  - status: `requested` → `held` → `confirmed` → `completed` / `cancelled`
  - quote (amounts in paise), hold expiry, source, timestamps
- `payments`:
  - booking ref
  - Razorpay order id, payment id
  - amount, status, raw webhook payload, timestamps
- `blackouts`: dates the owners close for maintenance or family use

A unique constraint on (space, date, slot), with the whole-estate and full-day rules enforced in one transaction, stops two people taking the same slot.

**API**

- `GET /availability?from=&to=` returns the same shape as `availability.json`. Point `booking.js` at it by changing one `fetch` URL.
- `POST /requests` stores the request, places a hold for 48 hours and notifies the team. Notifications can go by WhatsApp Business API (for example Interakt, Gupshup or AiSensy), by email, or both. It returns the ref.
- `POST /orders` re-checks availability, recomputes the amount from the server rate card, and creates a Razorpay order for the advance. It returns `{ id, amount, currency }`.
- `POST /verify` checks the Razorpay signature and returns `{ ok }`.
- `POST /webhooks/razorpay` is the source of truth for payment status (`payment.captured`, `payment.failed`, `refund.processed`).
- Admin: a password-protected page for the management to:
  - see the calendar
  - confirm, edit or cancel bookings
  - add offline bookings and blackouts
  - send a payment link for the balance

## Phase 3: online payment with Razorpay

**Flow**

1. The guest reaches step 3 and taps **Pay ₹… advance online**.
2. `booking.js` loads Razorpay Checkout and calls `POST /orders` with the request. The server, not the browser, decides the amount.
3. Razorpay Checkout opens: UPI, cards, net banking, wallets.
4. On success, the browser sends `razorpay_order_id`, `razorpay_payment_id` and `razorpay_signature` to `POST /verify`. The server checks the HMAC-SHA256 signature of `order_id|payment_id` with the key secret.
5. The webhook `payment.captured` marks the booking `confirmed`. Then the server:
   - sends the guest a receipt and GST invoice
   - sends the team a WhatsApp or email alert
6. The balance is collected later with a Razorpay Payment Link sent from the admin page. Refunds go through the Razorpay refunds API according to the cancellation policy.

**Switching it on in the site.** The checkout code is already in `booking.js`. Add this before `booking.js` loads:

```html
<script>window.VEDARA_PAY = { provider: 'razorpay', key: 'rzp_live_XXXX', createOrderUrl: 'https://api.vedararesort.in/orders', verifyUrl: 'https://api.vedararesort.in/verify' };</script>
```

Only the public Key ID goes in the page. The key secret and webhook secret live in the API service's environment variables on Render, never in this repo.

**Before Razorpay will activate a live account**

- Business KYC: PAN, GST registration, bank account, business proof.
- Website pages Razorpay checks for:
  - Terms and conditions
  - Privacy policy
  - Cancellation and refund policy
  - Contact us, with an address, phone and email
  - Pricing that is visible on the site (the estimate covers this)
- A real domain on HTTPS. Render gives HTTPS by default, and a custom domain can be added in Render's settings.
- Test end to end with `rzp_test_` keys first.

Other gateways (Cashfree, PayU, Stripe India) follow the same order → checkout → verify → webhook pattern. Only `payOnline()` in `booking.js` and the API's order and verify routes would change.

## Rules to agree with the owners

- Advance percentage (25% now) and when the balance is due (15 days before the event now).
- How long a request holds a date without payment (48 hours now).
- Cancellation and refund slabs (the site says the advance is refundable up to 90 days before; adjust).
- Final rate card, GST treatment (venue hire and catering can attract different rates), and whether add-ons are booked online or only quoted.
- Who receives alerts, and on which WhatsApp number.
