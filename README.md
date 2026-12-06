# Joshua Ebinisi | Personal Portfolio

A responsive, mobile-first portfolio website showcasing my work in quantitative analytics, software engineering, algorithmic trading, and community leadership.

## Overview

This project serves as my digital resume and project showcase. It is dark with a single orange accent, no gradients, soft rounded cards, and a space-themed intro loader. The page is built around a mountain: each layer of the mountain below the snow cap is a clickable "camp" that jumps to a section, and an altitude tracker counts down as you scroll toward base camp in Houston.

The camps, top to bottom:
1. **PNC Quant Analytics:** My Summer 2026 Quantitative Analytics Internship at PNC Bank.
2. **Data for Good Hackathon:** The JPMorganChase x NBPA project.
3. **Programs:** SEO Tech Developer LITE and CodePath.
4. **Projects:** ThesisLedger, the Governance AI News Bot, and the two backtesters.
5. **Trading Desk:** Backtesting scripts, order flow analysis, and the strategy ledger.
6. **Content:** A UGC portfolio with a Talking head and Faceless switch (`#talking-head` and `#faceless` open each side), plus my lifestyle short-form content.
7. **Leadership:** NSBE Co-Finance Chair, Streetwise Georgia, and Earth Savers.
8. **Base Camp:** The big "Things the resume leaves out" card (travel carousel, flying, markets, jazz, comedy, soccer, history, and a question form), with a small resume strip and QR code underneath.

Small touches: achievement toasts as you reach each camp, scroll reveals, tilt and magnetic hover effects on fine pointers, and a light and dark toggle. Projects, programs, the strategy logbook rows, the two camp cards at the top, and every travel card get an orange pushout on hover, and a click pulls the card out so you can drag it to spin it 360, tap it to flip it, or move the mouse to tilt it under a glow. Everything respects `prefers-reduced-motion`.

## Tech Stack

* HTML5, hand-authored (no frameworks, no build step)
* CSS3 (fluid typography, one orange accent, flat colors only)
* Vanilla JavaScript in `main.js`
* Typography: Archivo Narrow and Archivo (free stand-ins for Pragmatica) and Roboto Mono

## Notes

* `assets/resume-qr.svg` is a QR code for `https://joshuaebinisi.com/Joshua%20Ebinisi%20Resume.pdf`. If the resume file is ever renamed, regenerate the code.
* The UGC section only shows numbers that were read from dashboards and are dated. Earnings, program terms, and the faceless account handles stay off the page.
* Each logbook row carries its description in a `data-desc` attribute, which the pulled card shows.
* Anything with a `data-pull` attribute (plus `data-pull-group` to set which cards the arrows step through) becomes a pull card. The travel cards use it.
* Travel pictures live in `assets/travel/`. A card lists its pictures in `data-photos` (file names without the extension, separated by `|`) and their captions in `data-alts`, and `data-video` (with `data-video-alt` for the captions) adds one or more clips at the end, separated by `|`. Each photo needs `name.jpg` (about 900px wide) and `name-t.jpg` (a 240px thumbnail), and a clip needs `name.mp4`, `name-poster.jpg` and `name-t.jpg`. The first photo is the card cover, the strip under the carousel dots shows the thumbnails for whichever place is in the middle, and the pulled card lets you switch between them. A card without `data-photos` keeps its state mark.
* Add `data-video-first` to a travel card to let its first clip lead instead of the photos. The cover then uses that clip's poster, the clip plays muted and looping while the card is hovered, and the pulled card starts it muted with the controls there to turn sound on. Pittsburgh uses this.
* Photos were resized and their metadata (including location) was stripped with ffmpeg before they went in. Do the same for new ones, for example `ffmpeg -i in.jpg -map_metadata -1 -vf "scale=900:-2" -q:v 4 out.jpg`.
* The carousel starts on the next stop (Guatemala) and then follows the order of the cards in `index.html`. Any trip that is only planned uses the globe photo (`assets/travel/globe.jpg`) as its cover, and the strip under the dots still says there are no photos yet.
* The UGC contact is one plain button under the UGC card that opens a `mailto:` link, kept apart from the tabs and the social buttons.
* The flight clip sits in the Flying tile (`assets/travel/flight.mp4`). It is a pull card (`.lo-air__card`, group `flying`), a muted clip that plays in the tile while it is on screen and pulls out on a click with its caption about trusting and enjoying the moment. The tile also carries a line on what Josh loves most about flying.
* The tiles in the left-out card run Travel, Flying, History, Markets, Soccer, Jazz, Comedy, then the question form. Pairs sit side by side and stretch to the same height, so move a whole `<section class="lo-tile">` to reorder them. The Jazz clip is `assets/travel/jazz-club.mp4`, a pull card (`.lo-snap--clip`, group `jazz`, "Jazz bars I visited") that holds the clip and the Blues Alley photo (`jazz-set`), with thumbnails to switch between them.
* The two analytics screenshots on the faceless side live in `assets/ugc/` (metadata stripped). Each is a pull card (`.ugc-shot__card`, group `analytics`), so it pushes out on hover and pulls out whole on a click. The two sit in a row capped at 34rem wide (`.ugc-shots` in `styles.css`), so raise or lower that number to make them bigger or smaller. `data-base="assets/ugc/"` points a card at that folder instead of `assets/travel/`. The empty space beside them holds four number tiles (`.ugc-shotfacts`) read straight from those two dashboards and dated, so when a screenshot is swapped for a newer one the four tiles need the new numbers and dates too.
* The `portfolio-clickable-and-design` skill (in the user skills folder, `~/.claude/skills`) explains how to make something clickable (pull cards, carousels, tap-to-open rows) and the design rules. Type `/portfolio-clickable-and-design` in a new session to use it.
* History is a second carousel built from the same `carousel()` function in `main.js` as Travel. Both loop, the next arrow on the last card goes back to the first and the previous arrow on the first goes to the last. Each stop is a `.hist__stop` button with its own `data-photos`, so a new one only needs a photo and a short line of text.
* The "What surprised you about me the most?" form builds a `mailto:` link from the email address already on the page, so nothing is stored and no third party is involved. If a hosted form service is wanted later, swap the handler in the question block near the end of `main.js`.
* The Music tile links to the Spotify playlist, with the tracking parameters (`si`, `utm_source`, `pi`) trimmed off the copied share link. Its four jazz styles (`.lo-genres`) sit side by side as small pills (they wrap on a narrow screen), and the artists drop down under the row on a mouse hover, on keyboard focus, or on a tap. Only one panel is open at a time, and it waits a moment before closing so the mouse can cross from the pill down to its panel. Each artist name in a panel is a Google search link (`https://www.google.com/search?q=Name+Here`, opens in a new tab), so a new artist is one more `<a class="lo-link">` in that `<dd>`. A closed panel is `visibility: hidden` so its links stay out of the tab order, and a panel stays open while a link inside it has keyboard focus.
* The altitude tracker at the bottom left follows the scroll in both directions. The camp count is how many camps have gone past the reading line, so it falls again when you scroll back up. Base Camp holds Houston's 80 ft, and the Let's build together section carries the altitude down to 0 ft at the very bottom of the page.
* The stick man on the mountain (`#peakMan`) stands by the flag with an arm in the air, and says the name when hovered there. Pointing at layer 01 to 08 slides him down to that layer's slope (`MAN_TRAIL` in `main.js`, the last stop is the top edge of layer 08 so he never sinks into the mountain), pointing higher makes him climb back with braced legs and pulling arms, and when nothing is pointed at he waits on the layer of the furthest camp you have reached (the same camps that colour the layers), then goes back up to the flag once all eight are done. The clouds drift across the picture (`cloudPass`). Every layer turns the orange-brown `is-seen` colour once its camp has been reached, so the mountain is fully coloured after all eight.
* The sun in the mountain picture (`#peakSky`) shines in and out with a soft ring that swells and fades, and it swaps for a moon at night. Day is 6 am to 6 pm on the visitor's own clock, and `main.js` checks again every minute so the two cross fade if someone stays on the page. The moon follows the real phase, so it is a full moon around the full phase and a crescent the rest of the month (lit on the right while it grows and on the left while it shrinks). Add `?sky=night` or `?sky=day` to the address to preview either one.
* The hero star field (`#heroStars`) scales with the size of the hero, about one star per 8,000 square pixels with at least 60 and at most 160, and a few of them are larger. In light mode the stars switch to a deeper grey and a slightly bigger dot so they still read on the pale page.
* Clips play by themselves while they are in front of you, muted and looping, and stop when they scroll away (`autoplayInView` in `main.js`). Put `data-autoplay` on a `<video>` to opt it in, the Flying and Jazz clips have it and the Pittsburgh card cover clip uses the same helper. A clip that is left running stops by itself after 5 plays in a row (`MAX_PLAYS` and `limitPlays` in `main.js`), in the page and in a pulled card, and it starts again when it scrolls out of view and back, or when someone presses play. Pressing pause keeps a clip paused until it has scrolled out and back, the controls still turn the sound on, and nothing autoplays with reduced motion or Data Saver on.
* The intro loader is dark by default and opens in light mode if the visitor left the site in light mode (the theme is set before first paint from `localStorage`). The stars in the loader and the hero roam a wide loop (up to about 30px sideways and 55px up) in both modes.
* The altitude tracker at the bottom left is a link back to the top (`#hud`, `href="#top"`). It has a dotted line under the arrow and altitude and a tip that says Back to the top.
* The top bar can be hidden with the small arrow at its right end (`#navHide`), and a Show bar pill (`#navShow`) in the top right brings it back. The choice is remembered in `localStorage` as `navHidden`, and the inline script in the `<head>` applies it before first paint.
* A card can keep a picture hidden until it is pulled out. Put `data-pull-photo="assets/work/name.jpg"` on it (with `data-pull-photo-alt` for the description and `data-pull-photo-pos` such as `50% 72%` to choose which part of a tall photo shows in the 5 by 4 frame), and `build()` in `main.js` adds the picture at the top of the pulled card. Nothing shows on the page itself, and the file only starts downloading when the card is pointed at or focused. The PNC and Data for Good camp cards and the Streetwise Georgia row use this, with files in `assets/work/` (metadata stripped, 900px wide).
* History now has seven stops, in order of year. Washington National Cathedral (1907) sits between Georgetown and Dumbarton Oaks. Georgetown uses the Healy Hall photo.
* The year in the footer is set from the visitor's calendar by `[data-year]` in `main.js`, so it turns to 2027 on its own with no scheduled edit. The 2026 inside the markup is only the fallback.
* Page views are counted by Vercel Web Analytics, added as the two small script tags at the end of the `<head>` in `index.html`. The site has no build step, so the `@vercel/analytics` npm package (made for Next.js and bundlers) is not used, and the plain HTML version Vercel documents for static sites does the same job. The script lives at `/_vercel/insights/script.js`, which only exists on the Vercel deployment, so a local preview shows one harmless 404 for it. Analytics also has to be switched on once in the Vercel project (Analytics tab, Enable) before any numbers show up.
* The site deploys on Vercel from pushes to `main`, with DNS at Cloudflare. `joshuaebinisi.com` is the main address and `www.joshuaebinisi.com` redirects to it (a `www` CNAME to `cname.vercel-dns.com` in Cloudflare, plus the www domain added in the Vercel project's Domains settings).
* The Projects row now has six builds. The two newest (the BTC options Heston model and the Treasury yield curve bond pricer) link to `joshuaebinisi/btc-options-pricing` and `joshuaebinisi/bond-yield-curve` with a See More link. Both repositories are public, with tests that pass and a README that shows how to run them.
* The resume strip at the bottom of Base Camp is a pull card (`data-pull="Resume"` with `data-pull-no="Pocket version"` on `.resume-strip`). Clicking it pulls out a narrow card with the QR code big and centred, the title, one line about pointing a phone camera at the code (`.resume-strip__note`, hidden on the page itself) and the Open resume PDF button, which still opens the PDF on its own. The pulled layout is `.pull__body--resume` in `styles.css`.
* The pulled card has an orange glow (`.pull__glow`) and a silver diagonal line (`.pull__shine`). The line follows the mouse over the card, sweeps across while the card turns, and when nobody is pointing at it a sweep crosses every 5.2 seconds (`idleSweep` in `main.js`, off with reduced motion).
* Notes that only help the site's owner stay out of the page copy. The email form has no line under the button about how it works, only the messages that appear after Send is pressed, and the UGC screenshots carry only the tip about clicking them.
* The Talking head side of the UGC switch has two buttons under the campaign card, Let's work together and Let's hop on a call. Both jump to the contact section at the bottom (`#contact`), so no social handle or email address sits on that side.
* The History cards open as pull cards like the travel ones, and each carries a `data-url` that adds a "Visit the website" link to the pulled card.
* The mountain art is a flat SVG in the hero of `index.html`. The camp list (names and altitudes) lives in the `data-camp`, `data-alt`, and `data-name` attributes on each section.

## How to Run Locally

Since this is a static frontend project, running it is straightforward.

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/joshuaebinisi/joshua-ebinisi-portfolio.git](https://github.com/joshuaebinisi/joshua-ebinisi-portfolio.git)

   cd joshua-ebinisi-portfolio

2. **Run the bat file after each change**
``` terminal
nodemon --watch index.html --watch styles.css --exec "sync.bat"

3. **Update the Github from Locally**
git add .
git commit -m "Update portfolio"
git push origin main

