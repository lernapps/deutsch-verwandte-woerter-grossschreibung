// Woerterbuchseite: nach dem Alphabet ordnen, Grundform bilden, Leitwörter lesen und die Grenzen der
// Rechtschreibhilfe sehen. Neu in lernapps/deutsch-verwandte-woerter-grossschreibung. Daten: src/data/woerterbuch.yaml.
// Ordnen wie im Wörterbuch: ä, ö, ü wie a, o, u (Intl.Collator „de“).
import { text, zufall, type Zufall } from "./Zufall.ts";

export interface Satz {
  id: string;
  modus: string;
  /** ordnen: die Wörter; seite: die Wörter zur Wahl. */
  woerter: string[];
  /** seite: erstes und letztes Leitwort; grundform: die gebeugte Form und die Grundform; sonst "-". */
  erstes: string;
  letztes: string;
}
export interface Props {
  modus: string;
  daten: Satz[];
  texte: { id: string; text: string }[];
}
export interface Task {
  modus: string;
  auftrag: string;
  /** Die angebotenen Wörter (hilfe: die Wörter des Satzes). */
  woerter: string[];
  erstes: string;
  letztes: string;
  /** hilfe: die Wörter, die die Rechtschreibhilfe schon unterstrichen hat (Indizes). */
  markiert: number[];
  /** ordnen: Wörter in richtiger Reihenfolge; grundform: die Grundform; seite: Wörter der Seite; hilfe: Indizes. */
  loesung: string[];
}
export type Answer = string[];

export const ordne = (xs: string[]): string[] => [...xs].sort(new Intl.Collator("de").compare);
export const zwischen = (w: string, a: string, b: string) => {
  const c = new Intl.Collator("de");
  return c.compare(a, w) <= 0 && c.compare(w, b) <= 0;
};
/** Die Nummer des Buchstabens, an dem sich der Vergleich zweier Wörter entscheidet (ä zählt wie a). */
export function stelle(a: string, b: string): number {
  const c = new Intl.Collator("de", { sensitivity: "base" });
  let i = 0;
  while (i < a.length && i < b.length && c.compare(a[i]!, b[i]!) === 0) i++;
  return i + 1;
}
/** „Wort|f“ ist ein echtes, aber falsches Wort, „Wort|t“ ein Tippfehler, den die Rechtschreibhilfe findet. */
export function liesHilfe(satz: string[]): { wort: string; art: string }[] {
  return satz.map((w) => {
    const m = /^([^|]+?)(?:\|([ft]))?([.,!?:]*)$/u.exec(w);
    if (!m) throw new Error(`Woerterbuchseite: „${w}“ ist nicht lesbar`);
    return { wort: `${m[1]}${m[3]}`, art: m[2] ?? "" };
  });
}

export function generate(seed: number, p: Props): Task {
  const liste = p.daten.filter((s) => s.modus === p.modus);
  if (liste.length === 0) throw new Error(`Woerterbuchseite: keine Daten für ${p.modus}`);
  const durchgang = Math.floor((seed - 1) / liste.length);
  const s = zufall(durchgang + 41).mische(liste)[(seed - 1) % liste.length] as Satz;
  const z: Zufall = zufall(seed * 29);
  const t = (id: string, w?: Record<string, string>) => text(p.texte, id, w);
  const basis = { modus: p.modus, erstes: s.erstes, letztes: s.letztes, markiert: [] as number[] };
  if (p.modus === "ordnen") {
    const loesung = ordne(s.woerter);
    let woerter = z.mische(s.woerter);
    if (woerter.join() === loesung.join()) woerter = [...woerter].reverse();
    return { ...basis, auftrag: t("wb.auftrag.ordnen"), woerter, loesung };
  }
  if (p.modus === "grundform")
    return { ...basis, auftrag: t("wb.auftrag.grundform", { wort: s.erstes }), woerter: [], loesung: [s.letztes] };
  if (p.modus === "finden") {
    const [form = "", grund = ""] = s.woerter;
    const c = new Intl.Collator("de");
    const lage = c.compare(grund, s.erstes) < 0 ? "davor" : c.compare(grund, s.letztes) > 0 ? "danach" : "hier";
    return {
      ...basis,
      auftrag: t("wb.auftrag.finden", { wort: form, erstes: s.erstes, letztes: s.letztes }),
      woerter: [form],
      loesung: [grund, lage],
    };
  }
  if (p.modus === "seite") {
    const woerter = z.mische(s.woerter);
    return {
      ...basis,
      auftrag: t("wb.auftrag.seite", { erstes: s.erstes, letztes: s.letztes }),
      woerter,
      loesung: ordne(woerter.filter((w) => zwischen(w, s.erstes, s.letztes))),
    };
  }
  const w = liesHilfe(s.woerter);
  return {
    ...basis,
    auftrag: t("wb.auftrag.hilfe"),
    woerter: w.map((x) => x.wort),
    markiert: w.flatMap((x, i) => (x.art === "t" ? [i] : [])),
    loesung: w.flatMap((x, i) => (x.art === "f" ? [String(i)] : [])),
  };
}

/** „ein Haus“, „das Haus“ und „wir gehen“ sind richtig: Die Seite lehrt, so nach der Grundform zu fragen. */
const ohneBegleiter = (a: string, grund: string) =>
  a.trim().replace(/[A-ZÄÖÜ]/.test(grund.charAt(0)) ? /^(der|die|das|ein|eine)\s+/i : /^wir\s+/i, "");
const gleich = (a: string[], b: string[]) => a.length === b.length && b.every((x, i) => a[i] === x);
const sortiert = (a: string[]) => [...a].sort();

export function check(task: Task, answer: Answer | undefined): boolean {
  if (!answer) return false;
  if (task.modus === "ordnen") return gleich(answer, task.loesung);
  if (task.modus === "grundform") return ohneBegleiter(answer[0] ?? "", task.loesung[0] ?? "") === task.loesung[0];
  if (task.modus === "finden")
    return ohneBegleiter(answer[0] ?? "", task.loesung[0] ?? "") === task.loesung[0] && answer[1] === task.loesung[1];
  return gleich(sortiert(answer), sortiert(task.loesung));
}
export const solution = (task: Task): Answer => [...task.loesung];
export function wrong(task: Task): Answer {
  if (task.modus === "ordnen") return [...task.loesung].reverse();
  if (task.modus === "grundform") return [task.woerter[0] ?? "x"];
  if (task.modus === "finden") return [task.loesung[0] ?? "", task.loesung[1] === "hier" ? "davor" : "hier"];
  return task.loesung.slice(1);
}
export function reason(task: Task, answer: Answer | undefined, p: Props, _lang?: string): string | undefined {
  const a = answer ?? [];
  const t = (id: string, w?: Record<string, string>) => text(p.texte, id, w);
  if (a.length === 0 || (task.modus === "ordnen" && a.length < task.loesung.length)) return t(`wb.fehlt.${task.modus}`);
  if (check(task, a)) return undefined;
  if (task.modus === "ordnen") {
    const i = task.loesung.findIndex((w, k) => a[k] !== w);
    const x = a[i] ?? "";
    const y = task.loesung[i] ?? "";
    return t("wb.ordnen.falsch", { wort: x, anderes: y, n: String(stelle(x, y)) });
  }
  if (task.modus === "grundform") {
    const g = ohneBegleiter(a[0] ?? "", task.loesung[0] ?? "");
    if (g.toLowerCase() === task.loesung[0]?.toLowerCase()) return t("wb.grundform.gross");
    return t("wb.grundform.falsch");
  }
  if (task.modus === "finden") {
    const grund = task.loesung[0] ?? "";
    const g = ohneBegleiter(a[0] ?? "", grund);
    if (g !== grund) return t(g.toLowerCase() === grund.toLowerCase() ? "wb.grundform.gross" : "wb.grundform.falsch");
    if (!a[1]) return t("wb.fehlt.finden");
    const lage = task.loesung[1] === "hier" ? a[1] : task.loesung[1];
    const leit = lage === "danach" ? task.letztes : task.erstes;
    return t("wb.finden.lage", { wort: grund, anderes: leit, n: String(stelle(grund, leit)) });
  }
  if (task.modus === "seite") {
    const zuviel = a.find((w) => !task.loesung.includes(w));
    if (zuviel) return t("wb.seite.zuviel", { wort: zuviel });
    return t("wb.seite.fehlt");
  }
  const zuviel = a.find((i) => !task.loesung.includes(i));
  if (zuviel !== undefined) return t("wb.hilfe.zuviel", { wort: task.woerter[Number(zuviel)] ?? "" });
  return t("wb.hilfe.fehlt");
}
export const unanswered = (p: Props, _lang?: string): string => text(p.texte, `wb.fehlt.${p.modus}`);

export function describe(task: Task, _p: Props, _lang: string): { task: string; solution: string } {
  if (task.modus === "hilfe")
    return {
      task: `${task.auftrag} ${task.woerter.join(" ")}`,
      solution: task.loesung.map((i) => task.woerter[Number(i)]).join(", "),
    };
  if (task.modus === "finden")
    return {
      task: task.auftrag,
      solution: `${task.loesung[0]}: ${text(_p.texte, `wb.lage.${task.loesung[1]}`)}`,
    };
  return {
    task: `${task.auftrag} ${task.woerter.join(", ")}`,
    solution:
      task.modus === "ordnen"
        ? task.loesung
            .map((w, i) => (i ? `${w} (${stelle(task.loesung[i - 1]!, w)}. Buchstabe entscheidet)` : w))
            .join(", ")
        : task.loesung.join(", "),
  };
}

export const about = {
  task: { de: "Wörter alphabetisch ordnen, Grundformen bilden, Leitwörter lesen, Fehler in einem Satz finden." },
  answer: { de: "Wörter antippen oder eintippen, dann „Prüfen“." },
  correct: { de: "Die Reihenfolge, die Grundform oder die Auswahl stimmt." },
  mistakes: [{ de: "nur nach dem ersten Buchstaben geordnet" }, { de: "die gebeugte Form gesucht" }],
};
