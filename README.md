# Maris — Photography

Portfolio website for freelance event and business photography. Plain HTML, CSS and JavaScript, no build step.

## Pages

- `index.html` — homepage: cover, the three series, featured story, travel link, contact
- `about.html` — about me
- `travel.html` — personal travel photographs

## Publishing with GitHub Pages

The workflow in `.github/workflows/static.yml` publishes the site every time `main` is pushed.
In the repository on GitHub, **Settings → Pages → Source** must be set to **GitHub Actions**.

If a deploy fails, don't use "Re-run jobs": a re-run finds the artifact from the first attempt as well
and fails with "Multiple artifacts named github-pages". Start a fresh run instead
(Actions → Deploy static content to Pages → Run workflow), or push a new commit.

## Adding photos

Put web-sized copies (about 2400 px wide, JPEG) in `images/` and change the `src` in the HTML.
Keep originals out of the repository: GitHub refuses files over 100 MB, and large files make the site slow.
Files in `images/placeholders/` are stand-ins until real photos are ready.

## Fonts

Manrope and Libre Caslon Display, both under the SIL Open Font License (see `Fonts/`).
