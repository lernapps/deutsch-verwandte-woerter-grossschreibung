---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks: never change a key or a value by hand.
archetype: explainer
phase: commit
prePushFailures: 1
failedChecks: { checks-pass: 4 }
---

# Plan: deutsch-verwandte-woerter-grossschreibung, first version

<!--
For you, the assistant. The process is in AGENTS.md; this plan holds the method.
- You write only below Goal, Key decisions, Notes, Answers, Entry draft, Content method and Retrospective, in the
  creator's language. Delete the comment of a section once the section is filled.
- Work on the branch `work`, locally: push nothing before Commit.
-->

*Started 2026-12-23. Explore, Plan, Code, Commit.*

## Goal

Lernende finden Verwandte eines Wortes, befragen es mit Proben (Verlängern, Ableiten, Artikelprobe, Ersatzprobe), schlagen nach und ordnen ihre Fehler. So wissen sie, wie sie ein Wort schreiben.

## Key decisions

- Archetyp `explainer` (quiz hat keine Erklärseiten, interactive keine Seiten je Baustein), Format 2, `subject: deutsch` (Einheiten-App): so verlangt es das Issue lernapps/apps#1481; Erklärseiten mit Übungen und eigenen Komponenten.
- Branch `work`; der Orchestrator antwortet an den Checkpoints für den Creator.
- `scope` auf jeder Seite: die App hat offene Aufgaben (`open-task`), der Tutor urteilt nur nach dem scope.
- Didaktik, Kapitel und Komponenten: wie im Issue; bei Widerspruch gelten die Epic-Regeln (Nachträge 1-5).

## Notes

- Stränge der Karte: Kapitel 1-2 `sprache`, Kapitel 3-6 `schreiben`; Einheiten-App (Karte: `explainerFocus: competency`).
- Bausteine nach Kapitel: 1 `wortfamilie`, `ableitung`; 2 `zusammensetzung`; 3 `verlaengern-und-ableiten`; 4 `grossschreibung`, `das-und-dass`; 5 `alphabet-und-grundform`, `im-woerterbuch-nachschlagen`; 6 `rechtschreibfehler-analysieren`. Wiederholt aus anderen Explainern: `silben-und-wortbausteine`, `nomen-und-artikel`, `pronomen`, `konjunktionen`, `verb-konjugieren`.
- Ansatz je Baustein: das Kind leitet ab (Netz, Probe in zwei Schritten: Probe, Schluss). Typische Fehler: Klang statt Stamm; Artikel kommt vom Bestimmungswort; Auslaut nach Gehör; e statt ä; „das“ statt „dass“; Nomen ohne Artikel klein; Grundform nicht gebildet; alphabetisch nur nach dem ersten Buchstaben.
- Umfang: die 9 Bausteine. Nicht: Silben, Dehnung, Schärfung, s-Laute (E05; nur als Fehlerarten), Nominalisierungen außer nach Artikel, Getrennt-/Zusammenschreibung, Fremdwörter (E18), Synonyme und Wortfelder (E07). Nur Deutsch.

Üben je Baustein (wie man dorthin kommt → welcher Irrtum gemeldet wird):
- `wortfamilie`: Kandidaten im Netz benennen → Klang statt Stamm („Farbe“).
- `ableitung`: aus Vorsilbe, Stamm, Nachsilbe bauen, Wortart schließen → Nachsilbe und Wortart verwechselt.
- `zusammensetzung`: zerlegen, Artikel bestimmen, bauen → Artikel vom Bestimmungswort, Fuge falsch.
- `verlaengern-und-ableiten`: Probe ausführen, Buchstaben schließen → nach Gehör geschrieben.
- `grossschreibung`: Artikelprobe im Satz → Nomen ohne Artikel, Verb nach Artikel klein.
- `das-und-dass`: Ersatzprobe → „das“ statt „dass“.
- `alphabet-und-grundform`: ordnen, Grundform bilden → nur erster Buchstabe, gebeugte Form gesucht.
- `im-woerterbuch-nachschlagen`: Leitwörter vergleichen; Grenzen der Rechtschreibhilfe → echtes, aber falsches Wort übersehen.
- `rechtschreibfehler-analysieren`: Fehler finden, Fach und Probe wählen → Fehler berichtigt, aber falsch zugeordnet.

Quellen (geöffnet 2026-12-23):
- Lernlandkarte Deutsch, https://lernapps.net/apps/map/deutsch.json (Status: Entwurf).
- Amtliches Regelwerk mit Wörterverzeichnis 2024, https://www.rechtschreibrat.com/regeln-und-woerterverzeichnis/ (PDF rfdr_amtliches-regelwerk_2024). Gesehen: § 13 (ä bei Grundform mit a), § 23 (Auslaut), § 57 (Nominalisierung), § 4 E2 (dass), Wörterverzeichnis; ä/ö/ü ordnen wie a/o/u.
- KMK-Bildungsstandards Deutsch laut Karte; nicht selbst geöffnet.

Prüfungen der ganzen App (2026-12-23/24, KI-Rollen, nicht von Menschen): Fach, Kind, Abschlussprüfung, danach Fach und Kind
erneut auf den geänderten Seiten. Behoben: falsche oder zu weite Regeln, abgelehnte richtige Antworten, zweite passende
Vorsilben, falsche Schreibung beim Wörterbauen, ohne Nachdenken lösbare Aufgaben, fehlende Teile aus dem Issue
(Grundform und Seite, Fugenzeichen -er-/-es-, Stufe „nur finden“, Proben-Übersicht).

Danach auf Bitte des Orchestrators: Probe „Verlängern“ zum Selberschreiben, jede Übungsseite erkennen, anwenden,
Grenzfall, offen, Runde mit drei Wörtern; einmal vom Abschlussprüfer angesehen, seine Funde behoben (diese Korrekturen
nicht erneut geprüft).

Offen: kein Satzbaukasten (Sätze als Daten, vom Orchestrator angenommen); Zweier-Zusammensetzen ist leicht; Trennung
langer Wörter am Handy bricht um; die Kartei prüft die Schreibung nicht und übernimmt keine Fehler aus der Fehlersuche;
Vorrat wiederholt sich nach etwa 10 bis 20 Aufgaben je Übung.

## Explore

<!--
- Find out what the app teaches, for whom, how much and how it looks. Ask; write no code, run no `create`.
- An answer counts only in the creator's words under "Answers". At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Check the start: the folder `.agents/skills/lernapps-app` exists (else stop and tell the creator that the folder
      was not started with `init`), and `git branch --show-current` prints `work` (else `git switch -c work`).
- [x] Load skill `lernapps-app`. Tell the creator in two sentences what a lernapps app is and where it will live,
      and that you do the technical part (GitHub) at the end.
- [x] (skipped: Kein Interview: Auftrag des Orchestrators und Issue 1481 beantworten die Themen) Interview: ask the topics "Goal" and "Learners" of "Answers".
- [x] Load skill `lernapps-map-assignment` and do what it says: the map's competencies under "Notes", or its
      assignment. A subject without a map: skip this task and say so.
- [x] Load skill `lernapps-exercise-patterns` and read its reference for the subject. Note under "Notes" how learners
      will practise what the goal names.
- [x] Choose the archetype as skill `lernapps-app` says. Write it and its reason under "Key decisions".
- [x] Run `npx --no -- lernapps skills --archetype <name>` with the chosen archetype. It installs the archetype's
      skills and adds the archetype's tasks to this plan.
- [x] Load skill `lernapps-explainer-design`. An explainer has the look of the runtime: write "fixed by the
      archetype" under the topic "Look and feel" of "Answers".
- [x] (skipped: Kein Interview: Auftrag und Issue 1481 beantworten die Themen) Interview: ask every other topic of "Answers", in order. Leave out only a topic that an answer of the creator
      already covers, and note which answer. A topic nobody answered is asked once before you write an assumption
      with "(guess)".
- [x] Load skill `lernapps-content-research` and research as it says. Write under "Notes": the strand or subject, the
      competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" which competency goes on which page and which pages form a chapter, as "Map the content" of
      skill `lernapps-explainer-design` says. Per page, name the prerequisites the app does not practise.
- [x] Write under "Notes", one line per competency: how learners get there (they derive it, they do not only read it
      off), and which misconception the feedback catches.
- [x] Write under "Notes" the scope: what is in, what is out and why, the data range (for example "all main-group
      elements", never a silent "1–20"), the languages.
- [x] **Checkpoint:** research. Show in plain words: the strand or why none, the competencies by chapter, the didactic
      approach, the scope, every "(guess)", the sources and what is unchecked, the archetype and its reason. Stop and
      wait. Changes: change them, then ask again.
      Creator: Orchestrator: 1. Ja, bau verlaengern, ableiten, ersetzen-das als neue Proben. 2. Ja, vom Stand work, Commit d3db694. 3. Du baust K-14 Wortnetz: verbinden, Wortfamilie, bauen. 4. Einverstanden: Wortfamilien ist die einzige Quelle.

### Answers

<!-- The interview: per topic the creator's answer, in their words. Keep the topics. -->

- Goal (aus dem Auftrag und Issue #1481): siehe oben. what learners do in the app, what they learn.
- Learners: subject, school year, prior knowledge.
- Model and focus: an app of the catalog (https://lernapps.net/apps/llms.txt) as model; what matters most (exercises,
  visualisations, game feel).
- Hurdles: misconceptions and mistakes of the learners; the creator's examples and experiments.
- Content: who writes it (creator, you, from sources); own material (worksheets, tests).
- Amount: how much content in the first version; what comes later.
- Languages: German only, or German and English. Never English only.
- Look and feel: calm like a worksheet, or like a game (colours, praise, effects); dark mode.
- Terms: the creator's words for the main things in the app, used everywhere.
- Finding the app: what teachers and parents would search for.

## Plan

<!--
- Map the confirmed content onto the archetype. No new content questions: a gap in the content goes back to Explore.
- The creator confirms the plan in one read.
-->

### Tasks

- [x] Map the content as "Map the content" of skill `lernapps-explainer-design` says, and write the result under
      "Content method".
- [x] Choose a pattern per competency as skill `lernapps-exercise-patterns` says, and add it to "Content method".
- [x] Add to "Content method" one line per page, as "Engagement" of skill `lernapps-explainer-design` says: the
      opening task, the change of activity, the reward, the story.
- [x] Add the tasks of Code, each one a piece of work that ends in a commit. First the pattern: one complete page or
      screen, `npx --no -- lernapps plan add --at pattern "<task>"`. Then the others, one call each:
      `npx --no -- lernapps plan add --at pages "<task>"`. Each task says what it builds and what it shows.
- [x] Draw a sketch of each screen, component or interactive exercise: a static SVG or image, or the steps with what
      learners see after each. Keep the files in `.vibe/sketches/`.
- [x] Show the creator, short: goal, competencies by chapter, the Code tasks, the sketches, and the content method in
      plain words (what learners see and do, what the app cannot do). At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Orchestrator: Ja zum Plan E06, mit den zwei neuen Komponenten Wortbau und Grossschreibung. Fang mit dem Wortnetz an.

### Content method

Seiten (Kapitel → Seite: Baustein, Übung). Jede Seite: erste Aufgabe vor der Erklärung, Prinzip, Beispiel, Gegenbeispiel, typischer Fehler, Übungen von leicht zu schwer; jedes Kapitel endet mit `open-task` (Checkliste und Musterlösung).
1. Wortfamilie und Ableitung (`sprache`): recap `silben-und-wortbausteine` · stamm (`wortfamilie`: Stamm antippen, Wortnetz) · familie (`wortfamilie`: Wortnetz mit verändertem Vokal und falschen Verwandten) · vorsilben (`ableitung`: Wortnetz bauen) · nachsilben (`ableitung`: bauen, Wortart und Großschreibung).
2. Zusammensetzung (`sprache`): recap `nomen-und-artikel` · zerlegen (Grund-/Bestimmungswort, Artikel) · zusammensetzen (Fuge, drei Wörter, Kaktuskissen/Kissenkaktus).
3. Verlängern und Ableiten (`schreiben`): verlaengern (WortProbe `verlaengern`) · ableiten (WortProbe `ableiten`) · lueckensaetze (gemischt). Kein recap: `wortfamilie` übt die App selbst.
4. Groß oder klein, das oder dass (`schreiben`): recap `nomen-und-artikel`, `pronomen`, `konjunktionen` · grossschreiben (Satzanfang, Namen, Nomen; Buchstaben antippen) · artikelprobe (auch ohne Artikel, Verb als Nomen) · das-oder-dass (WortProbe `ersetzen-das`, dann Sätze mit beiden).
5. Nachschlagen (`schreiben`): recap `verb-konjugieren` · alphabet (ordnen bis 3. Buchstabe) · grundform · woerterbuch (Leitwörter, Eintrag lesen) · rechtschreibhilfe.
6. Fehleranalyse (`schreiben`): recap Proben und Nachschlagen · fehler-finden (berichtigen, Fach, Probe) · kartei.

Komponenten (kein Block der Runtime prüft diese Eingaben; `generated` kann keine TS-Module laden):
- `Wortnetz` (K-14, neu hier, E07 kopiert): Modi `verbinden`, `bauen`.
- `WortProbe` (Kopie deutsch-wortarten d3db694) + `WortProbeVerlaengern`, `WortProbeAbleiten`, `WortProbeErsetzenDas`.
- `Satzbaukasten` (Kopie, d3db694) + eigene Baupläne in `bauplaene.yaml`.
- `Wortfamilien.ts` mit `src/data/wortfamilien.yaml`, `zusammensetzungen.yaml`, `rechtschreibwoerter.yaml`.
- `Wortbau` (neu): Zusammensetzungen zerlegen, Artikel, zusammensetzen.
- `Grossschreibung` (neu): im kleingeschriebenen Satz die großen Anfangsbuchstaben antippen.
- `Woerterbuchseite` (Issue): Modi ordnen, grundform, seite, hilfe.
- `Fehlerkartei` (Issue): Fehler berichtigen, Fach und Probe wählen; Fächer bleiben mit `@lernapps/tooling/storage` auf dem Gerät.
- Pflichtübung je Seite: feste `single-choice`, gleich viele Optionen, richtige Stelle wechselt; ein Test zählt die Verteilung.
- Neue Kapitel: Daten in YAML ergänzen, Seite nach demselben Muster.
<!-- An explainer: per figure, model and component its learning action in two to four sentences
(`explainer-representation-explained`); per page its prerequisites the app does not practise, and which get a recap
page, which a link. -->

## Code

<!--
- Build the app, locally on `work`, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
-->

### Tasks

- [x] Load skill `lernapps-cli`. Create the app as its section "Create" says:
      `npx --no -- lernapps create --archetype explainer`.
- [x] Fill the content guide `.agents/skills/app-content/SKILL.md` from "Notes" and "Content method": every heading,
      no "FILL IN" left. Commit it before any content.
- [x] Load skill `lernapps-explainer`.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Seite wortfamilie/familie: Wortnetz (verbinden), Daten wortfamilien.yaml, feste Frage und offene Übung - Muster für die anderen Seiten
<!-- tasks: pattern (1 added): the one page or screen that is the pattern for the others -->
- [x] Load skill `lernapps-learner-check` and do its learner check on the pattern page. Fix what it finds.
- [x] Do the subject check of skill `lernapps-learner-check` on the pattern page. Fix what it finds.
- [x] **Checkpoint:** the pattern page. Show the creator the page and ask whether the others may follow it. Stop
      and wait. A change: change the pattern first.
      Creator: Orchestrator: Ja, bau alle Seiten nach diesem Muster. Ich habe die Musterseite als Lernender angesehen. Aufbau und Steigerung stimmen.
- [x] Kapitel 1: recap, stamm, vorsilben, nachsilben (Wortnetz bauen), open-task
- [x] Kapitel 2: recap, zerlegen, zusammensetzen (Wortbau)
- [x] Kapitel 3: verlaengern, ableiten, lueckensaetze (WortProbe-Kopie + 2 Proben)
- [x] Kapitel 4: recap, grossschreiben, artikelprobe, das-oder-dass (Grossschreibung, Satzbaukasten, ersetzen-das)
- [x] Kapitel 5: recap, alphabet, grundform, woerterbuch, rechtschreibhilfe (Woerterbuchseite)
- [x] Kapitel 6: recap, fehler-finden, kartei (Fehlerkartei)
<!-- tasks: pages (6 added): the other pages or screens, after the pattern -->
- [x] Update the content guide so that it describes the app as built (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every screen and state, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.
      Compare each with its sketch.
- [x] Do the whole-app check of skill `lernapps-learner-check`. Fix what it finds; write under "Notes" what.
- [x] Do the subject check of skill `lernapps-learner-check` on all pages. Fix what it finds; write under "Notes" what.

## Commit

<!--
- Put the app on GitHub, publish it with the creator's yes, then list it. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
- The creator asked to stop before publishing (a trial): stop here and say so.
-->

### Tasks

- [x] Load skill `lernapps-explainer-self-assessment`. Add the self-assessment as it says, or write under "Key
      decisions" why the app has none. Commit.
- [x] Load skill `lernapps-github`. Set up the repository and Pages as it says.
- [x] Push `work`, open the preview pull request and see its checks to green, as skill `lernapps-github` says.
- [ ] **Checkpoint:** publish. Show what the app does and the preview link from the comment "Vorschau der App". Ask
      whether it may go online. Stop and wait for the yes.
- [ ] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says, and confirm at the address it names that
      the app shows.
- [ ] Load skill `lernapps-listing`. Write the entry under "Entry draft" as it says, with the creator's answer to
      "Finding the app".
- [ ] Fill the retrospective.
- [ ] Commit this plan on `main` and push it: the listing check and the review read it there.
- [ ] **Checkpoint:** list. Open the listing pull request as skill `lernapps-listing` says, without asking first: the
      pull request is the review. See it to "bestanden", then show the creator the pull request and its result.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

### Entry draft

<!-- YAML valid against the entry schema the listing skill names. Only known values, never invented. -->

```yaml
```

## Retrospective

<!-- At the end of Commit, before the listing pull request. Facts, short, no names. Read by review and evals. -->

### Phases reached

<!-- Last phase completed, checkpoints passed. E.g. "commit; confirmed, published". -->

### Creator turns after the plan

<!-- Number of creator messages after the confirmation, topic of each. Target: at most 3. -->

### Where I had to guess

<!-- Each gap in plan, skills, messages or answers, and your choice. "None" if none. -->
