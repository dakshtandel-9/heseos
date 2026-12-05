# /advantage media

Made on 2026-12-04 for the Heseos Advantage page, from the "Heseos Advantage" brochure (15 pages).

| File | Source |
| --- | --- |
| map-dots-v2.svg | Dot-matrix map drawn from Natural Earth 1:50m land (public domain), Mercator, longitude 33–143° E, latitude 42° N down. Replaces map-dots.svg, which was traced by hand and placed countries wrongly. The page's pins use the same projection, so they sit on the real cities. |
| hardware-film.mp4, hardware-film-720.mp4 (film no longer used) | Higgsfield: Kling 3.0 pro, 6 s macro-to-wide of the 4M glass touch panel. Its middle (1.0–3.6 s) was replaced by a second 5 s Kling clip made from that film's own frames, joined with 0.2 s crossfades. Re-encoded for scroll scrubbing: H.264, a keyframe every 4 frames, no B-frames, no audio, faststart (CRF 22 at 1080p, CRF 24 at 720p). |
| hardware-poster.webp, hardware-still.webp | First and last frames of hardware-film.mp4. The still is shown with reduced motion. |
| app-home.webp, app-brand.webp | The real Heseos app (home screen, and home screen with the brand header), cut from the brochure's phone images (pages 4 and 14). |
| dash-tickets.webp, dash-shems.webp, dash-ads.webp | The real web dashboards (Ticket raising, SHEMS, In-app advertising), cut from the brochure's laptop images (pages 8–10). No longer shown: the page redraws them in code (app/components/advantage/DashScreens.tsx) with the same panels and figures. Campaign names, ad costs and chart series there are illustrative. |
| heseos-mark.webp, heseos-lockup.webp | The official Heseos mark and "HESEOS Lighting Ahead" lockup, keyed from a 500 dpi render of the brochure cover. |
| phone-frame.webp, phone-frame-v2.webp | Higgsfield GPT Image 2.6: a black smartphone photographed on a green screen; the screen and background were keyed to transparency so the real app shows through. v2, the one the page uses, has the bezel repainted solid black, because the generated bezel had a stray grey line. |
| laptop-frame.webp | Higgsfield GPT Image 2.6: an open silver laptop on a green screen, keyed the same way, for the dashboards. |
| laptop-open.mp4, laptop-closed.webp | Higgsfield: Kling 3.0 pro, 5 s, from the closed laptop to laptop-frame.webp with its screen off. Trimmed 0.55 s and encoded for scroll scrubbing like the hardware film. The poster is the first frame. |
| protect.webp | Higgsfield GPT Image 2.6: dark mountain backdrop for "Data protection", after the brochure's page 12. |
| closing-room.webp | Higgsfield GPT Image 2.6: empty dark living room for the back cover, after the brochure's page 15. |

Coded screens: the security view inside the Data protection phone (SecurityScreen in Screens.tsx) and the three laptop dashboards (DashScreens.tsx). Every phone shows a real app screenshot from the brochure.
| hardware-panel.webp | Crop of hardware-still.webp (the polished 4M panel render), edges faded to black. Shown in the Hardware Advantage section in place of the touch-4m.webp photo. |
