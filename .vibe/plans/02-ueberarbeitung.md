---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks. Never change a key or a value by hand.
# Archetype, as in the app's first plan. Allowed values: explainer, interactive, quiz.
archetype: explainer
# Current phase. Allowed values: explore, plan, code, commit.
phase: commit
# prePushFailures: failed pre-push runs of this increment, written by the hook.
prePushFailures: 0
# failedChecks: failed rules and runs, written by lernapps check and the hooks.
failedChecks: { checks-pass: 1 }
---

# Increment: ueberarbeitung

<!--
For you, the assistant. One increment of a published app: new competencies, chapters, pages, rounds, questions, or a
correction. The process is in AGENTS.md; this plan holds the method.
- `npx --no -- lernapps plan next` prints the task to do now, `plan done` ticks it and prints the next one.
- You write only below Goal, Key decisions, Notes, Answers, Content method and Retrospective, in the creator's
  language. Delete the comment of a section once the section is filled.
- The first version's decisions stand: archetype, content method, content guide. Never change an earlier plan.
- Work on the branch `increment/<NN>-<short name>`. Until Commit everything is local: push nothing.
-->

*Started 2026-12-25. Explore, Plan, Code, Commit.*

## Goal

Lernende verstehen auf jeder Seite, wozu sie sie lesen und wie ihre Teile zusammenhängen, und lösen am Ende eine offene Aufgabe an echtem Material, die sie selbst mit der Checkliste prüfen können.

## Key decisions

- Überarbeitung nach Nachtrag 7 (Creator), Auftrag des Orchestrators; Vorbild Kapitel „Wandel“ (deutsch-sprache-und-wirkung).
- Branch `ueberarbeitung` statt `increment/02-…`: so verlangt es der Auftrag.
- Keine neuen Komponenten, Aufgabenarten oder Bausteine; Aufgaben-Ids bleiben, damit die Selbsteinschätzung passt.

## Notes

Bestand: 19 Lernseiten bekommen Anschluss und Wozu, einen Fund, eine Erklärung als Fließtext mit höchstens einem Merksatz und eine neue offene Aufgabe (Lage, Adressat, Material, 3-4 Inhaltspunkte, Musterlösung). 4 `recap`-Seiten bleiben.

- K1 `wortfamilie`, `ableitung`: stamm, familie, vorsilben, nachsilben.
- K2 `zusammensetzung`: zerlegen, zusammensetzen.
- K3 `verlaengern-und-ableiten`: verlaengern, ableiten, lueckensaetze.
- K4 `grossschreibung`, `das-und-dass`: grossschreiben, artikelprobe, das-oder-dass.
- K5 `alphabet-und-grundform`, `im-woerterbuch-nachschlagen`: alphabet, grundform, woerterbuch, rechtschreibhilfe.
- K6 `rechtschreibfehler-analysieren`: wiederholung (Proben), fehler-finden, kartei.

Didaktik: erst ein Fund am Material, dann die Erklärung dieses Funds; Üben als Begründen. Etikett-Aufgaben, die man ohne die Seite löst, werden ersetzt oder geschärft. Fehlerarten bekommen eine Reihenfolge, damit sie sich nicht überlappen.
Umfang: nur vorhandener Inhalt, nur Deutsch. Fakten und Quellen der ersten Version bleiben; neue Fakten nur mit Quelle (Amtliches Regelwerk 2024 mit Wörterverzeichnis, DWDS). Neue Texte sind ausgedacht.

## Explore

<!--
- All content questions belong here; Plan maps the answers onto the app. Ask; write no code.
- Skip what earlier answers or the app already tell. At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Read the README of the archetype's template (its path is in skill `lernapps-app`): what the app can do now.
      Tell the creator what is new, if it matters for this increment.
- [x] Load the content guide `.agents/skills/app-content/SKILL.md` and read the earlier plans in `.vibe/plans/`: what
      the app teaches, how its content is made, what is open.
- [x] Interview, one topic per question, the creator's words under "Answers": which competencies, chapters or rounds,
      for which school years; hurdles and examples; the amount; any change of look and feel or of terms. No answer:
      ask once more, then write your assumption with "(guess)".
- [x] Load skill `lernapps-content-research`. Research what the content guide does not cover. Write under "Notes":
      the new competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" the didactic approach per competency and the scope (in, out, data range).
- [x] (skipped: keine neue Art von Inhalt: Seitenmuster nach Nachtrag 7 mit vorhandenen Blöcken) The increment needs a kind of content the guide does not cover (a new page structure, screen, component or kind
      of exercise): load skills `lernapps-explainer-design` and `lernapps-exercise-patterns`. Else skip this task.
- [x] **Checkpoint:** research. Show in plain words: the new competencies by chapter, the didactic approach, the
      scope, every "(guess)", the sources and what is unchecked. Stop and wait. Changes: change them, then ask again.
      Creator: Orchestrator: Ja zu Recherche und Plan. Bei das/dass nennt die Checkliste die Ersatzprobe am Satz aus der Leserfrage. Weiter bis Fertig ohne Zwischenstopp.

### Answers

- Aus dem Auftrag: Überarbeitung nach Nachtrag 7; der Orchestrator antwortet an den Checkpoints; Live nach seinem Ja, er merged.

## Plan

<!--
- Map the new content onto the app with the guide's patterns. The creator confirms the plan in one read.
- After the yes you work on your own.
-->

### Tasks

- [x] Load skill `lernapps-content-growth`. Add the tasks of Code as slices, one per competency, in the guide's
      order, one call each: `npx --no -- lernapps plan add --at slices "<task>"`. Say in each which sub-agent may
      write it in parallel, if any.
- [x] Write "Content method": the guide's patterns, figures and components per slice. Anything new: map it as skill
      `lernapps-explainer-design` says, and say why the guide's patterns do not fit.
- [x] (skipped: keine neue Komponente oder interaktive Aufgabe) Draw a sketch of each new component or interactive exercise, in `.vibe/sketches/`.
- [x] Show the creator, short: goal, new competencies by chapter, slices; in plain words what learners see and do and
      what is new. At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Orchestrator: Ja zu Recherche und Plan. Weiter bis Fertig ohne Zwischenstopp.

### Content method

Je Seite: Anschluss und Wozu (Text) → `einstieg` (Material und eine Frage) → `regel` (Fließtext, Merksatz; Tabelle nur, wo sie nachgeschlagen wird; `definition` nur für neue Fachwörter) → `uebung` (vorhandene Bausteine) → `selbst` (`open-task`). Muster: `src/wortfamilie/familie.yaml`. Keine neuen Komponenten.
<!-- An explainer: per figure, model and component its learning action in two to four sentences
(`explainer-representation-explained`); per page its prerequisites the app does not practise, and which get a recap
page, which a link. -->

## Code

<!--
- Build locally on the branch, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
- What you cannot decide: choose, write it under "Key decisions" with "(guess)", go on.
- The creator asks for a change: say your reading in one sentence first.
-->

### Tasks

- [x] (skipped: Branch heißt ueberarbeitung (Auftrag), Plan ist dort committet) `git switch -c increment/<NN>-<short name>` from `main`. Commit this plan on it.
- [x] Load skill `lernapps-cli`. Update the app as its section "Update" says. Commit the update alone and fix its
      findings before any content. The update replaces the `lernapps-*` skills: read again those you use.
- [x] Load skill `lernapps-explainer` and the content guide.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Kapitel zu wortfamilie nach Nachtrag 7 umbauen: Wozu, Fund, eine Erklärung, offene Aufgabe an Material
- [x] Kapitel zu zusammensetzung nach Nachtrag 7 umbauen: Wozu, Fund, eine Erklärung, offene Aufgabe an Material
- [x] Kapitel zu verlaengern-und-ableiten nach Nachtrag 7 umbauen: Wozu, Fund, eine Erklärung, offene Aufgabe an Material
- [x] Kapitel zu grossschreibung/das-und-dass nach Nachtrag 7 umbauen: Wozu, Fund, eine Erklärung, offene Aufgabe an Material
- [x] Kapitel zu nachschlagen nach Nachtrag 7 umbauen: Wozu, Fund, eine Erklärung, offene Aufgabe an Material
- [x] Kapitel zu rechtschreibfehler-analysieren nach Nachtrag 7 umbauen: Wozu, Fund, eine Erklärung, offene Aufgabe an Material
<!-- tasks: slices (6 added): one per competency, as written in Plan -->
- [x] A new pattern: load skill `lernapps-learner-check`, do its learner check on the page. Fix what it finds.
- [x] Do the learner check of skill `lernapps-learner-check` on each new or changed chapter or round, with its
      whole-app brief. Fix what it finds.
- [x] A new pattern: do the subject check of skill `lernapps-learner-check` on the page. Fix what it finds.
- [x] **Checkpoint:** the pattern page, after the first slice. Show it to the creator. A new pattern: ask whether
      the others may follow it, and wait.
      Creator: Orchestrator: Weiter bis Fertig ohne Zwischenstopp.
- [x] Update the content guide so that it describes the app as it is now (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every changed screen, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.

## Commit

<!--
- Publish with the creator's yes. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
-->

### Tasks

- [x] If pages or exercises changed, load skill `lernapps-explainer-self-assessment` and update the self-assessment
      as it says. Commit.
- [x] Load skill `lernapps-github`. Push the branch, open the preview pull request and see its checks to green, as it
      says.
- [x] **Checkpoint:** publish. Show what the increment adds and the preview link. Ask whether it may go online. Stop
      and wait for the yes.
      Creator: Orchestrator: Gelesen und gemergt (PR #3). Die Fehlerkartei bleibt.
- [x] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says: the pull request squash-merged into
      `main`, the run of `Pages` watched to its end.
- [x] Open the address the job `deploy` printed and confirm the new content. Never use a derived address.
- [x] (skipped: entry unchanged) The app is listed and its entry changes (school years, summary): load skill `lernapps-listing` and write the
      changed entry. Else skip this task.
- [x] Fill the retrospective.
- [x] (skipped: Auftrag: nie auf main pushen; der Plan geht als kleiner PR) Commit this plan on `main` and push it. A push of only `.vibe/` publishes nothing.
- [x] (skipped: entry unchanged) The entry changed: open the pull request to the catalog as skill `lernapps-listing` says, without asking first,
      and see it to "bestanden". Else skip this task: `npx --no -- lernapps plan skip "entry unchanged"`.
- [ ] **Checkpoint:** list. Tell the creator the result: the pull request and its result, or, when the entry did not
      change, that the catalog takes over the app by itself. Tick it with their reply.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

## Retrospective

<!-- At the end of Commit. Facts, short, no names. Read by review and evals. -->

### Phases reached

Commit; Checkpoints Recherche, Plan und Veröffentlichen vom Orchestrator bestätigt. PR #3 gemerged, Seiten-Lauf auf `main` erfolgreich, neue Seite unter der Adresse der App gesehen.

### Creator turns after the plan

0 Nachrichten des Creators.

### Where I had to guess

- Branch `ueberarbeitung` und Ablauf nach dem Auftrag, wo der Plan anderes vorsah.
- Neue Fälle in offenen Aufgaben sind ausgedacht; Rechtschreibung nicht am Wörterverzeichnis einzeln nachgeschlagen (Fachprüfer: §§ 13-17, 65-66 und einige DWDS-Einträge).
- Offen gelassen: einige leichte Einstiegsfragen; `fehlertexte.yaml` nutzt weiter Hunt, Walt, Beume; die Fehlerkartei speichert im Browser (Issue verlangt es, Nachtrag 6 widerspricht).
