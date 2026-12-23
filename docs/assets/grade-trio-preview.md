# Grade Weft three-device staging preview

**Not published or final imagery.** The animation is ready for staging; the iPad slot is now updated to the physical build 514 capture; the iPhone and Duo remain earlier real references with known differences. Keep the visible preview notice until their final source captures are verified.

## Models

- Duo: existing site rig, unchanged SHA-256 and geometry; same autonomous orbit/fold/renderer.
- iPad: company normalized CC BY 4.0 iPad Pro 13 M4 silver, SHA-256 verified against company manifest; landscape.
- iPhone: company normalized CC BY 4.0 iPhone 15 Pro Max, SHA-256 verified; portrait source rotated as an entire assembly with portrait display UV compensation. No geometry replacement.
- The site adds only the two existing company-normalized GLBs, not the original downloads; see [source and attribution](grade-device-sources.md). The public credits page includes both source links and modification details.

## Reference display images (preview only)

| Runtime slot | Current real reference | Pending required real capture |
| --- | --- | --- |
| assets/grade-weft/models/tablet-hdr.webp | Grade Weft 1.0 (514), physical iPad Pro, English HDR + five-view preview with green connected indicator, 3200×2400 source home-514-513-media/Raw/02-hdr-five-view.png, SHA-256 a5f617d358b280d6bf2312d80c1cb55c1d4d0ced6da89635d20b9a7871d3818f; WebP scales to 2000×1500 | Verified current capture, no replacement needed |
| assets/grade-weft/models/phone-log.webp | Build 480 Debug iPhone 18 Pro simulator English LOG screenshot 02-log.png, SHA-256 625e036a1b8942119226a917d143b903f512a7e196307e5f6bfe9f0268d53139 | Current physical iPhone 15 Pro Max landscape LOG capture |
| assets/grade-weft/custom.webp | Existing physical Duo 1.0 (480) linked YRGB curve screenshot; see grade-weft/captures.json | Current physical Duo unfolded inner portrait curves + dual monitoring |

Use genuine screenshots only. Replace asset paths in the trio scene in assets/catalog.js if new files are named differently, keep the current layout and the texture aspect logic. Do not replace the old standalone Duo curve scene asset just to update the trio. Record actual source/build/device SHA-256 before public deployment. No app UI was generated or reconstructed.

## Validation

Chrome/WebGL initial and normalized-model previews at 1440px and 390px resolved the six scene tabs, the three actual meshes and textures with no horizontal overflow. The iPad moves forward from behind; the iPhone enters from the left and the articulated Duo migrates right into open portrait. Screen-only changes retain the existing pose state and common animation clock. Reduced-motion / no-WebGL fallback uses the three genuine screenshot references rather than pretending to be the 3D models.

Final preview checks: both viewport sizes reported WebGL ready with all three actual meshes loaded; measured stage/visual/control rectangles were identical when switching Three devices → LOG at 1440×920 and 390×844. Reduced-motion fallback loaded all three images and hid WebGL at both sizes. The reference preview badge is visible. The normalized source GLB hashes are:

- iPad: 9903e00df1273ff09801e7beab1ccbc16a50a059b04c6caaa59303a520abf99f
- iPhone: c93244778ef69fa851f222c86c8cfb06a7b3b8fe23b10cd66ff2a756351b170d
- unchanged Duo: 8ff17c05f2c73a4fcdc86b1c0c8f9c1f92bc80d6bcfe3aa674e4f029a901586e

2026-12-24: actual iPad English HDR + five-view was updated and the desktop/mobile and reduced-motion checks were repeated without changing the animation. The prior iPhone simulator image and English Duo single-view curves remain explicitly reference-only.
