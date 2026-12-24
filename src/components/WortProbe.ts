// K-03 Proben: WortProbe. Kopie aus lernapps/deutsch-wortarten (src/components/WortProbe.ts, Commit d3db694), nach
// docs/konzepte/K-03-proben.md. Der Kern bleibt: Das Kind führt eine Probe aus (ergebnis) und zieht daraus den
// Schluss (schluss); check vergleicht beides, reason nennt die Frage der Probe und nie die Lösung.
// Neu hier: die Proben `verlaengern`, `ableiten`, `ersetzen-das`. Die Sätze kommen nicht aus dem Satzbaukasten,
// sondern aus Daten (src/data/proben.yaml), weil Rechtschreibung feste Wörter braucht.
import { text, zufall } from "./Zufall.ts";

export interface Satz {
  id: string;
  probe: string;
  /** Der Satz; die befragte Stelle steht als „_“. */
  satz: string;
  /** Die Buchstaben oder das Wort, das in die Lücke gehört: die erste Angabe in wahl. */
  wahl: string[];
  /** Die Ergebnisse der Probe; das erste ist richtig. */
  versuche: string[];
  erklaerung: string;
  /** Verlängern: alle Formen, die als Probe gelten (klein, ohne Artikel). Dann schreibt das Kind die Form selbst. */
  formen?: string[] | undefined;
}
export interface Props {
  /** verlaengern, ableiten oder ersetzen-das. */
  probe: string;
  saetze: Satz[];
  texte: { id: string; text: string }[];
}
export type Option = { id: string; text: string };
export interface Task {
  probe: string;
  satz: string;
  auftrag: string;
  frage: string;
  ergebnisse: Option[];
  schluesse: Option[];
  ergebnis: string;
  schluss: string;
  erklaerung: string;
  hinweis: string;
  falsch: string;
  /** Gesetzt, wenn die Probe getippt wird. */
  formen: string[];
}
export interface Answer {
  ergebnis: string;
  schluss: string;
}

export function generate(seed: number, p: Props): Task {
  const liste = p.saetze.filter((s) => s.probe === p.probe);
  if (liste.length === 0) throw new Error(`WortProbe: keine Sätze für die Probe ${p.probe}`);
  const durchgang = Math.floor((seed - 1) / liste.length);
  const s = zufall(durchgang + 11).mische(liste)[(seed - 1) % liste.length] as Satz;
  const z = zufall(seed * 31);
  const t = (id: string) => text(p.texte, id);
  return {
    probe: p.probe,
    satz: s.satz,
    auftrag: t(`auftrag.probe.${p.probe}`),
    frage: t(`frage.probe.${p.probe}`),
    ergebnisse: s.formen ? [] : z.mische(s.versuche.map((v, i) => ({ id: `e${i}`, text: v }))),
    schluesse: zufall(seed * 7919).mische(s.wahl.map((w) => ({ id: w, text: w }))),
    ergebnis: s.formen ? (s.versuche[0] as string) : "e0",
    formen: s.formen ?? [],
    schluss: s.wahl[0] as string,
    erklaerung: s.erklaerung,
    hinweis: t(`hinweis.probe.${p.probe}`),
    falsch: t(`schluss.falsch.${p.probe}`),
  };
}

/** Getippte Probe: Eines der Wörter ist eine gültige längere Form („die Hunde“, „wir liegen“). */
export const probeStimmt = (task: Task, ergebnis: string): boolean =>
  task.formen.length
    ? woerter(ergebnis).some((w) => task.formen.map(ohneUmlaut).includes(w))
    : ergebnis === task.ergebnis;
// „Koerbe“ zählt wie „Körbe“: Nicht jede Tastatur hat Umlaute
const ohneUmlaut = (w: string) => w.replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue");
const woerter = (e: string) =>
  e
    .toLowerCase()
    .split(/[^a-zäöüß]+/)
    .map(ohneUmlaut);
/** Richtig verlängert, nur b/p, d/t oder g/k verwechselt: „die Hunte“. */
const hart = (w: string) => w.replaceAll("b", "p").replaceAll("d", "t").replaceAll("g", "k");
const nurVerhoert = (task: Task, e: string) =>
  woerter(e).some((w) => task.formen.some((f) => hart(ohneUmlaut(f)) === hart(w)));

export function check(task: Task, answer: Answer | undefined): boolean {
  return !!answer && probeStimmt(task, answer.ergebnis) && answer.schluss === task.schluss;
}

export function solution(task: Task): Answer {
  return { ergebnis: task.ergebnis, schluss: task.schluss };
}

/** Eine falsche Antwort: richtige Probe, falscher Schluss. */
export function wrong(task: Task): Answer {
  return { ergebnis: task.ergebnis, schluss: task.schluesse.find((s) => s.id !== task.schluss)?.id ?? "" };
}

export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (!answer?.ergebnis.trim()) return text(props.texte, "probe.fehlt");
  if (!answer.schluss) return text(props.texte, "schluss.fehlt");
  if (!probeStimmt(task, answer.ergebnis))
    return nurVerhoert(task, answer.ergebnis) ? text(props.texte, "probe.verhoert") : task.hinweis;
  if (answer.schluss !== task.schluss) return task.falsch;
  return undefined;
}

export function unanswered(props: Props, _lang?: string): string {
  return text(props.texte, "probe.fehlt");
}

export function describe(task: Task, _props: Props, _lang: string): { task: string; solution: string } {
  const angebote = task.ergebnisse.map((o) => o.text).join(" · ");
  const schluesse = task.schluesse.map((o) => o.text).join(" · ");
  const richtig = task.formen.length
    ? task.ergebnis
    : (task.ergebnisse.find((o) => o.id === task.ergebnis)?.text ?? "");
  return {
    task: `${task.auftrag}\n\n${task.satz.replace("_", "▢")}\n\n${task.frage}${angebote ? ` (${angebote})` : ""}\n\nSchluss: ${schluesse}`,
    solution: `Probe: ${richtig}. Schluss: ${task.schluss}. ${task.erklaerung}`,
  };
}

export const about = {
  task: { de: "Ein Satz mit einer Lücke. Das Kind macht eine Probe und zieht daraus den Schluss für die Schreibung." },
  answer: { de: "Zwei Wahlen: das Ergebnis der Probe und das, was in die Lücke kommt. Dann „Prüfen“." },
  correct: { de: "Die Probe ist passend ausgeführt und der Schluss daraus stimmt." },
  mistakes: [{ de: "nach dem Gehör geschrieben, ohne Probe" }, { de: "die Probe richtig, der Schluss falsch" }],
};
