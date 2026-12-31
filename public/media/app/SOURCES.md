# Homepage app showcase assets

Retrieved 2026-11-02. Keep both badge files unmodified.

- `app-store.svg`: https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg
  - Guidelines: https://developer.apple.com/app-store/marketing/guidelines/
  - Preferred black artwork, first in the lineup; at least 40px high with quarter-height clear space.
- `google-play.png`: https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png
  - Official resources: https://play.google.com/intl/en_us/badges/
  - Includes transparent clear space; CSS matches the visible badge height without cropping or altering the file.

Verified destinations (existing `APPS` constants in `lib/site.ts`):

- https://apps.apple.com/us/app/heseos/id6443842270 — HESEOS, developer support at heseos.com.
- https://play.google.com/store/apps/details?id=com.heseos.smart — HESEOS, developer website heseos.com.

The original `/media/products/app-phone.webp` is the only local app interface image. Controls and power previews highlight regions of that same image; they do not simulate switching devices or invent screens. The enlarged view reuses the same asset. The lifestyle photograph is unchanged.

The notification retains the existing “Front door locked / Away scene is on” example and is explicitly labeled a demonstration. Access alerts are supported in `data/products.json` (wooden-door-lock). Voice compatibility and the other six features are documented in that existing catalogue; the store descriptions also confirm remote controls, scenes, power analytics, Alexa and Google Assistant. No live device requests are made.

## App landing page additions (2026-11-03)

- `smart-living.webp`: generated warm contemporary evening living room for the lifestyle section and security illustration.
- `remote-access.webp`: generated photo of a person using a phone away from home; its screen is deliberately blank.
- `phone-stage.webp`: generated neutral architectural backdrop for the genuine app phone asset.

The three source PNGs remain in the local Codex generated-images directory. These WebP files were resized to a maximum width of 1800px and optimized for the page. The hero, feature device card and interactive walkthrough all reuse the authentic `/media/products/app-phone.webp` rather than a generated app interface. The final CTA reuses `/media/home/gen/cta-night.webp`.

## Partner & Installer sections (2026-11-24)
Generated with Higgsfield GPT Image 2.6 (high, 2K, 2 credits each, 8 total), using `/media/products/studio/touch-panel-series.webp` as the product reference. Resized to 1600px WebP.
- `installer-site.webp`: an electrician wiring a glass touch panel in a finished home (Installer section lead photo).
- `installer-site-v3.webp`: `installer-site.webp` reworked with Higgsfield GPT Image 2.6: phone removed from the back pocket (job 595d436e-b409-4d9d-b11f-e73c4a13ef07); tool bag and tools removed, socks instead of shoes, neat uniform (87bcf7ab-d7c5-4b6f-b106-49a35da994af); panel made horizontal (988c9d5d-a2ca-47e2-86d4-ce47bc45a163); then a crop around the panel was edited to match the real 6M touch switch photo `products/touch-6m.webp` (41145fbe-5379-4ae4-abec-0784cfb2d31f, medium 1K) and blended back. Used on `/partners` and `/app`.
- `installer-hands.webp`: close view of hands fitting the panel, tool pouch and phone nearby (Installer detail).
- `installer-hands-v3.webp`: new close-up of an installer's hands fitting the 6M touch panel, no tools or bag. Higgsfield GPT Image 2.6 (high, 2K, 1:1, 2 credits, job c429e080-21c3-486d-86f8-9fd333c5a8ef), reference `products/touch-6m.webp`. Used on `/app`.
- `partner-studio.webp`: a designer showing a phone to a homeowner couple over floor plans and swatches (Partner section lead photo).
- `partner-studio-v2.webp`: panel replaced with the Edge Panel (GPT Image 2.6 high/2K, job 2d3a3b74-4b28-47a0-8d47-0f050f4bbdbb, 2 credits; reference `products/studio/edge-panel-series.webp`), only that area blended into the original; official mark added locally.
- `partner-site.webp`: an architect showing homeowners a mounted panel at a villa site visit (Partner detail).
- `icons/{customer,partner,installer}.png`: the three real app icons, cropped from a device home-screen screenshot.

- apps-hero-trio.webp — /app hero. Higgsfield GPT Image 2.6 (high, 2K, 1:1), referenced on screenshots of the three in-site app screens (Partner, Heseos, Installer); edges faded to black so it blends with mix-blend-mode:lighten. 2026-12-05.
- apps-hero-trio.webp (replaced 2026-12-05): the earlier generated version was too fancy (tilted, glowing, half-empty centre screen). Now a plain straight-on composite of the real in-site app screens (Partner, Heseos, Installer) in matte rounded frames, no AI generation, 0 credits. Canvas 1991x1360.


2026-12-17, Higgsfield GPT Image 2.6 (high, 2K). The 4M touch panel is replaced by a Premium Glass Touch Switch. Illustrative.
- `partner-studio-premium.webp`: edit of `partner-studio-4m.webp`, reference `products/studio/premium-textured-touch-switches.webp`.
- `installer-hands-premium.webp`: edit of `installer-hands-v3.webp`, reference `products/studio/premium-leather-touch-switches.webp`.

2026-12-17: `installer-hands-icons.webp`, `installer-site-icons.webp` are the earlier images with the touch rings replaced by icons from the client's panel icon chart (composited locally, no AI).

2026-12-30: `partner-studio-premium-v2.webp` is `partner-studio-premium.webp` with the misdrawn top-left mark removed and the official mark from `/assets/heseos-logo-white.png` placed bottom right (local, no AI).

2026-12-30: `installer-hands-premium-v2.webp` is `installer-hands-premium.webp` with the logo moved from top left to bottom right, using the official mark (local, no AI).
