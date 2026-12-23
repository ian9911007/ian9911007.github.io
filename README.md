# Ian Chen · Apps

Public, buildless official website. Only public website assets belong here, never application source, secrets, private user data, installers or model files.

- Home: `/`
- Support directory: `/support/`
- Product: `/apps/<stable-product-slug>/`
- Every product has independent `/support/` and `/privacy/` pages.
- First migration: Nostalgia Album. Preserve old ChatGPT Site and App Store URLs until next approved app release.
- GitHub Pages: main branch / root. Future products only publish verified, approved content.
- Software binaries and Sparkle feeds remain in separate `software-releases`; do not move updater URLs here.

## Content verification
`docs/migration.json` records original privacy/support main-content digests. Migrated text and contact information remain unchanged. Original host-injected Cloudflare script is intentionally not copied. Website styling/navigation are new.

## Motion gallery preview
- Homepage: the showcase can display scenes from any registered App; the overview below it lists each App once.
- To add an App: add a record and scenes in `assets/catalog.js`, add product, support and privacy pages under `apps/<slug>/`, and provide an icon. Set a scene's `image` to its own art for the default image treatment. Reuse palette tokens or define a new theme in `assets/site.css`.
- Homepage and product pages reuse `assets/gallery.js`; the product page filters by its `data-catalog`. Support and privacy routes and existing policy copy are preserved. License/privacy-sensitive content must be reviewed separately before changing.
- Screen media uses the installed and verified 2.3.3 (190) simulator demo. Both screens are captured directly from the Duo simulator; cover, reading, paper and effects all use its real UI. See `assets/duo/captures.json` and run `python3 docs/assets/verify-release-media.py` and `python3 docs/assets/verify-capture-ui.py` (Pillow + FFmpeg) before preview deployment. The chassis adapts Pikkme Studio’s independently authored CC BY 4.0 model in Blender, checking the open/closed proportions and materials against Apple’s public specifications. Three.js controls the hinge and pointer/touch tilt. The static fallback shows actual screenshots. See `/model-credits/` for attribution and changes.
- Preview with `python3 -m http.server --bind 127.0.0.1 8769`. Keep production on GitHub Pages `main`; do not push previews to that branch.

### Duo geometry QA
- Sources: Apple technical specs (open 164.6 × 117.8 × 5.2 mm; closed 84.1 × 117.8 × 11.3 mm) and Star White product photos. The source asset is a third-party 3D recreation, not Apple CAD, and is not certified dimension-for-dimension.
- Blender preparation recipe: `docs/assets/prepare-duo-model.blender.py`; use `--background --factory-startup --disable-autoexec` for the licensed source .blend. Imported GLB holds independent hinge, left, and right pieces, with art replacement on display polygons only. Attribution is visible in the preview footer.

### Five-scene motion storyboard

Chapters advance only after their video ends or the final frame of their animation sequence has played. From Tent Mode, close to the portrait cover, play the native cover swipe, then unfold and resume the first chapter.
1. Hold the cover for three seconds, play the original recorded left swipe into another book, unfold onto the exact first frame of the native page-turn footage, then play it at captured speed.
2. Show the actual native paper picker and selection state without web-drawn boxes. Cycle five settled native paper frames with the menu fully closed.
3. Show the fully visible original effects UI, then cycle native settled effects.
4. Layer two photos from the current native spread for the website's moving-photo demonstration. Write 日光 stroke by stroke over the native blank page; the website simulates the pen pressure and lift between strokes.
5. Use an outer-display Duo simulator recording. Its built-in fan stays in the lower-right camera corner and it turns pages entirely within the App. The inactive inner panels are black in the 3D model. The local capture fixture supplies the required hinge/orientation input; it does not alter product rendering.

The website preserves the licensed hardware model and soft, continuous gradients. The media manifest pins current release provenance; older captures and generated menu overlays are not served. The public site is Ian Chen’s personal portfolio. It includes attributed independent 3D work and simulator captures; no source recordings or prior drafts are published.

### Grade Weft

The product and its independent support and privacy pages are at `/apps/grade-weft/`. The website publishes the companion Bridge download and clearly labels the App Store release as pending; do not add an App Store link until the public listing is verified. The two curve images are authentic Duo pre-release interface captures from the documented Grade Weft Store v1 build 473 master set (hero.png and 8.png), resized to WebP for the site. Their captions explicitly identify the capture provenance; they do not depict the standard iPhone or iPad layout. The approved mobile icon was taken from the Grade Weft branding export. Only these public derivatives are copied to the site; the source video, application source and credentials remain outside this repository.
