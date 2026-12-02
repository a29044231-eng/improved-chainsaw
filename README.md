# Songmail — Cloudflare D1 version

A simple pink song-message website inspired by the basic SendTheSong flow, with Songmail's envelope-opening experience.

## Included

- Create a message for a recipient and attach a song link.
- Optional sender name or anonymous sending.
- Three envelope-opening choices: wax seal, cut-open envelope, or classic opening.
- Unique share link for every Songmail.
- Public Browse page with recipient-name search.
- YouTube and Spotify embeds where supported.
- Pink romantic styling, cursive letter and replayable opening animation.
- Cloudflare Worker API backed by D1.

There are no accounts, profiles, voice notes, guestbooks, reactions, reports, QR codes, scheduled delivery, or email notifications.

## Files

- `src/index.js` — Cloudflare Worker API
- `public/` — website files
- `schema.sql` — D1 schema for a new database
- `wrangler.toml` — Worker and D1 configuration

## Cloudflare setup

1. In Cloudflare, open your existing D1 database and run `schema.sql` only if you are creating a new database.
2. In `wrangler.toml`, keep your existing D1 `database_id` and replace `REPLACE_WITH_YOUR_D1_DATABASE_NAME` with the exact database name shown in Cloudflare.
3. Keep the D1 binding variable named `DB`.
4. Deploy the Worker with the `public` assets directory enabled.
5. Open the Worker URL and test creating a Songmail, copying its link, opening it, and searching for its recipient in Browse.

### If you already ran the previous Songmail SQL

Do not delete or recreate your D1 database. The updated Worker continues to work with the earlier table because it uses the existing `letters` columns and simply stops using the extra columns. Existing guestbook/reaction/report tables may remain in D1, but this website no longer uses them.
