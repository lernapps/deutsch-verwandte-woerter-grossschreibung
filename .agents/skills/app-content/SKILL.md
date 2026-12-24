---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

## Curriculum

Lernlandkarte Deutsch (https://lernapps.net/apps/map/deutsch.json, Status Entwurf), Bildungsstandards Deutsch laut
Karte. Rechtschreibung: Amtliches Regelwerk 2024 (rechtschreibrat.com). Keine Jahrgangsstufe in Titeln oder Texten.
Vorgabe: Issue lernapps/apps#1481 und die gemeinsamen Regeln des Epics lernapps/apps#488 (mit Nachträgen).

## Competencies

- Kapitel `wortfamilie` (Strang `sprache`): Ich kann Wörter einer Wortfamilie am Stamm erkennen (`wortfamilie`:
  Seiten stamm, familie). Ich kann Wörter aus Vorsilbe, Stamm und Nachsilbe bauen und die Wortart bestimmen
  (`ableitung`: vorsilben, nachsilben).
- Kapitel `zusammensetzung` (`sprache`): Ich kann Zusammensetzungen zerlegen, ihren Artikel bestimmen und bauen
  (`zusammensetzung`: zerlegen, zusammensetzen).
- Kapitel `verlaengern-ableiten` (`schreiben`): Ich kann durch Verlängern und Ableiten die Schreibung finden
  (`verlaengern-und-ableiten`).
- Kapitel `gross-klein` (`schreiben`): Ich kann groß- und kleinschreiben (`grossschreibung`) und das/dass mit der
  Ersatzprobe unterscheiden (`das-und-dass`).
- Kapitel `nachschlagen` (`schreiben`): Ich kann nach dem Alphabet ordnen, Grundformen bilden und im Wörterbuch
  nachschlagen (`alphabet-und-grundform`, `im-woerterbuch-nachschlagen`).
- Kapitel `fehleranalyse` (`schreiben`): Ich kann Fehler berichtigen und ordnen
  (`rechtschreibfehler-analysieren`).

## Content structure

Jede Lernseite: Sektion `einstieg` (erst eine `single-choice` zum Ausprobieren), `regel` (Definition, Tabelle mit
Frage in der Bildunterschrift, Kasten „Merke“, Beispiel, Gegenbeispiel, typischer Fehler), `uebung` (leicht zu
schwer: erkennen, anwenden, Grenzfall, offen). Jede Übungsseite endet mit einer `open-task` (Checkliste `points`, Musterlösung). Erste
Seite eines Kapitels mit Vorwissen aus anderen Explainern: `recap`-Seite. Jede Seite hat `scope`. Muster:
`src/wortfamilie/familie.yaml`.

## Terminology

Anrede „du“, nur Deutsch. Fachwörter nach KMK: Nomen, Artikel, Verb, Adjektiv, Pronomen, Präposition, Konjunktion,
Adverb; dazu Wortstamm, Wortfamilie, Vorsilbe, Nachsilbe, Endung, Zusammensetzung, Grundwort, Bestimmungswort,
Probe, Leitwort. Ein Ding heißt auf allen Seiten gleich.

## Exercise patterns

- Feste `single-choice`: Pflichtübung jeder Seite, immer 3 Optionen aus demselben Wort, Satz oder Text, richtige
  Stelle wechselt (`src/components/Loesungen.test.ts`). Jede `info` sagt, warum.
- Eigene Bausteine (`src/components/`), jede Aufgabe aus Daten in `src/data/`, Texte für Kinder aus
  `meldungen.yaml` (`Wahl.vue` ist die gemeinsame Radiogruppe): `Wortnetz` (K-14; verbinden, bauen;
  `wortfamilien.yaml`), `Wortbau` (stamm, zerlegen, zusammensetzen, drei, vorsilbe, nachsilbe; `zusammensetzungen.yaml`, `dreiteiler.yaml`,
  `vorsilben.yaml`, `ableitungen.yaml`), `WortProbe` (K-03; verlaengern, ableiten, ersetzen-das; `proben.yaml`),
  `Lueckensatz` (`luecken.yaml`, `dassaetze.yaml`), `Grossschreibung` (`gross.yaml`), `Woerterbuchseite`
  (ordnen, grundform, finden, seite, hilfe; `woerterbuch.yaml`), `Fehleranalyse` (auch Stufe `finden`;
  `fehlertexte.yaml`, einzelne Sätze), `Fehlerkartei`
  (speichert nur auf dem Gerät).
- Ein Generator lehnt nie eine richtige Lösung ab; ein Test prüft viele Seeds. Nichts Gesuchtes ist vormarkiert.

## Figures

Keine Bilder. Nur Tabellen und die Darstellungen der Bausteine; Unterschiede nie nur durch Farbe (Muster der
Linien, Text). Lesbar bei 360 px: höchstens drei Spalten.

## Sources

Amtliches Regelwerk 2024 (§ 4 E2 dass, § 13 ä, § 23 Auslaut, § 57 Nominalisierung, Wörterverzeichnis). DWDS
(dwds.de, Etymologie) für jede falsche Antwort im Wortnetz: kein Wort, das etymologisch zum Stamm gehört
(„Hantel“, „Handel“ gehören zu „Hand“).

## Adding a chapter or round

1. Daten in `src/data/*.yaml` ergänzen (Format steht im Kopf der Datei). 2. Seite nach dem Muster anlegen, in
`chapter.yaml` und ggf. `app.yaml` eintragen. 3. `scope` der App ergänzen. 4. 1 bis 3 ihrer Übungen in `selfAssessment` der `chapter.yaml` aufnehmen, wie Skill
`lernapps-explainer-self-assessment` sagt. 5. `npx vp check --fix`,
`npx vp build`, `npx vp test`, `npx --no -- lernapps check`. 6. Commit.

## Rules learned from mistakes

- Wortnetz: etwa halb richtige, halb fremde Wörter (vorher 5 von 6 richtig, zu leicht).
- Fremde müssen glaubhaft klingen und am DWDS geprüft sein („schlaff“ ist mit „schlafen“ verwandt).
- Markierungen in Datenzeilen („Wort|f“) gelten auch mit Satzzeichen dahinter.
- Neue Vorsilbe in `vorsilben.yaml`: bei jedem Datensatz prüfen, ob sie dort auch passt (`nicht`).
- Verlängern: Das Kind schreibt die Form selbst (`formen` in `proben.yaml`: nur Formen mit Vokal nach dem Buchstaben).
- Falsche Proben dürfen den gesuchten Buchstaben nicht zeigen („der Hund“ verrät das d).
- das/dass-Sätze: Folge der beiden Wörter wechseln, sonst ist sie ohne Probe lösbar.
- Nominalisierung nur nach Artikel; „beim“, „zum“, „etwas“ gehören nicht hierher (E18).
- Keine leeren Zeichenketten in Datendateien: „-“ steht für keine.
