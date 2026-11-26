---
name: kanban
description: 'Visa och uppdatera kanban-tavlan för Kläder efter Väder (GitHub Project 25): vad som pågår, vad som är nästa kort, flytta kort mellan Backlog/Later/In progress/Done och skapa nya kort. Use when the user writes /kanban, "vad ska jag göra nu", "nästa kort", "uppdatera kanban", "flytta kortet", "skapa ett kort" or asks about the board/project.'
---

# /kanban – tavlan för Kläder efter Väder

ID:n, kommandon och regler står i `AGENTS.md` § Kanban. Läs den delen först.

## Användning

| Användaren skriver       | Gör                                                                          |
| ------------------------ | ---------------------------------------------------------------------------- |
| `/kanban`                | Visa tavlan (se nedan).                                                      |
| `/kanban nästa`          | Föreslå nästa kort att jobba på, med motivering.                             |
| `/kanban börja <sökord>` | Flytta kortet till _In progress_, läs det och sammanfatta vad som ska göras. |
| `/kanban klar <sökord>`  | Flytta kortet till _Done_.                                                   |
| `/kanban senare <sökord>`| Flytta kortet till _Later_.                                                  |
| `/kanban nytt <titel>`   | Skapa en issue och lägg den i _Backlog_. Saknas `[Område]` – föreslå ett.    |
| `/kanban städa`          | Jämför _In progress_ med koden och föreslå vad som kan flyttas.              |

`<sökord>` är ett issuenummer (`12`, `#12`) eller matchas mot titeln (skiftlägesokänsligt). Matchar flera kort – fråga vilket.

## Visa tavlan

1. Hämta alla kort: `gh project item-list 25 --owner knixan --format json --limit 200`.
2. Visa kort och tydligt, i den här ordningen:
   - **In progress** – alla kort.
   - **Backlog** – grupperat per område (`[Klädråd]`, `[Tillgänglighet]` …), antal per område och titlarna. Visa Priority (P0–P2) och Size om de är satta.
   - **Later** – titlarna.
   - **Done** – bara antal.
3. Är tavlan tom: säg det, och erbjud att skapa kort för de kända luckorna i `AGENTS.md` § Kommandon.
4. Avsluta med ett förslag på nästa kort (se nedan) – en mening.

## Föreslå nästa kort

- Avsluta det som pågår först.
- Högst prioritet först (P0 → P1 → P2), sedan beroendena: `[Setup]` (lint, Vitest, Prettier, CI) → `[Säkerhet]`/`[Integritet]` → `[Klädråd]`/`[Väder]` → `[Tillgänglighet]`/`[UI]` → `[PWA]`/`[Android]` → `[SEO]`/`[Innehåll]`. Ett kort vars grund inte finns än får vänta.
- Fel råd för vädret och tillgänglighetsfel som stoppar målgruppen går före nya funktioner.
- Föredra kort som är små nog för en session (Size XS–M). Är ett kort L eller XL – föreslå att dela upp det.

## Ändra kort

- Visa vad du tänker ändra innan du ändrar fler än ett kort i taget.
- Korten är issues: `id` (`PVTI_…`) används för fälten, `content.number` för `gh issue view/edit/comment -R knixan/kladereftervader`.
- Status, Priority och Size sätts med `gh project item-edit --project-id PVT_kwHODHG13M4BtYi1 --id <item-id> --field-id <fält> --single-select-option-id <val>` (ID:n i `AGENTS.md`).
- Nytt kort: `gh issue create` → `gh project item-add` → sätt Status _Backlog_. Föreslå Priority och Size, och sätt dem bara om användaren säger ja.
- Ett kort i listan som fortfarande är `DraftIssue` (inte gjort om till issue) – säg till användaren i stället för att ändra det.
- Skriv långa bodies och kommentarer i en fil i scratchpad och använd `--body-file`.
- Bekräfta efteråt med en rad per kort: `#12 [Område] Titel: Backlog → In progress`.
