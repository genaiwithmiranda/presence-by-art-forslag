# Presence by Art – förslag till ny webbplats

Ett designförslag till en omgjord [presencebyart.se](https://www.presencebyart.se), byggt med [Astro](https://astro.build) som en statisk sajt.

**Demo:** https://genaiwithmiranda.github.io/presence-by-art-forslag/

## Sidor
Start, Metoden, Tjänster, Ledarutbildning, Forskning, Frågor, Om oss och Kontakt.

## Köra lokalt
Kräver Node 22 eller senare.

```bash
npm install
npm run dev
```

Öppna sedan http://localhost:4321/.

## Publicering
Demon ligger på grenen `gh-pages`. Efter ändringar: kör `npm run publicera`, som bygger sajten och lägger upp den på nytt.

## Var saker ligger
- `src/pages/` – sidorna
- `src/components/` – avsnitten på sidorna
- `src/styles/global.css` – all stil
- `src/scripts/site.js` – meny, animationer och formulär

## Att känna till
- Detta är ett förslag. Rubriker och korta texter som inte finns på nuvarande sajt behöver godkännas.
- Bilderna hämtas direkt från kundens nuvarande bildserver, från Pexels och från YouTube. De behöver sparas som egna filer före en riktig lansering.
- Kontaktformuläret öppnar bara besökarens e-postprogram och skickar inget självt.
