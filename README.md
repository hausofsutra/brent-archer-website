# Brent Archer — Author Website

Static HTML/CSS/JS site. No build step, no framework.

---

## File Structure

```
brent-archer-website/
├── index.html            Home page
├── about.html            Author biography
├── rain-city-tales.html  Rain City Tales series
├── black-rock-cult.html  Black Rock Cult series
├── standalones.html      Standalone novels + anthologies
├── events.html           Events (Google Sheets powered)
├── connect.html          Social media + retailers + contact form
├── css/
│   └── style.css         All styles — colors/fonts in :root at top
└── js/
    └── main.js           Nav, mobile menu, events loader
```

---

## Hosting on Netlify (Recommended)

Netlify is free, deploys from GitHub, and powers the events self-service system.

1. Push this folder to a GitHub repository
2. Go to netlify.com > Add new site > Import from GitHub
3. No build command needed — just set publish directory to `/`
4. Connect the custom domain `brentarcher.net` in Netlify > Domain settings
5. Update DNS at your registrar to point to Netlify (they provide instructions)

---

## How Brent Updates Events (Google Sheets)

This is the self-service system for Brent to add/edit events without touching code.

### Setup (one time — done by webmaster)

1. Create a new Google Sheet
2. Set up Row 1 with these exact headers:
   ```
   Date | Event Name | Venue | City | State | Ticket URL | Poster URL
   ```
3. Add the existing events (see below for data)
4. Go to **File > Share > Publish to web**
5. Select **Sheet1** and **Comma-separated values (.csv)**
6. Click **Publish** — copy the URL
7. Open `js/main.js` and paste the URL on this line:
   ```js
   const EVENTS_SHEET_URL = 'PASTE_URL_HERE';
   ```
8. Commit and push — events will now load from the sheet

### Date Format

Always use `YYYY-MM-DD` format in the sheet (e.g., `2027-02-27`).
Events before today automatically move to "Past Events."

### How Brent Adds an Event

1. Open the Google Sheet (bookmark it for him)
2. Add a new row:
   ```
   2027-02-27 | Swoon & Sin | JupiterNEXT | Portland | OR | https://ticket-link.com |
   ```
3. Save — the site updates automatically within minutes

### Current Events (paste into sheet)

| Date | Event Name | Venue | City | State | Ticket URL | Poster URL |
|---|---|---|---|---|---|---|
| 2026-11-28 | Jingle Bell Book Bash | We Be Book'n | Monroe | WA | | https://brentarcher.net/wp-content/uploads/2026/11/Jingle-Bell-Book-Bash-We-Be-Bookn-Monroe-WA-November-28-2026.png |
| 2026-12-06 | Holidays and HEAs | Beguiled Books | Seattle | WA | | https://brentarcher.net/wp-content/uploads/2026/11/Beguiled-Books-Dec-6-2026.png |
| 2026-12-12 | We're Going Down With Our Ships | | Olympia | WA | | https://brentarcher.net/wp-content/uploads/2026/11/Going-Down-With-Our-Ships-Dec-12-2026-Olympia-WA.png |
| 2027-02-27 | Swoon & Sin | JupiterNEXT | Portland | OR | | |
| 2027-07-10 | Emerald City Romance Reader Event | South Seattle College | Seattle | WA | | |
| 2027-10-02 | NW Book Fair | Heathman Lodge | Vancouver | WA | | |
| 2027-10-14 | Hollywood Gliterature | Hollywood Roosevelt Hotel | Hollywood | CA | | |

---

## Contact Form

The form on `connect.html` needs a form service to function.

**Easiest option — Netlify Forms (free, included with Netlify hosting):**

1. Add `data-netlify="true"` to the `<form>` tag in `connect.html`
2. That's it — Netlify intercepts submissions and emails them

---

## Swapping Images

**When new Rain City Tales covers are ready:**

Each book card in `rain-city-tales.html` has a `<!-- TODO: Replace with redesigned cover -->` comment above the `<img>` tag. Replace the `src` URL with the new image file path (e.g., `images/rain-city-tales/officers-siren.jpg`).

**Logo and headshot:**

Both currently load from the WordPress server. Before retiring WordPress:
1. Download the files from the WordPress media library
2. Place them in an `images/` folder
3. Update the `src` attributes — search for `brentarcher.net/wp-content/uploads` to find all references

**All WordPress image references to replace:**
- Logo: `Brent-Archer-logo-Large.png`
- Headshot: `1O6A0112.jpg`
- Event posters (3 files in `events.html`)
- Book covers (all current covers used as placeholders)

---

## Adjusting Colors / Design

All colors and fonts are CSS variables in `css/style.css` at the very top in `:root {}`.

```css
:root {
  --color-bg:    #0d1117;   /* main background */
  --color-gold:  #c9a447;   /* primary accent */
  --color-wine:  #7d2248;   /* secondary accent */
  --color-text:  #f0ece4;   /* body text */
  /* ... */
}
```

Change any value there and it cascades through the entire site.

---

## SEO Notes

- Each page has unique `<title>`, `<meta name="description">`, and Open Graph tags
- Schema.org JSON-LD markup on home and about pages
- Events page has Event structured data hint
- All images have descriptive `alt` text
- Semantic HTML throughout (`<article>`, `<section>`, `<nav>`, `<main>`, `<footer>`, etc.)
- `<link rel="canonical">` on every page

**To improve SEO further:**
- Add a `sitemap.xml` (Netlify has plugins for this, or generate manually)
- Add `robots.txt`
- Submit to Google Search Console after launch
