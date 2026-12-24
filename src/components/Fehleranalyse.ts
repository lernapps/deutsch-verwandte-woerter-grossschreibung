// Fehleranalyse: in einem kurzen Text Fehler finden, berichtigen, die Fehlerart und die Probe wählen. Neu in
// Eigener Name, weil die Komponente „Fehlertext“ aus lernapps/deutsch-zeitformen (e76c7f9) eine andere Antwort hat.
// lernapps/deutsch-verwandte-woerter-grossschreibung. Daten: src/data/fehlertexte.yaml, Fehler als {richtig~falsch~art}.
// Antwort: je angetipptem Wort "index|Berichtigung|art|probe".
import { text, zufall } from "./Zufall.ts";

export const ARTEN = ["gross", "dass", "ende", "umlaut", "lang", "kurz", "s", "merk"] as const;
export const PROBEN = ["artikel", "ersatz", "verlaengern", "ableiten", "sprechen", "nachschlagen"] as const;
/** Welche Proben zu einer Fehlerart passen (mehrere sind möglich). */
export const PASST: Record<string, string[]> = {
  gross: ["artikel"],
  dass: ["ersatz"],
  ende: ["verlaengern"],
  umlaut: ["ableiten"],
  lang: ["sprechen", "nachschlagen"],
  kurz: ["sprechen", "verlaengern", "nachschlagen"],
  s: ["sprechen", "verlaengern", "nachschlagen"],
  merk: ["nachschlagen"],
};

export interface Satz {
  id: string;
  text: string;
}
export interface Props {
  texte: { id: string; text: string }[];
  saetze: Satz[];
  /** "finden": nur finden und berichtigen; sonst auch einordnen. */
  stufe?: string | undefined;
}
export interface Wort {
  /** Wie es im Text steht (bei einem Fehler falsch). */
  zeigt: string;
  nach: string;
  /** Die richtige Schreibung; "" bei richtigen Wörtern. */
  richtig: string;
  art: string;
}
export interface Task {
  woerter: Wort[];
  /** Nur finden und berichtigen. */
  nurFinden: boolean;
}
export type Answer = string[];

export function lies(t: string): Wort[] {
  return t.split(" ").map((w) => {
    const m = /^(?:\{([^~}]+)~([^~}]+)~([a-z]+)\}|([^.,!?:{}]+))([.,!?:]*)$/u.exec(w);
    if (!m) throw new Error(`Fehleranalyse: „${w}“ ist nicht lesbar`);
    return m[1]
      ? { richtig: m[1], zeigt: m[2] as string, art: m[3] as string, nach: m[5] ?? "" }
      : { richtig: "", zeigt: m[4] as string, art: "", nach: m[5] ?? "" };
  });
}

/** 3 bis 5 Sätze mit zusammen 2 bis 5 Fehlern. */
export function generate(seed: number, p: Props): Task {
  const z = zufall(seed * 61);
  const alle = z.mische(p.saetze).map((s) => lies(s.text));
  const zahl = (w: Wort[]) => w.filter((x) => x.richtig).length;
  const saetze = 3 + z.ganz(3);
  const soll = 2 + z.ganz(4);
  const gewaehlt: Wort[][] = [];
  let n = 0;
  for (const s of alle) {
    if (gewaehlt.length === saetze) break;
    if (zahl(s) > 0 && n + zahl(s) <= soll) {
      gewaehlt.push(s);
      n += zahl(s);
    }
  }
  const richtige = alle.filter((s) => zahl(s) === 0);
  while (gewaehlt.length < 3 && richtige.length) gewaehlt.push(richtige.pop()!);
  return { woerter: z.mische(gewaehlt).flat(), nurFinden: p.stufe === "finden" };
}

export const fehler = (task: Task) => task.woerter.flatMap((w, i) => (w.richtig ? [{ i, ...w }] : []));
export const solution = (task: Task): Answer =>
  fehler(task).map((f) =>
    task.nurFinden ? `${f.i}|${f.richtig}||` : `${f.i}|${f.richtig}|${f.art}|${PASST[f.art]![0]}`,
  );
/** Bei ß ist „langer Vokal“ so richtig wie „s-Laut“: ß steht ja wegen des langen Vokals. */
const arten = (f: { art: string; richtig: string }) => {
  if (f.art === "s" && f.richtig.includes("ß")) return ["s", "lang"];
  // Doppelvokal und Dehnungs-h lernt man auch als Merkwort
  if (f.art === "lang") return ["lang", "merk"];
  return [f.art];
};
const zerlege = (a: string) => {
  const [i = "", wort = "", art = "", probe = ""] = a.split("|");
  return { i: Number(i), wort, art, probe };
};

export function check(task: Task, answer: Answer | undefined): boolean {
  if (!answer) return false;
  const soll = fehler(task);
  const ist = answer.map(zerlege);
  return (
    ist.length === soll.length &&
    soll.every((f) =>
      ist.some(
        (a) =>
          a.i === f.i &&
          a.wort === f.richtig &&
          (task.nurFinden || (arten(f).includes(a.art) && PASST[a.art]!.includes(a.probe))),
      ),
    )
  );
}
export function wrong(task: Task): Answer {
  return solution(task).slice(1);
}

export function reason(task: Task, answer: Answer | undefined, p: Props, _lang?: string): string | undefined {
  const t = (id: string, w?: Record<string, string>) => text(p.texte, id, w);
  const a = (answer ?? []).map(zerlege);
  if (a.length === 0) return t("ft.fehlt");
  if (check(task, answer)) return undefined;
  const soll = fehler(task);
  const zuviel = a.find((x) => !soll.some((f) => f.i === x.i));
  if (zuviel) return t("ft.zuviel", { wort: task.woerter[zuviel.i]?.zeigt ?? "" });
  for (const x of a) {
    const f = soll.find((s) => s.i === x.i)!;
    if (x.wort !== f.richtig) return t(`ft.wort.${f.art}`, { wort: f.zeigt });
    if (task.nurFinden) continue;
    if (!arten(f).includes(x.art)) return t("ft.art", { wort: f.zeigt });
    if (!PASST[x.art]!.includes(x.probe)) return t("ft.probe", { wort: f.zeigt });
  }
  const offen = soll.length - a.length;
  return offen === 1 ? t("ft.weitere.eins") : t("ft.weitere", { anzahl: String(offen) });
}
export const unanswered = (p: Props, _lang?: string): string => text(p.texte, "ft.fehlt");

export function describe(task: Task, p: Props, _lang: string): { task: string; solution: string } {
  return {
    task: `${text(p.texte, task.nurFinden ? "ft.auftrag.finden" : "ft.auftrag")} ${task.woerter.map((w) => w.zeigt + w.nach).join(" ")}`,
    solution: fehler(task)
      .map(
        (f) =>
          `${f.zeigt} → ${f.richtig}${task.nurFinden ? "" : ` (${text(p.texte, `ft.art.${f.art}`)}, ${text(p.texte, `ft.probename.${PASST[f.art]![0]}`)})`}`,
      )
      .join("; "),
  };
}

export const about = {
  task: { de: "In einem Text Fehler finden, berichtigen, die Fehlerart und die passende Probe wählen." },
  answer: { de: "Ein falsches Wort antippen, richtig schreiben, Fehlerart und Probe wählen, dann „Prüfen“." },
  correct: { de: "Alle Fehler sind gefunden, berichtigt und richtig eingeordnet." },
  mistakes: [{ de: "Fehler berichtigt, aber falsch eingeordnet" }],
};
