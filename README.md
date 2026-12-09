# Studio A1 — Premium Salon & Make Up Studio — website + admin panel

Salon at College Square, near Cuttack Sweets Stall, Ranihat Colony, Cuttack, Odisha 753003 (contact: Sweta Mishra).
Node 20 · Express 5 · SQLite (better-sqlite3) · EJS templates. No build step.

## Run locally

```bash
npm install
npm start            # http://localhost:3000   admin: http://localhost:3000/admin
```

Default admin login: **admin / studioa1@123** — change it after the first login (Admin → Change password),
or set `ADMIN_USER` / `ADMIN_PASSWORD` before the first start.
Data lives in `data/studioa1.db` (set `DATA_DIR` to move it). Uploaded photos and videos go to `public/uploads/`.

## What's included

**Website**
- Home page:
  - Plum and magenta hero with a photo collage and the Google rating card (4.9 from 711 reviews).
  - "Book in a minute" bar, service groups and most-booked services.
  - Meet the team, gallery, Google reviews, visit us with a map, and a call-to-action banner.
- Services & Prices: 12 services in 4 groups (Hair, Skin & Face, Hands & Feet, Makeup & Bridal), each with its own page.
- Gallery: 12 photos (looks and salon) with filters, about page and offers page.
- Academy: hidden from the menu, footer and sitemap until a course is added in the admin.
- Book an Appointment:
  - Live free time slots (3 per slot, 10 AM–8 PM, changeable in the admin).
  - At the salon or at home / venue.
  - General questions.
  - Spam trap and rate limit.
- WhatsApp and call buttons everywhere, plus a sticky bottom bar on mobile.
- SEO: page titles and descriptions, BeautySalon structured data, sitemap.xml and robots.txt.

**Admin panel (`/admin`)**
- Dashboard: today, tomorrow, new requests and the status pipeline.
- Appointments:
  - Filters, day diary, search, CSV export and adding phone bookings.
  - Clash warnings when a slot is double-booked.
  - Status, price, advance, assigned stylist and private notes.
  - One-tap WhatsApp messages: reply, confirmation and reminder.
- Edit everything on the site: services and prices, offers, team / stylists, gallery, videos, reviews, courses,
  and website content (phone, address, hours, booking times, hero text and photos, about text, rating, social links, announcement).

## To confirm with the client

1. **They already have a website.** Ask for its address, to compare content and avoid duplicate listings (and maybe move the domain to this site).
2. **Logo.** The "MJ" crest and "STUDIO A1" wordmark were redrawn from the signboard and wall. Ask for the original logo file.
3. **Prices** for every service. All show "Ask for price" now.
4. **Opening hours and weekly holiday.** Booking defaults to 10 AM–8 PM every day, with 3 clients per slot.
5. **Services:** is it a ladies salon or unisex (some Google reviewers are men)? Add men's services if needed. Confirm the full list (e.g. nail art, waxing types, keratin brands).
6. **Home / venue makeup:** shown as an option for bridal bookings. Confirm or switch it off.
7. **Phone and WhatsApp:** the site uses 79910 47222 (from the lead form). The signboard shows a different number. Confirm which to show.
8. **Team:** stylist names and photos (reviews mention "Dev"), and the owner's name for the About page.
9. **Instagram / Facebook links**, email.
10. **Reviews:** 4 genuine Google reviews are shown (two were cut off by Google and end with "…"). More can be added in the admin.
11. **Photos:** the photos are screenshots, so quality is limited. Ask for original photos, especially of hair work, and permission to show the clients in the bridal photos.

## Deploying on Vercel

Set the environment variables `SESSION_SECRET` (a long random string), `ADMIN_PASSWORD` and `NODE_ENV=production`.

**Note:** Vercel's file system is temporary. Appointments, admin edits and uploads are stored in `/tmp` and **will be lost**
when the server restarts. For real use, host it on a VPS or Render/Railway with a persistent disk, or move the
database to a hosted service (e.g. Turso) and uploads to cloud storage.
