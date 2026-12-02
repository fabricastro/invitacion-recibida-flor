# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Cloudflare (same pattern as `~/code/personal/bebes-2027`): plain HTML/CSS/JS static assets plus a small Worker for `/api/*`, D1 (SQLite) for the guestbook. Deployed with wrangler.

## Users

Family and friends of Florencia Olivares, mostly opening a WhatsApp-shared link on a phone. Mixed ages, from grandparents to classmates. Their job: learn when and where the two events are, confirm attendance, and leave Flor a congratulations message.

## Product Purpose

A single-page invitation to Florencia's graduation as Licenciada en Kinesiología after five years of study. Success: guests know both dates and places at a glance, confirm attendance on the page, and fill the guestbook with messages Flor keeps.

## Operating Context

- Event 1, the graduation act: 10 December 2026, 19:30, Universidad Católica de Cuyo (San Juan). Entrance on Av. Ignacio de la Roza, to the left of the church. Guests may throw cotillón, not food.
- Event 2, the party: 11 December 2026, 21:30, Alalá Campo, calle Chacabuco between 5 and 6, Pocito. Map: https://maps.google.com/?q=-31.577713,-68.601143. Guests bring their own drinks.
- RSVP happens only on the page (name, party size, choice), stored in D1 and reviewed by Flor in the admin panel. The user dropped the WhatsApp hand-off so Flor has one place to look.
- Song: "La Egresada" – Dj Plaga, Mc Tota & El Turko (Argentine), as a visible Spotify embed. Replaced "I Gotta Feeling" at the user's request for a more Argentine pick.

## Capabilities and Constraints

- Public guestbook: anyone with the link can leave a name and message; messages are shown on the page. Needs abuse protection (honeypot, rate limit) and an owner-side way to remove a message.
- No audio file is hosted; music comes only from the Spotify embed.
- Copy is Spanish (Argentina, voseo), in Flor's own playful voice.

## Brand Commitments

- Pinned by the user: pink and lilac palette; bead-bracelet letter beads (reading "KINESIÓLOGA"; the user dropped "LICENCIADA" because the name already says "Lic."); flower shapes; a graduation-cap animation on her photo. References: `source-assets/inspo-mi-recibida.png`, `source-assets/inspo-marco-kinesiologa.png` (frame "Lic. Florencia Olivares · Kinesióloga").
- Name as shown: "Lic. Florencia Olivares", called Flor.

## Evidence on Hand

- Photos: `source-assets/flor-ramo.png` (flowers + thesis), `source-assets/flor-tesis.png` (thesis), `source-assets/flor-defensa.png` (thesis defense, with a classmate).
- No childhood photo was supplied for this page; do not invent one.

## Product Principles

1. The two dates and places must be readable in seconds on a phone.
2. Confirming attendance is one tap.
3. It should feel like Flor: playful, warm, a little cheeky.
4. Guests' messages are the keepsake; treat them with care.
