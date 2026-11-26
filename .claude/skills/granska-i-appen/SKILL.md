---
name: granska-i-appen
description: 'Steg 4 i arbetsflödet: prova en ändring i den riktiga appen. Starta npm run dev, sök en stad och prova Min plats, styr fram olika väder (åska, snö, slask, värme) genom att fånga OpenWeathers svar, ta och ÖPPNA skärmbilder (telefon/dator, 320 px), läs konsolen och jämför rådet med vädret. Use after building and before /granska-mot-planen, and again after fixes that show in the UI. Triggers on "prova i appen", "testa hur det blev", "ta skärmbilder", "visuell QA", "granska i UI", "/granska-i-appen".'
---

# Granska i appen

Typkontrollen ser inte att vit text på gul bakgrund inte går att läsa, eller att
klädikonen saknas. Det här steget fångar det som **syns**.

## 1. Starta

- Kolla först om en dev-server redan går (`http://localhost:3000`). Annars: `npm run dev`
  med `run_in_background`. Första sidan kompileras kallt, ladda den en gång innan du mäter.
- **API-nyckeln** måste finnas i `.env.local` (`NEXT_PUBLIC_OPENWEATHER_API_KEY`). Läs
  aldrig upp eller skriv ut värdet. Saknas den: säg det, och prova med fångade svar (se 3).
- **PWA och offline** fungerar bara i produktionsbygget: `npm run build && npm start`.
  I dev är service workern avstängd.
- Ingen inloggning finns. Alla sidor är publika: `/`, `/om`, `/integritetspolicy`.

## 2. Verktyg och skärmbilder

- Använd skillen `browser-automation` (huvudlös webbläsare: konsol, nätverk, DOM,
  skärmbild). Har användaren Claude i Chrome eller den inbyggda webbläsaren går de också.
- Lägg egna skript och skärmbilder i scratchpad-mappen, aldrig i repot.
- **Gissa inte en etikett, slå upp den** i komponenten (`SÖK 🔍`, `📍 Min plats`,
  platshållaren "Skriv stad här...").
- **Min plats:** ge webbläsaren behörighet till geolocation och sätt en position
  (t.ex. Stockholm 59.33, 18.07). Prova också att neka, och att neka och sedan _Försök igen_.
- Rensa cookien `last_city` och `localStorage` mellan körningar när du provar
  startläget, annars laddas förra platsen automatiskt.

## 3. Styr fram vädret

Det riktiga vädret visar bara ett läge. Fånga anropen till
`api.openweathermap.org/data/2.5/weather` och `/forecast` i webbläsaren (route/intercept)
och svara med egen JSON i samma form som `src/types/weather.d.ts`. Prova de lägen
ändringen rör, och minst ett på varje sida om en ändrad gräns:

| Läge            | `weather[0].id` | `main.temp` | `wind.speed` | Förväntad bild            |
| --------------- | --------------- | ----------- | ------------ | ------------------------- |
| Åska            | 211             | 15          | 5            | `/klader/åska.png`        |
| Storm, kallt    | 800             | 2           | 25           | `/klader/snöstorm.png`    |
| Slask           | 612             | 1           | 3            | `/klader/slask.png`       |
| Snö, superkallt | 601             | -8          | 2            | `/klader/superkallt.png`  |
| Regn, kallt     | 500             | 6           | 4            | `/klader/regn.png`        |
| Dimma           | 741             | 8           | 1            | `/klader/kyligt.png`      |
| Klart, 23,4°    | 800             | 23.4        | 2            | 23°-bilden (`varmt.png`)  |
| Klart, 30°      | 800             | 30          | 2            | `/klader/supervarmt.png`  |

Kontrollera tabellen mot `getWeatherTip` och `TEMPERATURE_BRACKETS` innan du litar på
den: koden är facit, inte den här listan. Prognosens punkter (`list[].dt`, var tredje
timme) behöver rimliga tider för att "senare i dag" och dagarna ska fyllas.

Fånga bara i webbläsaren du styr. Ändra aldrig koden för att få fram ett väder.

## 4. Vad du provar, som ett barn, inte som koden

- **Varje läge:** tom start (ingen sparad plats), laddning, väder, fel (okänd stad
  "Xyzabc", nekad plats, ingen nyckel/nätverk). Telefon (390 px) och dator.
  Smalaste skärmen (320 px): mät `document.documentElement.scrollWidth > clientWidth`.
- **Rådet mot vädret:** stämmer bild, text och klädikoner med vädret? Är gradtalet som
  visas samma "hink" som bilden? Ger prognosen samma råd för samma väder?
- **Klädikonerna:** visas en ikon för varje plagg i listan, eller är någon ruta tom
  (nyckel som saknas i `ClothIcon`)?
- **Texten:** kort, konkret, svenska, en sak per mening, inga råa felmeddelanden.
- **Kontrast:** vit text på vädrets färg. Räkna kontrasten för de toner ändringen rör
  (krav 4,5:1, eller 3:1 för stor fet text).
- **Tryckytor:** knapparna minst 48 px höga, inget som hamnar utanför skärmen eller under
  annat (platsfelet ligger `absolute` på dator).
- **Det sparade mot det synliga:** sök en stad, ladda om sidan. Kommer samma stad tillbaka?
- **Konsolen:** läs `console` och `pageerror` under hela körningen. Nya varningar räknas
  (hydrering, nycklar, bilder som inte laddas – särskilt filer med å/ö).
- **Tillgänglighet** vid nytt UI: `alt` och `title` på svenska, fokus synligt med
  tangentbordet, Enter i sökrutan söker.
- **PWA** när kortet rör den: produktionsbygget, manifestet laddas, service workern
  registreras, sidan går att ladda om offline.

## 5. Öppna bilderna

Ta en skärmbild efter varje steg och **öppna den**. En bild som aldrig öppnats är ingen
granskning. Leta efter tomma rutor, text som bryts konstigt, saker som sticker ut, låg
kontrast, bilder som inte laddat.

## Ut

- Skärmbilderna visade i chatten (Markdown-bild med full sökväg).
- En kort lista: **vad jag såg** · **vad som var fel** · **vad jag inte kunde prova** (och varför).
- **Prova själv**, högst sex rader, så att användaren ser det med egna ögon:

  ```
  Prova själv
  • Öppna http://localhost:3000 i smalt fönster eller på telefonen
  • Sök "Kiruna" och tryck SÖK
  • Rätt: <exakt vad som ska synas, t.ex. vinterbilden, mössa och vantar bland ikonerna>
  • Ladda om sidan, Kiruna ska komma tillbaka
  ```

- Fel du hittar rättas och provas om innan nästa steg. Steget är klart först när
  användaren sagt att det ser rätt ut.
