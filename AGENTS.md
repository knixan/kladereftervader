# Regler för AI-agenter i det här repot

Skriv på **svenska**: UI-texter, kommentarer, felmeddelanden, kanban-kort och commit-meddelanden. Variabel-, funktions- och komponentnamn är på engelska (`WeatherCard`, `getTemperatureTip`). Klädnycklar och bildfiler är svenska ord utan å/ä/ö där det går (`mossa`, `gummistovlar`), URL:er på svenska (`/om`, `/integritetspolicy`).

## Vad är Kläder efter Väder?

En väderapp som säger **vad du ska ha på dig**. Användaren söker en stad eller trycker _Min plats_ och får vädret just nu, en stor bild av kläderna, en kort mening ("Kallt ute. Ta på vinterjacka …") och klädikoner. Under det: prognos senare i dag och de närmaste dagarna.

**Målgruppen är barn och unga med intellektuell funktionsnedsättning (IF), autism eller språkstörning**, och deras föräldrar och pedagoger. Det styr allt: texterna, bilderna, hur förutsägbar appen är och hur stora knapparna är (se § Målgruppen).

Appen har inga konton, ingen databas och ingen egen backend. Den körs som webb och som **PWA**, och finns som Android-app (TWA, `public/android/`, `public/.well-known/assetlinks.json`).

| Del     | Teknik                                                                   |
| ------- | ------------------------------------------------------------------------ |
| Ramverk | Next.js 16 (App Router), React 19, TypeScript 5                          |
| UI      | Tailwind CSS v4 (ingen shadcn, inget komponentbibliotek), `react-icons`  |
| Väder   | OpenWeather API 2.5 (`/weather` och `/forecast`), hämtas från klienten   |
| Lagring | Cookie `last_city` (`cookies-next`) och `localStorage` – bara på enheten |
| PWA     | Serwist (`@serwist/next`, service worker i `src/sw.ts`)                  |
| Paket   | **npm** (`package-lock.json`) – inte pnpm                                |

### Struktur

```
src/app/                 Next-filer: page.tsx (startsidan), om/, integritetspolicy/, layout, manifest, robots, sitemap
src/components/          appens komponenter (PascalCase-filer: WeatherCard.tsx, ClothIcon.tsx, Forecast.tsx …)
src/hooks/useWeather.ts  hämtar väder från OpenWeather, sparar senaste plats, och innehåller getWeatherTip
src/lib/temperatureTips.ts  temperaturgränserna → text, bild, färg och kläder (en sanningskälla)
src/types/weather.d.ts   typer för OpenWeathers svar
src/sw.ts                service worker (Serwist), avstängd i dev
public/klader/           de stora klädbilderna, en per vädertyp (kallt.png, regn.png, åska.png …)
public/icons/            klädikoner som inte finns i react-icons (halsduk, gummistövlar …)
```

### Gör så här

- **Klädregler är rena funktioner.** Logik som väljer råd utifrån väder (`getWeatherTip`, `getTemperatureTip`) ska inte röra React, `fetch`, `localStorage` eller `Date.now()` – den tar in värden och returnerar ett råd. Då går den att testa. `getWeatherTip` ligger i dag i `useWeather.ts`; flytta den till `src/lib/` när ett kort ändå rör den.
- **En sanningskälla för gränserna.** Temperaturgränser, texter, bilder och klädlistor finns bara i `TEMPERATURE_BRACKETS` (`src/lib/temperatureTips.ts`) och i väderblocken i `getWeatherTip`. Kopiera aldrig en gräns eller en text till en komponent.
- **Varje klädnyckel måste finnas i `ClothIcon`.** En nyckel i `clothes` som saknas i `switch`-satsen i `src/components/ClothIcon.tsx` visar ingenting, utan fel. Ny nyckel → ny `case` med svensk `title`/`alt`.
- **Hämtning från OpenWeather** sker i `useWeather.ts`. Lägg nya anrop där (eller i en funktion i `src/lib/` som hooken anropar), inte i komponenter. Sökord i en URL kodas med `encodeURIComponent`.
- **Komponenter** ligger i `src/components/` som en fil per komponent, PascalCase-filnamn och `export default`, som de som finns. I `src/app/` bara Next:s egna filer. En sida är tunn.
- **Klientkod:** `"use client"` bara där det behövs (state, effekter, `navigator`, `localStorage`). `localStorage` och `navigator` läses i `useEffect` eller händelser, aldrig under rendering – annars hydreringsfel. Varje `localStorage`-anrop ligger i `try/catch` (privat läge kan kasta).
- **Bilder:** `next/image` med `width`/`height` och `alt` på svenska som säger vad bilden visar. OpenWeathers ikoner tillåts via `images.remotePatterns` i `next.config.ts`.
- **Färger:** komponenterna har i dag hexkoder direkt i klasserna (`bg-[#dd3957]`) och vädrets färg som inline-stil (`weatherTip.color`). Lägg inte till **nya** hexkoder: en ny färg blir en token i `@theme` i `src/app/globals.css` och används som `bg-<namn>`. Befintliga byts när ett kort rör filen, eller i ett eget kort.
- **Mobil först.** Appen används i telefonen, ofta på väg ut genom dörren. Bygg för smal skärm (320 px utan sidscroll) med stora tryckytor (minst 48 px höga).

## Målgruppen

Barn och unga med IF, autism eller språkstörning ska kunna använda appen själva. Det betyder:

- **Korta, konkreta meningar.** En sak per mening. Du-tilltal. Säg vad barnet ska göra ("Ta på regnkläder."), inte hur vädret känns i bildspråk. Inga ironier, skämt som kan tas bokstavligt, förkortningar eller ord som "ev.", "ca", "typ". Undvik tankstreck mitt i meningar.
- **Samma väder ger alltid samma råd.** Samma gradtal och samma väderkod ska ge samma bild, text och kläder i huvudkortet och i prognosen. Ändra inte en text eller bild utan att ändringen gäller överallt.
- **Avrunda temperaturen en gång.** Bilden väljs från `Math.round(temp)`, samma tal som visas på skärmen. 23,4° visas som 23° och får 23°-bilden, inte 24°-bilden.
- **Bilden bär budskapet.** Den som inte läser ska förstå rådet från klädbilden och ikonerna. Varje ikon har en svensk etikett (`title`/`alt`) för skärmläsare.
- **Säkerhet går först.** Åska och storm ger råd om att gå in eller stanna inne. Hitta inte på medicinska råd eller faror som inte finns i vädret.
- **Inga överraskningar.** Inget som blinkar, rör sig av sig självt eller låter. `prefers-reduced-motion` respekteras (globals.css). Layouten hoppar inte när datan laddas.
- **Kontrast.** Text ska klara WCAG AA (4,5:1 för vanlig text, 3:1 för stor text ≥ 24 px eller ≥ 19 px fet). Vit text på ljusa vädertoner (gul `#facc15`, grön `#22c55e`) klarar det inte – räkna kontrasten när du rör färger.

## Vädret och klädreglerna

- **Ordningen i `getWeatherTip` spelar roll:** åska (200–232) → storm (≥ 24 m/s) → blåsigt och kallt (≥ 10 m/s och ≤ 0°) → slask (611–613) **före** snö (600–622, som innehåller 611–613) → regn (300–321, 500–531) → dimma (701–781) → temperatur (`getTemperatureTip`). Ett nytt block läggs på rätt plats, inte sist.
- **Gränserna i `TEMPERATURE_BRACKETS` är "upp till och med"** (`rounded <= maxTemp`). Ändras en gräns: räkna gradtalen på båda sidor (t.ex. 4° och 5°) och skriv dem i sammanfattningen.
- **Enheter:** `units=metric` (°C, vind i m/s), `lang=sv` (OpenWeathers beskrivning på svenska).
- **Prognosen** (`/forecast`) har punkter var tredje timme i fem dagar. "Senare i dag" är de fyra första punkterna. Dagsprognosen väljer punkten närmast kl. 12 per dag, utan dagens datum. Det finns inte data för sju dagar, även om komponenten heter `SevenDayForecast`.
- **Bilder med å/ö i filnamnet** (`/klader/åska.png`, `/klader/snöstorm.png`): kontrollera att de faktiskt laddas när du rör dem.

## Integritet och säkerhet

- **Ingen persondata lämnar enheten, utom till OpenWeather.** Stadsnamnet eller koordinaterna skickas till OpenWeather för att hämta vädret. Inget annat skickas någonstans: ingen analys, inga annonser, ingen loggning.
- **Det som sparas på enheten** och står i integritetspolicyn (`src/app/integritetspolicy/page.tsx`): cookien `last_city` (30 dagar), `localStorage.lastLocation` (lat,lon) och `localStorage.locationDenied`. **Ny lagring, ny tredjepartstjänst eller nytt anrop med användarens plats → uppdatera integritetspolicyn i samma kort**, och datumet "Senast uppdaterad".
- **Platsen frågas bara efter ett klick** på _Min plats_ (och laddas annars från det som sparats). Fråga aldrig om plats automatiskt vid start.
- **API-nyckeln** läses från `process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY` (`.env.local`, gitignore). Den har `NEXT_PUBLIC_` och hamnar därför i klientens JS – vem som helst kan läsa den. Det är ett känt val; att flytta anropen bakom en route handler är ett eget kort. Lägg aldrig andra hemligheter i `NEXT_PUBLIC_`-variabler.
- **Fel till användaren** är korta svenska texter barnet förstår ("Staden hittades inte, kontrollera stavningen!"). Visa aldrig råa fel från API:t eller webbläsaren.
- **Säkerhetsheaders** sätts i `next.config.ts` (`X-Frame-Options`, `nosniff`, CSP för `/sw.js`). Ny extern domän (bilder, API) → lägg till i `remotePatterns`/CSP.

## PWA och Android

- Service workern byggs av Serwist från `src/sw.ts` till `public/sw.js` (gitignore) och är **avstängd i dev**. PWA och offline går bara att prova med `npm run build && npm start`.
- `npm run build` använder `--webpack` (Serwist kräver det). Byt inte till Turbopack i bygget.
- **Ändra inte** `id`, `start_url` eller `scope` i `src/app/manifest.ts`, eller `public/.well-known/assetlinks.json`, utan att användaren sagt ja: installerade appar och Android-appen hänger på dem.

## Dokumentation – gissa inte

Versionerna är nyare än det du lärt dig. Slå upp i dokumentationen innan du använder ett API du är osäker på.

- **`llms.txt` är en innehållsförteckning.** Hämta den, hitta rätt sida och hämta bara den. Hämta aldrig `llms-full.txt`.
- **Kolla versionen.** Stämmer dokumentationen inte med tabellen, leta efter en versionerad sida eller säg till.

| Bibliotek    | Version | Dokumentation                                                                                                                                                                        |
| ------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Next.js      | 16.1    | https://nextjs.org/docs/llms.txt (App Router)                                                                                                                                        |
| React        | 19.2    | https://react.dev/llms.txt                                                                                                                                                           |
| Tailwind CSS | 4       | https://tailwindcss.com/docs (ingen llms.txt)                                                                                                                                        |
| OpenWeather  | 2.5     | https://openweathermap.org/current · https://openweathermap.org/forecast5 · väderkoder: https://openweathermap.org/weather-conditions                                                  |
| Serwist      | 9       | https://serwist.pages.dev/docs/next                                                                                                                                                  |
| react-icons  | 5       | https://react-icons.github.io/react-icons/                                                                                                                                           |
| cookies-next | 6       | https://github.com/andreizanik/cookies-next                                                                                                                                          |
| WCAG         | 2.2     | https://www.w3.org/WAI/WCAG22/quickref/                                                                                                                                              |

## Kommandon

```bash
npm run dev          # http://localhost:3000 (Turbopack, service worker avstängd)
npx tsc --noEmit     # typkontroll
npm run build        # produktion med webpack + Serwist
npm start            # kör bygget, för att prova PWA/offline
```

Kräver `.env.local` med `NEXT_PUBLIC_OPENWEATHER_API_KEY=<nyckel>`.

**Kända luckor i verktygen** (egna kort, laga inte i förbigående):

- `npm run lint` kör `next lint`, som inte finns i Next 16. `npx eslint` kraschar i dag (`ajv`-override i `package.json` krockar med `@eslint/eslintrc`). Lint räknas därför inte som en kontroll förrän det är lagat – säg det i stället för att skriva att lint är grönt.
- Det finns ingen testkörare (Vitest) och ingen Prettier. Tills de finns: räkna klädreglerna för hand i sammanfattningen (gradtal och väderkod → förväntat råd).
- README nämner `NEXT_PUBLIC_WEATHER_API_KEY`, men koden läser `NEXT_PUBLIC_OPENWEATHER_API_KEY`.
- Ingen CI (`.github/workflows/` saknas).

## Klart betyder

1. `npx tsc --noEmit` går igenom. `npm run build` går igenom vid ändringar i konfig, beroenden, routes, manifest eller service worker. Lint och tester när de finns (se ovan).
2. Ändrade klädregler: gradtalen och väderkoderna på båda sidor om varje ändrad gräns är räknade och redovisade. När Vitest finns: tester bredvid regeln.
3. Ändringar som syns: provade i appen med `/granska-i-appen`. Säg tydligt vad du **inte** kunnat prova (t.ex. PWA installerad, Android-appen, ett väder som inte råder just nu).
4. Kanban är uppdaterad (se nedan).
5. Du har skrivit ett commit-meddelande.
6. Du har avslutat med ett "Lär dig"-block (se nedan), om uppgiften var större än en småfix.

## Lärande

Användaren vill fräscha upp och fördjupa sina kunskaper medan hen bygger – inte bara få koden skriven. Avsluta därför varje **större** uppgift (ny funktion, buggfix med en lärdom, säkerhet, tillgänglighet, PWA, arkitektur) med ett kort block, **efter** sammanfattning och commit-meddelande:

```
**Lär dig: <ämne>**
**Fakta:** en sak från koden du just skrev, med länk till filen/raden.
**Varför:** varför man gör så – och vad som händer om man inte gör det.
**Frågor:**
1. en fråga om just den här koden (förstå, förutsäga eller hitta i koden),
2. en fråga till – gärna en vanlig intervjufråga inom samma ämne.
```

- **Max ca 10 rader och 2 frågor.** Hoppa över för småfix (stavfel, formatering, kanban, konfig utan lärdom).
- **Utgå från det som just byggdes**, inte allmänna övningar. Rotera ämnen: TypeScript, React 19 (hooks, effekter, hydrering), Next.js (server- och klientkomponenter, metadata, bilder), Tailwind, REST-API:er och `fetch`, PWA och service workers, tillgänglighet (WCAG, kognitiv tillgänglighet), integritet, testning, verktyg (git, npm, ESLint).
- **Avslöja inte svaren.** Vänta på användarens svar, rätta kort (rätt/delvis/fel + det viktigaste i 2–4 meningar). Säger hen "vet inte": ledtråd först.
- **Logga** varje block i `.claude/larande/logg.md` (privat, gitignore) i samma format som filen beskriver, och uppdatera status när användaren har svarat (`ny` → `rätt`/`delvis`/`fel` + datum). Frågor med `fel` tas upp igen i ett senare block eller i `/quiz`.
- **Nivå:** användaren kan bygga projekt och förstår helheten, men har skrivit lite kod själv på sistone. Svarar hen lätt rätt – gå djupare (avvägningar, alternativ). Svarar hen fel – enklare och mer konkret.
- Användaren styr: "hoppa över" hoppar över ett block, "pausa lärandet" stänger av blocken tills hen säger till, "mer om det här" ger en fördjupning. `/quiz` ger 5 repetitionsfrågor ur loggen (`.claude/skills/quiz`, privat).

## Git

- **Committa och pusha aldrig.** Användaren committar själv. En hook stoppar `git commit` och `git push`.
- Avsluta med ett commit-meddelande på svenska: kort rubrik, tom rad, punktlista. Sist: `Co-Authored-By`-raden från systemet.
- Jobbet sker direkt på `main`.

## Kanban

GitHub Project 25 (`knixan`, "Klader efter vader"), vyn _Kanban_: https://github.com/users/knixan/projects/25/views/1. Repo `knixan/kladereftervader`.

- Varje kort är en **issue** i repot som ligger i projektet. Titeln börjar med område i hakparentes: `[Setup]`, `[Väder]`, `[Klädråd]`, `[UI]`, `[Tillgänglighet]`, `[Integritet]`, `[Säkerhet]`, `[PWA]`, `[Android]`, `[SEO]`, `[Innehåll]` (bilder, texter) … Återanvänd ett befintligt område om det passar.
- **Börja en uppgift:** ber användaren dig jobba på ett kort – läs issuen (`gh issue view <nr> --comments`) och flytta kortet till _In progress_.
- **När du blir klar:** flytta kortet till _Done_ om allt i det är gjort, annars låt det stå kvar och skriv en kommentar på issuen om vad som återstår. Föreslå nya kort för det som blir kvar eller som du upptäcker (buggar, säkerhetsluckor, tillgänglighet).
- **Commit-meddelandet** nämner issuen: `Closes #<nr>` om kortet är klart, annars `Del av #<nr>`.
- Skriv issuens body i en fil (i scratchpad) och använd `--body-file`.
- Flytta inte kort, skapa inte kort och stäng inte issues utan att användaren har bett om kanban-uppdatering eller att det ingår i uppgiften. Säg vilka kort du har ändrat.
- `/kanban` (`.claude/skills/kanban`) visar tavlan och hjälper till att flytta och skapa kort.

| Vad         | ID                                                                                                               |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| Projekt     | `PVT_kwHODHG13M4BtYi1`                                                                                           |
| Status      | `PVTSSF_lAHODHG13M4BtYi1zhriR9c` – Backlog `f75ad846`, Later `61e4505c`, In progress `47fc9ee4`, Done `98236657` |
| Priority    | `PVTSSF_lAHODHG13M4BtYi1zhriSDs` – P0 `79628723`, P1 `0a877460`, P2 `da944a9c`                                   |
| Size        | `PVTSSF_lAHODHG13M4BtYi1zhriSDw` – XS `6c6483d2`, S `f784b110`, M `7515a9f1`, L `817d0097`, XL `db339eb2`         |

```bash
# Lista korten (id = PVTI_… används för att byta status)
gh project item-list 25 --owner knixan --format json --limit 200

# Nytt kort
gh issue create -R knixan/kladereftervader --title "[Område] Titel" --body-file kort.md
gh project item-add 25 --owner knixan --url <issue-url> --format json --jq .id
gh project item-edit --project-id PVT_kwHODHG13M4BtYi1 --id <item-id> \
  --field-id PVTSSF_lAHODHG13M4BtYi1zhriR9c --single-select-option-id f75ad846
```

Nya issues läggs **inte** till i projektet automatiskt – kör alltid `gh project item-add`. Om en stängd issue flyttas till _Done_ av sig själv beror på projektets Workflows; kontrollera kortet efteråt i stället för att anta det.
