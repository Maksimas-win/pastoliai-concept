# Pastoliai — design concept

Independent, non-official Lithuanian website concept for visual and functional evaluation, not a production storefront. The live company sites are unchanged. Services and catalogue categories are based on the public ES Baltic websites; catalogue prices, stocks, certifications and technical specifications are intentionally omitted. The hero is an original AI-generated illustrative concept, not a photograph of an actual company project. The quote preview is client-side only; no personal data, tracking, cookies, or messages are transmitted. No dependencies or build step. Run a static local server or GitHub Pages. Before real launch, secure owner approval, confirm company data, rights and accessibility, connect a real consent-aware submission backend, preserve the original URL migration map, replace noindex and robots only for the approved production domain.

## Sources
- https://pastoliai.eu/
- https://esbaltic.lt/
- https://esbaltic.lt/projektai/daugiabucio-renovacija-2/
- https://esbaltic.lt/projektai/darzelio-renovacija/
- https://esbaltic.lt/projektai/individualaus-kotedzo-statyba/

## QA
qa.cjs tests Chromium and WebKit across 320, 361, 375, 390, 430, 768, 800, 850, 1024 and 1440 px, including no-JS mode and network isolation. Run with an existing Playwright installation using PLAYWRIGHT_MODULE, optionally CHROME_PATH and AXE_PATH for axe-core. No dependencies are required for the website itself.
