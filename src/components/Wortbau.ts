// Wortbau: Wortstamm antippen, Zusammensetzungen zerlegen und bauen, Vorsilbe und Nachsilbe wählen. Neu in
// lernapps/deutsch-verwandte-woerter-grossschreibung. Alle Aufgaben kommen aus Daten (src/data/), der Zufall aus
// dem Seed. Antwort: je Modus eine Liste von Texten (siehe MODI).
import { text, zufall, type Zufall } from "./Zufall.ts";

export interface Zusammensetzung {
  id: string;
  wort: string;
  artikel: string;
  erst: string;
  erstArtikel: string;
  grund: string;
  /** Das Fugenzeichen nach dem ersten Wort, "-" = keines. */
  fuge: string;
  bedeutung: string;
}
export interface Vorsilbe {
  id: string;
  grund: string;
  v: string;
  bedeutung: string;
  /** Vorsilben, die auch passen würden und deshalb nicht angeboten werden, mit Leerzeichen getrennt; "-" = keine. */
  nicht: string;
}
export interface Ableitung {
  id: string;
  wort: string;
  art: string;
  stamm: string;
  nach: string;
}
export interface Dreiteiler {
  id: string;
  wort: string;
  artikel: string;
  /** Die drei Wörter in der Reihenfolge, in der sie im Wort stehen. */
  teile: string[];
  /** Fugenzeichen nach dem ersten und dem zweiten Wort, "-" = keines. */
  fugen: string[];
  bedeutung: string;
}
export interface Props {
  modus: string;
  netze?:
    | { kern: { wort: string }; nachbarn: { wort: string; vor?: string; stamm?: string; nach?: string }[] }[]
    | undefined;
  zusammensetzungen?: Zusammensetzung[] | undefined;
  vorsilben?: Vorsilbe[] | undefined;
  ableitungen?: Ableitung[] | undefined;
  dreiteiler?: Dreiteiler[] | undefined;
  texte: { id: string; text: string }[];
}

export type Gruppe = { id: string; legende: string; optionen: { id: string; text: string }[] };
export interface Task {
  modus: string;
  auftrag: string;
  /** stamm: die Buchstaben des Wortes; zerlegen: die Buchstaben, dazwischen kann man trennen. */
  buchstaben: string[];
  gruppen: Gruppe[];
  loesung: string[];
  /** Für die Meldung: was falsch sein kann. */
  info: Record<string, string>;
}
export type Answer = string[];

const FUGEN = ["-", "n", "s", "e", "en", "er", "es"];
const ARTIKEL = ["der", "die", "das"];
const gross = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
const nimm = <T>(liste: readonly T[] | undefined, seed: number): T => {
  if (!liste?.length) throw new Error("Wortbau: keine Daten für diesen Modus");
  return liste[(seed - 1) % liste.length] as T;
};
/** Eine feste Mischung: jede Runde von vorn durch alle Datensätze, aber nicht in der Reihenfolge der Datei. */
const runde = <T>(liste: readonly T[] | undefined, seed: number): T =>
  nimm(liste ? zufall(Math.floor((seed - 1) / liste.length) + 7).mische(liste) : liste, seed);

const artikelGruppe = (t: (i: string) => string): Gruppe => ({
  id: "artikel",
  legende: t("bau.artikel"),
  optionen: ARTIKEL.map((a) => ({ id: a, text: a })),
});

interface Modus {
  generate(z: Zufall, p: Props, seed: number, t: (i: string, w?: Record<string, string>) => string): Task;
  check(task: Task, answer: Answer): boolean;
  reason(task: Task, answer: Answer, t: (i: string, w?: Record<string, string>) => string): string | undefined;
}

const gleich = (task: Task, a: Answer) => a.length === task.loesung.length && task.loesung.every((x, i) => a[i] === x);

const stamm: Modus = {
  generate(_z, p, seed, t) {
    const alle = (p.netze ?? []).flatMap((n) =>
      n.nachbarn.filter((x) => x.stamm && (x.vor || x.nach)).map((x) => ({ ...x, kern: n.kern.wort })),
    );
    const w = runde(alle, seed);
    const a = w.vor?.length ?? 0;
    const n = w.stamm!.length;
    return {
      modus: "stamm",
      auftrag: t("bau.auftrag.stamm", { wort: w.wort, kern: w.kern }),
      buchstaben: w.wort.split(""),
      gruppen: [],
      loesung: Array.from({ length: n }, (_, i) => String(a + i)),
      info: { kern: w.kern, wort: w.wort, vor: w.wort.slice(0, a), nach: w.wort.slice(a + n), stamm: w.stamm! },
    };
  },
  check: (task, a) =>
    a.length === task.loesung.length &&
    [...a].sort((x, y) => Number(x) - Number(y)).every((x, i) => x === task.loesung[i]),
  reason(task, a, t) {
    const nr = a.map(Number).sort((x, y) => x - y);
    const start = Number(task.loesung[0]);
    const ende = Number(task.loesung.at(-1));
    if (nr.some((x, i) => i > 0 && x !== (nr[i - 1] as number) + 1)) return t("bau.stamm.luecke");
    if (nr.some((x) => x < start)) return t("bau.stamm.vor");
    if (nr.some((x) => x > ende)) return t("bau.stamm.nach");
    return t("bau.stamm.fehlt", { kern: task.info["kern"] ?? "" });
  },
};

const zerlegen: Modus = {
  generate(_z, p, seed, t) {
    const w = runde(p.zusammensetzungen, seed);
    const fuge = w.fuge === "-" ? "" : w.fuge;
    return {
      modus: "zerlegen",
      auftrag: t("bau.auftrag.zerlegen", { wort: w.wort }),
      buchstaben: w.wort.split(""),
      gruppen: [artikelGruppe(t)],
      loesung: [String(w.erst.length + fuge.length), w.artikel],
      info: {
        erst: w.erst,
        erstArtikel: w.erstArtikel,
        grund: w.grund,
        fuge,
        ohne: String(w.erst.length),
      },
    };
  },
  check: gleich,
  reason(task, a, t) {
    if (a[0] !== task.loesung[0]) {
      if (task.info["fuge"] && a[0] === task.info["ohne"]) return t("bau.zerlegen.fuge");
      return t("bau.zerlegen.schnitt");
    }
    if (a[1] === task.info["erstArtikel"]) return t("bau.zerlegen.bestimmungswort");
    return t("bau.zerlegen.artikel");
  },
};

const zusammensetzen: Modus = {
  generate(z, p, seed, t) {
    const w = runde(p.zusammensetzungen, seed);
    const belegt = [w.erst.toLowerCase(), w.grund.toLowerCase()];
    const anderes = z.wahl(
      (p.zusammensetzungen ?? [])
        .flatMap((x) => [x.erst, gross(x.grund)])
        .filter((x) => !belegt.includes(x.toLowerCase())),
    );
    const woerter = z.mische([w.erst, gross(w.grund), anderes]).map((x) => ({ id: x.toLowerCase(), text: x }));
    return {
      modus: "zusammensetzen",
      auftrag: t("bau.auftrag.zusammensetzen", { bedeutung: w.bedeutung }),
      buchstaben: [],
      gruppen: [
        { id: "erst", legende: t("bau.erst"), optionen: woerter },
        { id: "grund", legende: t("bau.grund"), optionen: woerter },
        {
          id: "fuge",
          legende: t("bau.fuge"),
          optionen: FUGEN.map((f) => ({ id: f, text: f === "-" ? t("bau.keine") : `-${f}-` })),
        },
        artikelGruppe(t),
      ],
      loesung: [w.erst.toLowerCase(), w.grund.toLowerCase(), w.fuge, w.artikel],
      info: { wort: w.wort },
    };
  },
  check: gleich,
  reason(task, a, t) {
    const l = task.loesung;
    if (a[0] === l[1] && a[1] === l[0]) return t("bau.zusammen.reihenfolge");
    if (a[0] !== l[0] || a[1] !== l[1]) return t("bau.zusammen.woerter");
    if (a[2] !== l[2]) return t("bau.zusammen.fuge");
    return t("bau.zusammen.artikel");
  },
};

const drei: Modus = {
  generate(z, p, seed, t) {
    const w = runde(p.dreiteiler, seed);
    // ein viertes Wort, das nicht hineingehört
    const zuviel = z.wahl((p.dreiteiler ?? []).flatMap((x) => x.teile).filter((x) => !w.teile.includes(x)));
    const woerter = z.mische([...w.teile, zuviel]).map((x) => ({ id: x, text: x }));
    const fugen = FUGEN.map((f) => ({ id: f, text: f === "-" ? t("bau.keine") : `-${f}-` }));
    return {
      modus: "drei",
      auftrag: t("bau.auftrag.drei", { bedeutung: w.bedeutung }),
      buchstaben: [],
      gruppen: [
        ...[1, 2, 3].map((n) => ({ id: `t${n}`, legende: t(`bau.teil${n}`), optionen: woerter })),
        { id: "f1", legende: t("bau.fuge1"), optionen: fugen },
        { id: "f2", legende: t("bau.fuge2"), optionen: fugen },
        artikelGruppe(t),
      ],
      loesung: [...w.teile, ...w.fugen, w.artikel],
      info: {},
    };
  },
  check: gleich,
  reason(task, a, t) {
    if ([0, 1, 2].some((i) => a[i] !== task.loesung[i])) return t("bau.drei.reihenfolge");
    if (a[3] !== task.loesung[3] || a[4] !== task.loesung[4]) return t("bau.drei.fuge");
    return t("bau.zusammen.artikel");
  },
};

const vorsilbe: Modus = {
  generate(z, p, seed, t) {
    const w = runde(p.vorsilben, seed);
    const passtAuch = w.nicht.split(" ");
    const gleicherStamm = (p.vorsilben ?? []).filter((x) => x.grund === w.grund && x.v !== w.v).map((x) => x.v);
    const andere = [...new Set((p.vorsilben ?? []).map((x) => x.v))].filter(
      (v) => v !== w.v && !passtAuch.includes(v) && !gleicherStamm.includes(v),
    );
    const falsch = [...z.mische(gleicherStamm.filter((v) => !passtAuch.includes(v))), ...z.mische(andere)].slice(0, 3);
    const info: Record<string, string> = { grund: w.grund };
    for (const x of p.vorsilben ?? []) if (x.grund === w.grund) info[x.v] = x.bedeutung;
    return {
      modus: "vorsilbe",
      auftrag: t("bau.auftrag.vorsilbe", { grund: w.grund, bedeutung: w.bedeutung }),
      buchstaben: [],
      gruppen: [
        {
          id: "v",
          legende: t("bau.vorsilbe"),
          optionen: z.mische([w.v, ...falsch]).map((v) => ({ id: v, text: `${v}-` })),
        },
      ],
      loesung: [w.v],
      info,
    };
  },
  check: gleich,
  reason(task, a, t) {
    const v = a[0] ?? "";
    const grund = task.info["grund"] ?? "";
    const bedeutung = task.info[v];
    return bedeutung
      ? t("bau.vorsilbe.andere", { wort: `${v}${grund}`, bedeutung })
      : t("bau.vorsilbe.passtnicht", { wort: `${v}${grund}` });
  },
};

const nachsilbe: Modus = {
  generate(z, p, seed, t) {
    const w = runde(p.ableitungen, seed);
    const klein = w.wort.toLowerCase();
    const formen = z.mische([klein, gross(klein)]);
    return {
      modus: "nachsilbe",
      auftrag: t("bau.auftrag.nachsilbe", { wort: klein.toUpperCase() }),
      buchstaben: [],
      gruppen: [
        {
          id: "art",
          legende: t("bau.wortart"),
          optionen: ["nomen", "adjektiv", "verb"].map((a) => ({ id: a, text: t(`art.${a}`) })),
        },
        { id: "form", legende: t("bau.schreibung"), optionen: formen.map((f) => ({ id: f, text: f })) },
      ],
      loesung: [w.art, w.art === "nomen" ? gross(klein) : klein],
      info: { nach: w.nach, art: w.art },
    };
  },
  check: gleich,
  reason(task, a, t) {
    if (a[0] !== task.loesung[0]) return t(`bau.nach.${task.info["nach"]}`);
    return t(task.info["art"] === "nomen" ? "bau.nach.gross" : "bau.nach.klein");
  },
};

export const MODI: Record<string, Modus> = { stamm, zerlegen, zusammensetzen, drei, vorsilbe, nachsilbe };
const tx = (p: Props) => (id: string, w?: Record<string, string>) => text(p.texte, id, w);
const modus = (t: { modus: string }) => MODI[t.modus] as Modus;

export const generate = (seed: number, p: Props): Task => modus(p).generate(zufall(seed), p, seed, tx(p));
export const check = (task: Task, answer: Answer | undefined): boolean => !!answer && modus(task).check(task, answer);
export const solution = (task: Task): Answer => [...task.loesung];
export function wrong(task: Task): Answer {
  if (task.modus === "stamm") return [...task.loesung, String(task.buchstaben.length + 1)];
  const falsch = [...task.loesung];
  const i = falsch.length - 1;
  const gruppe = task.gruppen.at(-1);
  falsch[i] = gruppe?.optionen.find((o) => o.id !== task.loesung[i])?.id ?? "";
  return falsch;
}
const vollstaendig = (task: Task, a: Answer) => {
  if (task.modus === "stamm") return a.length > 0;
  return a.length === task.loesung.length && a.every((x) => x !== "");
};
export function reason(task: Task, answer: Answer | undefined, p: Props, _lang?: string): string | undefined {
  const a = answer ?? [];
  if (!vollstaendig(task, a)) return text(p.texte, `bau.fehlt.${task.modus}`);
  if (modus(task).check(task, a)) return undefined;
  return modus(task).reason(task, a, tx(p));
}
export const unanswered = (p: Props, _lang?: string): string => text(p.texte, `bau.fehlt.${p.modus}`);

export function describe(task: Task, _p: Props, _lang: string): { task: string; solution: string } {
  const wahl = task.gruppen.map((g) => `${g.legende}: ${g.optionen.map((o) => o.text).join(", ")}`).join(". ");
  const richtig = task.gruppen.map((g, i) => {
    const l = task.loesung[task.loesung.length - task.gruppen.length + i];
    return g.optionen.find((o) => o.id === l)?.text ?? l;
  });
  if (task.modus === "stamm")
    return { task: task.auftrag, solution: task.loesung.map((i) => task.buchstaben[Number(i)]).join("") };
  if (task.modus === "zerlegen") {
    const c = Number(task.loesung[0]);
    return {
      task: `${task.auftrag} ${wahl}`,
      solution: `${task.buchstaben.slice(0, c).join("")} | ${task.buchstaben.slice(c).join("")}, ${richtig[0]}`,
    };
  }
  return { task: `${task.auftrag} ${wahl}`, solution: richtig.join(", ") };
}

export const about = {
  task: { de: "Ein Wort in seine Bausteine zerlegen, Zusammensetzungen bauen, Vorsilben und Nachsilben wählen." },
  answer: { de: "Buchstaben antippen oder je Gruppe eine Wahl treffen, dann „Prüfen“." },
  correct: { de: "Stamm, Trennstelle, Artikel, Fugenzeichen, Vorsilbe, Wortart und Schreibung stimmen." },
  mistakes: [{ de: "Vorsilbe oder Nachsilbe zum Stamm gezählt" }, { de: "Artikel vom Bestimmungswort genommen" }],
};
