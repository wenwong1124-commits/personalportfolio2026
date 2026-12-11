# Wendy Wong portfolio

A static site for GitHub Pages, served at wendywongux.com (see `CNAME`). There is no build step.

## What is here
- `index.html` is the landing page. `About.html`, `Contact.html` and the case studies sit next to it.
- `assets/` holds styles, scripts, images and videos. Uploaded photos and videos are in `assets/uploads/`.
- `ds/` and `_ds/` hold the design system styles and fonts.
- `image-slot.js` and `image-slots.state.json` show the photos placed in image frames.
- `assets/static-*.js` run the interactive parts: the contact form and flip card, the About fact rotator, and the HKFYG step explorer, needs quiz and pathway.

Every page was pre-rendered to plain HTML from the Design canvas artifact "Wendy Wong Portfolio".

## Deploy
Settings, Pages, Source: deploy from a branch, `main`, root folder. Keep `.nojekyll`: without it GitHub skips the `_ds` folder.

## Local preview
Run `python3 -m http.server` in this folder and open http://localhost:8000. Opening files directly with file:// will not load the placed photos.
