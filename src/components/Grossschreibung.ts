// Großschreibung: im klein geschriebenen Satz die Wörter antippen, die groß beginnen. Neu in
// lernapps/deutsch-verwandte-woerter-grossschreibung. Daten: satz mit Markierungen „Wort|x“ an den großen
// Wörtern: a Satzanfang, m Name, n Nomen, o Nomen ohne Artikel, v Verb oder Adjektiv als Nomen.
import { text, zufall } from "./Zufall.ts";

export interface Satz {
  id: string;
  gruppe: string;
  satz: string;
}
export interface Props {
  /** Die Sätze dieser Gruppe (grund oder artikel). */
  gruppe: string;
  saetze: Satz[];
  texte: { id: string; text: string }[];
}
export interface Wort {
  text: string;
  /** Satzzeichen hinter dem Wort. */
  nach: string;
  /** "" = klein. */
  art: string;
}
export interface Task {
  woerter: Wort[];
}
export type Answer = string[];

export function lies(satz: string): Wort[] {
  return satz.split(" ").map((w) => {
    const m = /^([^|.,!?:]+)(?:\|([amnov]))?([.,!?:]*)$/u.exec(w);
    if (!m) throw new Error(`Grossschreibung: „${w}“ ist nicht lesbar`);
    return { text: m[1] as string, art: m[2] ?? "", nach: m[3] ?? "" };
  });
}

export function generate(seed: number, p: Props): Task {
  const liste = p.saetze.filter((s) => s.gruppe === p.gruppe);
  if (liste.length === 0) throw new Error(`Grossschreibung: keine Sätze in ${p.gruppe}`);
  const durchgang = Math.floor((seed - 1) / liste.length);
  const s = zufall(durchgang + 5).mische(liste)[(seed - 1) % liste.length] as Satz;
  return { woerter: lies(s.satz) };
}

export const solution = (task: Task): Answer => task.woerter.flatMap((w, i) => (w.art ? [String(i)] : []));
export function check(task: Task, answer: Answer | undefined): boolean {
  const soll = solution(task);
  return !!answer && answer.length === soll.length && soll.every((i) => answer.includes(i));
}
export function wrong(task: Task): Answer {
  return solution(task).slice(1);
}
export function reason(task: Task, answer: Answer | undefined, p: Props, _lang?: string): string | undefined {
  const a = answer ?? [];
  if (a.length === 0) return text(p.texte, "gross.fehlt");
  if (check(task, a)) return undefined;
  const fehlt = task.woerter.findIndex((w, i) => w.art && !a.includes(String(i)));
  const zuviel = task.woerter.findIndex((w, i) => !w.art && a.includes(String(i)));
  if (fehlt >= 0) return text(p.texte, `gross.fehlt.${task.woerter[fehlt]!.art}`);
  return text(p.texte, "gross.zuviel", { wort: task.woerter[zuviel]!.text.toLowerCase() });
}
export const unanswered = (p: Props, _lang?: string): string => text(p.texte, "gross.fehlt");

const zeige = (task: Task, gross: (w: Wort, i: number) => string) =>
  task.woerter.map((w, i) => gross(w, i) + w.nach).join(" ");

export function describe(task: Task, p: Props, _lang: string): { task: string; solution: string } {
  return {
    task: `${text(p.texte, "gross.auftrag")} ${zeige(task, (w) => w.text.toLowerCase())}`,
    solution: zeige(task, (w) => w.text),
  };
}

export const about = {
  task: { de: "Im klein geschriebenen Satz die Wörter antippen, die man groß schreibt." },
  answer: { de: "Alle großen Wörter antippen, dann „Prüfen“." },
  correct: { de: "Genau die richtigen Wörter sind ausgewählt." },
  mistakes: [{ de: "Nomen ohne Artikel übersehen" }, { de: "Verb oder Adjektiv als Nomen übersehen" }],
};
