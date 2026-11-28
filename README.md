# Digital Wedding Invitation (Kankotri)

A mobile-first, full-screen, story-style digital wedding invitation built with plain HTML, CSS, and JavaScript. No backend, no database, and no build step required.

---

## 1. Project Structure

```text
├── index.html          # Main story-style invitation
├── styles.css          # Mobile-first (360–430px), 100dvh, scroll-snap & animations
├── app.js              # Scene renderer, URL personalization, music, petals, ICS calendar
├── config.js           # ONE file for all text, events, groups, maps, RSVP & assets
├── generator/
│   ├── index.html      # /generator page for single & bulk WhatsApp guest links
│   └── generator.js
└── assets/
    ├── scene-intro.webp
    ├── scene-haldi.webp
    ├── scene-sangeet.webp
    ├── scene-baraat.webp
    ├── scene-pheras.webp
    ├── scene-reception.webp
    ├── scene-closing.webp
    ├── monogram.png
    ├── music.mp3
    └── og-image.jpg
```

---

## 2. How to Edit `config.js`

Open `config.js` in any text editor and update `window.INVITE_CONFIG`:

- **`couple`**: Groom/Bride names, parents' names, monogram text (`"H & P"` or `"A & M"`), wedding dates, main venue, city, and `#hashtag`.
- **`groups`**: Customize which events each guest group sees:
  - `all`: `["haldi", "sangeet", "baraat", "pheras", "reception"]`
  - `sangeet`: `["sangeet", "reception"]`
  - `reception`: `["reception"]`
  - `defaultGroup`: `"reception"` (used when `?g=` is omitted).
- **`events`**: Update each event's `title`, `tagline`, `dayDate`, `time`, `extraNote`, `venueName`, `mapsUrl`, `calendarStart`, `calendarEnd`, and `theme` (`"light"` for dark ink on bright artwork, `"dark"` for ivory/gold ink on dark artwork).
- **`rsvp`**: Update `whatsappNumber` (with country code, e.g. `"+919876543210"`) and `contacts`.

---

## 3. How to Swap Artwork & Music

Replace the placeholder files inside `assets/` with your own files using the exact same filenames (or update the paths in `config.js`):

- **Scene illustrations**: `900×1600` (9:16 portrait) `.webp` files under ~250 KB each for fast mobile loading.
- **Monogram**: `assets/monogram.png` (transparent PNG, ~512×512).
- **Social preview card**: `assets/og-image.jpg` (1200×630 JPEG) for WhatsApp & Instagram link previews.
- **Background music**: `assets/music.mp3` (recommended 64–128 kbps MP3, trimmed/loopable).

---

## 4. Personalized Guest Links (`/generator`)

Open `/generator` in your browser (e.g. `https://your-site.vercel.app/generator/`):

1. **Single Link**: Enter a guest/family name (e.g., `Aswani Family`), pick a group (`all`, `sangeet`, or `reception`), and click **Copy Link** or **Send on WhatsApp**.
2. **Bulk Links**: Paste multiple guest names (one per line), select a group, and click **Generate Table** to get individual Copy and WhatsApp buttons for every guest.

URL format:
- `/?g=all&name=Aswani%20Family`
- `/?g=sangeet&name=Mehta%20Family`
- `/?g=reception&name=Rohan%20%26%20Priya`
- `/` (defaults to `reception` group)

---

## 5. Deploy Free to Vercel or Netlify

### Option A: Netlify (Drag & Drop)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag the entire `Harsh_prapti_Digital_Invite` folder into the browser.
3. Your site is live in seconds!

### Option B: Vercel (CLI or GitHub)
1. Push this folder to a GitHub repository (or run `npx vercel` in the folder).
2. Import the repo in [vercel.com](https://vercel.com) with Framework Preset **Other** and no build command.
3. Deploy!
