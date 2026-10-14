# Wendy Wong portfolio

Static site. No build step.

## Deploy on GitHub Pages
1. Create a repo and upload every file and folder from this zip to the root, including the hidden files `.nojekyll` and `.image-slots.state.json`.
2. Settings → Pages → Source: Deploy from a branch → `main` / root.
3. The site opens at `index.html`, which forwards to `Landing.dc.html`.

`.nojekyll` is required: without it GitHub skips the `_ds` folder (styles and fonts) and the dotfile holding the placed photos.

## Local preview
Run `npx serve .` or `python3 -m http.server` in this folder. Opening files directly with file:// will not load photos.
