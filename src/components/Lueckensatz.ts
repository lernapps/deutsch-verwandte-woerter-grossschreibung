// Lückensätze zum Verlängern und Ableiten gemischt. Neu in lernapps/deutsch-verwandte-woerter-grossschreibung.
// Daten: satz mit Lücken „{richtig|falsch|falsch~v}“; v = Verlängern, a = Ableiten, d = Ersatzprobe. Antwort: je Lücke ein Text.
import { text, zufall } from "./Zufall.ts";

export interface Satz {
  id: string;
  satz: string;
}
export interface Props {
  saetze: Satz[];
  texte: { id: string; text: string }[];
}
export interface Luecke {
  richtig: string;
  optionen: string[];
  regel: string;
  /** Das Wort, in dem die Lücke steht, mit „_“. */
  wort: string;
}
export interface Task {
  auftrag: string;
  /** Die Textstücke zwischen den Lücken (eins mehr als Lücken). */
  teile: string[];
  luecken: Luecke[];
}
export type Answer = string[];

const LUECKE = /\{([^}~]+)~([avd])\}/g;

export function lies(satz: string): { teile: string[]; luecken: { wahl: string[]; regel: string }[] } {
  const stuecke = satz.split(LUECKE);
  const teile: string[] = [];
  const luecken: { wahl: string[]; regel: string }[] = [];
  for (let i = 0; i < stuecke.length; i += 3) {
    teile.push(stuecke[i] as string);
    if (i + 2 < stuecke.length) luecken.push({ wahl: stuecke[i + 1]!.split("|"), regel: stuecke[i + 2]! });
  }
  return { teile, luecken };
}

export function generate(seed: number, p: Props): Task {
  const durchgang = Math.floor((seed - 1) / p.saetze.length);
  const s = zufall(durchgang + 23).mische(p.saetze)[(seed - 1) % p.saetze.length] as Satz;
  const z = zufall(seed * 17);
  const { teile, luecken } = lies(s.satz);
  return {
    auftrag: text(p.texte, luecken.every((l) => l.regel === "d") ? "luecken.auftrag.d" : "luecken.auftrag"),
    teile,
    luecken: luecken.map((l, i) => ({
      richtig: l.wahl[0] as string,
      optionen: z.mische(l.wahl),
      regel: l.regel,
      wort: `${/\p{L}*$/u.exec(teile[i] ?? "")?.[0] ?? ""}_${/^\p{L}*/u.exec(teile[i + 1] ?? "")?.[0] ?? ""}`,
    })),
  };
}

export const check = (task: Task, answer: Answer | undefined): boolean =>
  !!answer && task.luecken.every((l, i) => answer[i] === l.richtig);
export const solution = (task: Task): Answer => task.luecken.map((l) => l.richtig);
export function wrong(task: Task): Answer {
  const a = solution(task);
  a[0] = task.luecken[0]?.optionen.find((o) => o !== task.luecken[0]?.richtig) ?? "";
  return a;
}

export function reason(task: Task, answer: Answer | undefined, p: Props, _lang?: string): string | undefined {
  const a = answer ?? [];
  if (task.luecken.some((_, i) => !a[i])) return text(p.texte, "luecken.fehlt");
  const falsch = task.luecken.filter((l, i) => a[i] !== l.richtig);
  const erste = falsch[0];
  if (!erste) return undefined;
  const meldung = text(p.texte, `luecken.probe.${erste.regel}`, { wort: erste.wort.replace("_", "…") });
  return falsch.length > 1
    ? `${text(p.texte, "luecken.mehrere", { anzahl: String(falsch.length) })} ${meldung}`
    : meldung;
}
export const unanswered = (p: Props, _lang?: string): string => text(p.texte, "luecken.fehlt");

export function describe(task: Task, _props: Props, _lang: string): { task: string; solution: string } {
  const mit = (fuelle: (i: number) => string) =>
    task.teile.map((t, i) => (i < task.luecken.length ? t + fuelle(i) : t)).join("");
  return {
    task: `${task.auftrag} ${mit((i) => `▢ (${task.luecken[i]!.optionen.join(", ")})`)}`,
    solution: mit((i) => task.luecken[i]!.richtig),
  };
}

export const about = {
  task: { de: "Einen Satz mit mehreren Lücken richtig ergänzen, mit Verlängern und Ableiten." },
  answer: { de: "Je Lücke eine Wahl, dann „Prüfen“." },
  correct: { de: "Alle Lücken stimmen." },
  mistakes: [{ de: "nach dem Gehör geschrieben, ohne Probe" }],
};
