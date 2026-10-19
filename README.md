# Family Mexican Restaurant – Website

A single-page website concept for Family Mexican Restaurant (14186 US-181, San Antonio, TX).
Plain HTML, CSS and JavaScript – no build step. 3D food scenes use [three.js](https://threejs.org) r128 (MIT, bundled in `vendor/`).

## Project structure

```
index.html          Page markup (splash screen, hero, menu, parties, visit)
css/styles.css      All styles, light + dark theme
js/main.js          Paper flags, menu tabs, open/closed status, splash screen
js/food3d.js        3D taco hero, tortilla basket, card tilt
vendor/three.min.js three.js r128
assets/favicon.svg  Site icon
vercel.json         Vercel settings (caching + security headers)
```

## Run it locally

Open `index.html` in a browser, or run a small local server:

```bash
npx serve .
```

## Before showing the client

Search the page for `[` to find placeholders to fill in: prices, a few dish descriptions and catering details.

## Put it on GitHub

```bash
git init
git add .
git commit -m "Family Mexican Restaurant website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/family-mexican-restaurant.git
git push -u origin main
```

(Create the empty repository on github.com first – without a README – then run the commands above.)

## Deploy on Vercel

**From the website:** go to vercel.com → Add New… → Project → import the GitHub repo.
Framework preset: **Other**. Leave Build Command and Output Directory empty. Click **Deploy**.

**From the terminal:**

```bash
npm i -g vercel
vercel        # preview deploy
vercel --prod # production deploy
```

Every push to `main` redeploys automatically once the repo is connected.
