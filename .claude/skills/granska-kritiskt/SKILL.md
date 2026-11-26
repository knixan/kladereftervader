---
name: granska-kritiskt
description: 'Steg 6 i arbetsflödet: granska en ändring kritiskt på fyra axlar: A klädråd och väderlogik (rätt råd för vädret, gränser, ordning, avrundning, prognos), B målgruppen och tillgänglighet (texter, bilder, kontrast, tryckytor, förutsägbarhet), C integritet och säkerhet (plats, lagring, API-nyckel, policy, headers), D PWA och Android (service worker, manifest, bygget). Graderar fynd P0–P3 och prövar varje fynd innan rättning. Use after /granska-mot-planen, or when the user asks to review critically. Triggers on "granska kritiskt", "kritisk granskning", "red team", "är det här rätt", "/granska-kritiskt". Not a general bug hunt: that is /code-review.'
---

# Granska kritiskt

`/granska-mot-planen` frågar "gjorde vi det vi sa?". Det här steget frågar "är det vi sa
**rätt**, för barnet som ska klä på sig?". En plan kan vara uppfylld och rådet ändå fel.

## 1. Vad granskas

Jobbet sker på `main` och användaren committar själv. Diffen är därför:

- argumentet om det finns (`HEAD~3`, en commit, `#12`: commits med `#12` i meddelandet),
- annars det som inte är committat: `git status --short` och `git diff HEAD`. Nya filer
  syns inte i `git diff`, läs dem direkt.

Läs planfilen om det finns en. Kör bara de axlar diffen rör:

| Axel                                 | Rörs när diffen har …                                                                                          |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| **A. Klädråd och väderlogik**        | `temperatureTips.ts`, `getWeatherTip`, `useWeather.ts`, prognosen, `ClothIcon`, `public/klader/`, `public/icons/` |
| **B. Målgruppen och tillgänglighet** | `.tsx`, `globals.css`, texter, bilder, färger, fel som visas                                                    |
| **C. Integritet och säkerhet**       | plats, `localStorage`, cookies, `fetch`, miljövariabler, `next.config.ts`, integritetspolicyn, ny tjänst        |
| **D. PWA och Android**               | `src/sw.ts`, `manifest.ts`, `public/manifest.json`, `next.config.ts`, `package.json`, `public/.well-known/`     |

## 2. Axlarna, vad som granskas och mot vad

**A. Klädråd och väderlogik, mot `AGENTS.md` § Vädret och klädreglerna**

- Räkna exempel för hand med tal på båda sidor om varje ändrad gräns (4° och 5°, 23,4° och
  23,6°, kod 610 och 611, vind 9,9 och 10 m/s) och jämför med vad koden ger.
- Ordningen i `getWeatherTip`: kan ett nytt block fånga väder som ett tidigare eller
  senare block skulle ha tagit? Slask före snö, åska först.
- Avrundningen: väljs bilden från samma avrundade tal som visas?
- Prognosen: ger den samma råd som huvudkortet för samma väder?
- Varje klädnyckel finns i `ClothIcon`, och varje bild finns i `public/`.
- Är rådet rimligt för ett barn i Sverige den dagen? (Shorts vid 22° men regn? Mössa i
  dimma vid 12°?) Ett tveksamt råd är en fråga till användaren, inte en egen ändring.

**B. Målgruppen och tillgänglighet, mot `AGENTS.md` § Målgruppen**

- Texter: korta, konkreta, en sak per mening, du-tilltal, inget bildspråk, inga
  förkortningar, inga råa fel. Läs dem högt: förstår en tioåring med språkstörning?
- Förutsägbarhet: inga nya animationer, inget som hoppar när datan laddas.
- Kontrast räknad för vit text på varje vädertoning ändringen rör (4,5:1, stor fet 3:1).
- Bilder och ikoner har svensk `alt`/`title` som säger vad de visar.
- Mobil: 320 px utan sidscroll, tryckytor minst 48 px.
- Skärmbilderna från `/granska-i-appen` är underlaget: titta på dem igen med de här
  frågorna.

**C. Integritet och säkerhet, mot `AGENTS.md` § Integritet och säkerhet**

- Sparas något nytt på enheten, eller skickas platsen eller sökningen någon ny väg? Står
  det i integritetspolicyn, med nytt datum?
- Platsen frågas bara efter klick. Nekad plats hanteras.
- Inga nya hemligheter i `NEXT_PUBLIC_`. Sökord kodas i URL:er (`encodeURIComponent`).
- Fel från API:t eller webbläsaren når inte användaren rått.
- Ny extern domän finns i `remotePatterns`/CSP.

**D. PWA och Android, mot `AGENTS.md` § PWA och Android**

- `npm run build` går igenom (webpack). `public/sw.js` byggs, och är gitignorerad.
- `id`, `start_url`, `scope` och `assetlinks.json` oförändrade, eller ändrade med
  användarens ja.
- Kan en gammal service worker cacha en gammal version av rådet? Kontrollera vad som
  precachas och om en uppdatering når användaren.

## 3. Underagenter, bara när diffen är stor

Är diffen stor (många filer, flera axlar) kan en underagent (`general-purpose`) ta en
axel. Högst tre samtidigt. Ge den bara: diffkommandot, planfilens sökväg, axelns frågor
ovan och raden "Granska bara, ändra inga filer, starta inga skills eller agenter."
Aldrig din egen sammanfattning av arbetet: poängen är en läsare som inte skrev koden.

## 4. Gradera, och pröva varje fynd

- **P0** fel klädråd för vädret (vinterbild i värme, shorts i minus, inget "gå in" vid
  åska), plats eller data som skickas eller sparas utan att policyn säger det, appen
  startar inte
- **P1** något som inte går att göra (söka, Min plats, prognos), en sparad plats som inte
  kommer tillbaka, text som inte går att läsa (kontrast), tom klädikon
- **P2** synligt fel som barnet eller föräldern märker (otydlig text, layout på telefon,
  bild som inte matchar gradtalet vid en gräns)
- **P3** kantfall, kosmetik, förbättring

Ett fynd är **bekräftat** först när du reproducerat det (med ett konkret väder eller en
skärmbild) och hittat varför. Avvisar du ett fynd: säg mekanismen som gör att det
fungerar, inte bara att det fungerade där du tittade. Behövs ett beslut som bara
användaren kan ta (t.ex. vilket plagg som passar): lägg det under "Frågor".

## Ut

```
## Granska kritiskt, <axlarna som kördes>
P0/P1/P2/P3 per fynd: vad · var (fil:rad eller skärmbild) · regel (AGENTS.md §) · bekräftat ja/nej
Avvisade: <fynd>, <varför det inte håller>
Frågor: <beslut som behövs från användaren>
Inte granskat: <axel>, <varför>
```

Rätta bekräftade P0 till P2. Sedan steg 6 i `/arbetsflode`.

Ett fel som är värt ett test blir ett test, inte en rad här. Den här skillen ska vara
lika kort om ett år.
