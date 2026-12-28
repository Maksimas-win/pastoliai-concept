# PASTOLIAI 04: Šiluma ir aukštis

Neoficiali lietuviška dizaino koncepcija. Sujungia 01 („Aukščiau kasdienybės“) ir 03 („Miestas kinta“) koncepcijas ir prideda termoviziją.

- `index.html`: visas tekstas, kvartalo SVG, katalogas, eskizas. `style.css`, `app.js` (pasirinkimai, eskizas), `stage.js` (WebGL2 scena). Be priklausomybių ir be build žingsnio.
- Reikia HTTP serverio arba GitHub Pages: atidarius per file:// naršyklė neleidžia WebGL tekstūrų, todėl rodoma statinė versija.
- Be WebGL2, praradus kontekstą arba su prefers-reduced-motion rodoma statinė versija. Be JavaScript lieka visas turinys ir nuorodos.
- Vaizdai: 01 ir 03 koncepcijų DI iliustracijos. Šilumos spalvos yra meninis efektas, ne matavimas.
- Kainų, asmens duomenų ir užklausų siuntimo nėra.

Šaltiniai: esbaltic.lt (paslaugos, parduotuvė, projektai, termovizija), pastoliai.eu, viešas Facebook puslapis „Pastoliai Scaffolding“. Tikrinta 2026-12-28.

QA: `PLAYWRIGHT_MODULE=... AXE_PATH=... CHROME_PATH=... node qa.cjs`
