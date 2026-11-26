---
name: arbetsflode
description: 'Arbetsflödet för ett kanban-kort i Kläder efter Väder, i sex steg med en grind per steg: plan → samsyn (/grill-me) → bygg och kontroller → prova i appen (/granska-i-appen) → granska mot planen (/granska-mot-planen, startas av användaren) → kritisk granskning (/granska-kritiskt) och fler rundor tills användaren är nöjd. Use at the start of every task that changes the app. Triggers on "börja på #12", "bygg #12", "jobba på kortet", "nytt kort", "ny uppgift", "arbetsflödet", "/arbetsflode".'
---

# Arbetsflödet, sex steg med en grind per steg

Gäller varje kort som ändrar appen. Kör stegen i ordning och gå inte vidare förrän
stegets **grind** håller. Säg i chatten vilket steg du är på ("Steg 3 av 6: …").

## Hur stort är kortet?

| Storlek      | Exempel                                                           | Steg                                     |
| ------------ | ----------------------------------------------------------------- | ---------------------------------------- |
| **Städning** | stavfel i kod, kommentar, beroende, konfig, inget som syns        | bara kontrollerna i steg 3               |
| **Litet**    | en råd-text, en bild utbytt, en ikon, ingen ny logik eller gräns  | 1 (kort plan, utan grill-me) → 3 → 4 → 6 |
| **Vanligt**  | allt annat (nya gränser, nytt väderblock, ny vy, PWA, integritet) | alla sex                                 |

Syns ändringen i appen (en text, en bild, en ikon, en färg, prognosen, ett fel) är steg 4
alltid med. Osäker? Välj den större. Säg vilken storlek du valt och varför.

## Steg 1, plan

1. **Läs kortet:** `gh issue view <nr> -R knixan/kladereftervader --comments`, och flytta
   det till _In progress_ (se `AGENTS.md` § Kanban). En korttext är ett minne, inte ett
   facit: kontrollera påståendena mot koden.
2. **Är det redan gjort?** `git log --oneline --grep "#<nr>"` och sök i koden innan du
   planerar.
3. **Läs först:** `AGENTS.md` (struktur, § Målgruppen, § Vädret och klädreglerna), de
   filer kortet rör och den dokumentation som gäller (tabellen i `AGENTS.md`). Gissa
   aldrig ett API för OpenWeather, Next eller Serwist.
4. **Planera i plan mode**, gärna med högre effort eller en starkare modell än bygget.
   Planen är det billigaste stället att hitta ett fel på.
5. **Planen innehåller:**
   - **Kortversionen överst** (högst 12 rader): en mening om vad barnet märker, en rad
     per steg med filnamn, sedan _Senare_ / _Inte_.
   - **Läge-raden** (se nedan).
   - **Risker:** per punkt vad som kan gå sönder, vad du kontrollerat i koden och hur
     planen undviker det.
   - **Klädreglerna:** ändras en gräns, ett väderblock eller en klädlista? Räkna
     gradtalen och väderkoderna på båda sidor om varje gräns (t.ex. 4° och 5°, kod 610
     och 611) och skriv vilket råd de ska ge. Gäller det även prognosen?
   - **Målgruppen:** nya eller ändrade texter står ordagrant i planen. Korta, konkreta,
     en sak per mening.
   - **Integritet:** sparas något nytt på enheten eller skickas något nytt till
     OpenWeather eller någon annan? Då ändras integritetspolicyn i samma kort.
   - **PWA:** rör det manifest, service worker, `next.config.ts` eller Android? Då ingår
     `npm run build`.
   - **Verifiering:** hur ni ser att det blev rätt (väder att prova, sida, skärmbild).
6. **Riskgranska planen själv** innan du visar den: punkt för punkt, "vad går sönder om
   jag gör detta?".

**Läge-raden.** Överst i planfilen, under kortversionen, står en rad du uppdaterar vid
varje grind. En lång session sammanfattas och glömmer annars var den var:

```
Läge: steg 4 av 6 klart (provat i appen 2026-11-26). Nästa: /granska-mot-planen.
```

**Grind:** planfilen finns med kortversion och Läge-rad överst, och kortversionen står
också i chatten.

## Steg 2, samsyn

Kör `/grill-me` på planen. Uppdatera planfilen efter varje svar och läs den hela innan
du ber om ja.

**Grind:** inga öppna frågor, och användaren har godkänt planen (ExitPlanMode).

## Steg 3, bygg och kontrollera

Bygg enligt planen och reglerna i `AGENTS.md`. Visar det sig svårare än planen: tillbaka
till steg 1 i stället för att improvisera.

```bash
npx tsc --noEmit
npm run build      # vid ändringar i konfig, beroenden, routes, manifest eller service worker
```

Lint och tester räknas när de finns (se `AGENTS.md` § Kommandon, kända luckor). Tills
dess: redovisa gradtalen och väderkoderna du räknat för hand.

**Grind:** kontrollerna är gröna, och ändrade klädregler är räknade för hand (eller har
tester, när Vitest finns).

## Steg 4, prova i appen. Hoppa aldrig över det när något syns

Gröna kontroller betyder inte att det blev rätt. Kör `/granska-i-appen`: öppna appen, sök
som ett barn skulle, ta skärmbilder och visa dem. Avsluta med **Prova själv** och vänta på
svar.

Går appen inte att starta, eller saknas API-nyckeln: säg det rakt ut. Då är steget
**inte klart**. Skriv aldrig "klart" eller "fungerar" utifrån kodläsning.

**Grind:** skärmbilder av varje berört läge är öppnade och visade, inga nya fel i
konsolen, och **användaren har själv öppnat appen och sagt att det ser rätt ut**.

## Steg 5, granska mot planen

Bara användaren kan starta den, för att den är tung (två granskare i underagenter).
**Stanna** och skriv:

```
Steg 5 av 6: skriv /granska-mot-planen när du vill köra granskningen (tung, några minuter).
```

Starta den aldrig själv, och gå inte vidare utan den, utom när användaren säger att
steget ska hoppas över.

**Grind:** inga "saknas" eller "fel gjort" kvar på Planen-axeln. Det som medvetet inte
gjorts står i sammanfattningen.

## Steg 6, kritisk granskning och fler rundor

1. Kör `/granska-kritiskt`.
2. **Pröva varje fynd innan du rättar:** reproducera, hitta orsaken, rätta. P0 och P1
   prövas med ett konkret väder (gradtal, väderkod, vind) före och efter rättningen.
   Ett fynd som inte håller redovisas med skälet.
3. **Leta samma orsak på syskonställena** (huvudkortet och prognosen, stadssök och Min
   plats, ljus och mörk vädertoning).
4. **Byt vinkel varje runda.** Från andra rundan: `/code-review medium`, en läsare som
   inte skrev koden.
5. **Stoppregel:** en runda med 0 bekräftade P0 till P2 är klar. Högst 3 rundor; hittar
   runda 3 fortfarande P0 till P2, stanna och rapportera.
6. Kör om steg 4 efter varje rättning som syns i appen, med en ny _Prova själv_.

**Grind:** användaren säger att hen är nöjd, och kontrollerna i steg 3 är gröna.

## Sist

Följ "Klart betyder" i `AGENTS.md`: kanban uppdaterad (med användarens ja), ett
commit-meddelande på svenska med `Closes #<nr>` eller `Del av #<nr>`, och ett
"Lär dig"-block om kortet var större än en småfix. Committa och pusha aldrig själv.

## Lärdomar, oftast ingen text alls

Ett fel som är värt ett test blir ett **test** bredvid koden (när Vitest finns), inte en
rad i en regelfil. Ställ tre frågor i ordning:

1. **Händer det igen på ett annat kort?** Nej → lärdomen stannar i commit-meddelandet.
2. **Kan en dator kontrollera det?** Ja → ett test (eller ett kort om att lägga till
   Vitest, om det fortfarande saknas).
3. **Annars** → föreslå en rad till `AGENTS.md` och skriv in den bara om användaren
   säger ja. Korta hellre en gammal rad än lägg till en ny.

Den här skillen ändras inte av ett enskilt kort.
