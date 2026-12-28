# PASTOLIAI — Studio 02 / Nuo ryto iki stogo

Independent, unofficial Lithuanian design concept. No production-site changes, no prices, no technical plans or claims, no contact-form submission. The 3D scene is a stylized demonstration, not a scan of a real company site. Any combination of service and equipment requires confirmation by a specialist.

- Five selectable abstract equipment forms; four lighting/time-of-day states; camera drag and buttons; keyboard controls; local enquiry summary optionally shown on the 3D wall.
- WebGL2 scene derived from Claude's original sketch and adapted into the complete page; procedural Canvas 2D fallback if WebGL2 is unavailable or lost; static SVG fallback when JS or graphics are unavailable. Motion only while changing; reduced-motion support. No runtime dependencies or external assets requested automatically.
- The archived example project links come from the public ES BALTIC catalog. The archive illustration reuses the AI concept art from version 01 and is labeled as an illustration, not a company object.
- Sofia Sans and Sofia Sans Extra Condensed, local WOFF2 subsets; licenses in assets/ verified from the official Google Fonts repositories (ofl/sofiasans and ofl/sofiasansextracondensed).
- Source links: https://pastoliai.eu/ and https://esbaltic.lt/. First concept: ../.

## Checks

From tour/ run node --check app.js, node --check model.js, node --check engine.js. QA scripts use the existing Playwright installation (PLAYWRIGHT_MODULE) and Chrome executable (CHROME_PATH); optional AXE_PATH. Run node qa.cjs (8 widths, both Chromium and WebKit, no-JS), and node qa-extra.cjs (normal motion, WebGL context loss/fallback, actual emulated Chromium touch). TOUR_FAST=1 limits widths to 390/1440; TOUR_LIVE=https://maksimas-win.github.io/pastoliai-concept/tour/ tests the published page. Test screenshots/results ignored.

The 3D geometry is abstract not structurally engineered; native physical Samsung/iPhone checks, linguistic review by a native speaker, production pricing/stock and actual backend submission remain outside the prototype scope.
