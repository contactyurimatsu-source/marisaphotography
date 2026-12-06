# Maris — Photography

Portfolio website for freelance event and business photography. Plain HTML, CSS and JavaScript, no build step.

## Pages

- `index.html` — homepage: cover, the three series, featured story, travel link, contact
- `about.html` — about me
- `travel.html` — personal travel photographs

## Publishing with GitHub Pages

In the repository on GitHub, go to **Settings → Pages**, set **Source** to **Deploy from a branch**,
choose **main** and **/ (root)**, and save (once). After that, every push to `main` updates the site.

## Adding photos

Put web-sized copies (about 2400 px wide, JPEG) in `images/` and change the `src` in the HTML.
Keep originals out of the repository: GitHub refuses files over 100 MB, and large files make the site slow.
Files in `images/placeholders/` are stand-ins until real photos are ready.

## Fonts

Manrope and Libre Caslon Display, both under the SIL Open Font License (see `Fonts/`).
