// K-14 Wortnetz. Zuerst gebaut in lernapps/deutsch-verwandte-woerter-grossschreibung (src/components/Wortnetz.ts),
// nach docs/konzepte/K-14-wortnetz.md im Branch konzepte/deutsch von lernapps/app-templates. Kopien nennen diese
// Herkunft.
//
// Offen für weitere Nutzer, ohne den Kern umzubauen:
// - Arten der Verbindung sind Daten (prop `arten`): E07 ergänzt „synonym“, „wortfeld“ … als Datensätze.
// - Netze sind Daten (prop `netze`): Kernwort und Nachbarn mit ihren Verbindungen; ohne Verbindung heißt „keine“.
// - Modi stehen in der Tabelle MODI: E07 ergänzt `bedeutung` und `einsetzen` als neue Einträge.
import { text, zufall, type Zufall } from "./Zufall.ts";

export type Muster = "durchgezogen" | "gestrichelt" | "gepunktet" | "doppelt" | "durchgestrichen";
export interface Art {
  id: string;
  name: string;
  muster: Muster;
  /** Die Meldung, wenn ein Kind diese Verbindung wählt und sie nicht stimmt: {wort}, {kern}, {stamm}. */
  probe: string;
}
export interface Knoten {
  wort: string;
  art: string;
  artikel?: string;
  /** Bausteine: vor + stamm + nach ergibt das Wort (Groß- und Kleinschreibung zählt nicht). */
  vor?: string;
  stamm?: string;
  nach?: string;
}
export interface Nachbar extends Knoten {
  /** Die ids der Verbindungen zum Kernwort; leer: keine. */
  verbindungen: string[];
  /** Was das Wort bedeutet; erklärt in der Lösung, warum es nicht dazugehört. */
  hinweis?: string;
}
export interface Netz {
  id: string;
  kern: Knoten;
  nachbarn: Nachbar[];
  /** Die Vorsilben und Nachsilben, die der Modus `bauen` anbietet ("-" = keine). Alle echten Wörter daraus stehen
   *  unter nachbarn. */
  bauteile?: { vor: string[]; nach: string[] };
}

export interface Props {
  /** verbinden oder bauen. */
  modus: string;
  /** Die Verbindungen, die in diesem Kapitel zur Wahl stehen (ids aus `arten`, „keine“ dazu). */
  verbindungen: string[];
  /** Nur diese Netze (ids); ohne: alle, die zum Modus passen. */
  auswahl?: string[] | undefined;
  /** Nur diese Wortart beim Bauen (nomen, adjektiv, verb); ohne: wechselt. */
  wortart?: string | undefined;
  arten: Art[];
  netze: Netz[];
  texte: { id: string; text: string }[];
}

export interface Task {
  modus: string;
  auftrag: string;
  netz: string;
  kern: Knoten;
  /** verbinden: die Kandidaten in gezeigter Reihenfolge. */
  kandidaten: Nachbar[];
  /** verbinden: die wählbaren Verbindungen. */
  wahl: Art[];
  /** bauen: die angebotenen Vorsilben und Nachsilben, die verlangte Wortart und die echten Wörter. */
  vor: string[];
  nach: string[];
  wortart: string;
  treffer: Nachbar[];
}
/** verbinden: je Kandidat eine Verbindung ("" = noch keine); bauen: [Vorsilbe, Nachsilbe], "-" = keine. */
export type Answer = string[];

export const KEINE = "keine";
const ohne = "-";

/** Das gesteckte Wort, wie man es schreibt: Nomen groß. */
export function gesteckt(vor: string, stamm: string, nach: string, wortart: string): string {
  const w = `${vor}${stamm}${nach}`.toLowerCase();
  return wortart === "nomen" ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}

/** Die Teile eines Wortes zum Hervorheben; ohne Stamm ein Teil. */
export function teile(k: Knoten): { text: string; rolle: "stamm" | "affix" | "" }[] {
  if (!k.stamm) return [{ text: k.wort, rolle: "" }];
  const a = k.vor?.length ?? 0;
  const b = a + k.stamm.length;
  return [
    { text: k.wort.slice(0, a), rolle: "affix" as const },
    { text: k.wort.slice(a, b), rolle: "stamm" as const },
    { text: k.wort.slice(b), rolle: "affix" as const },
  ].filter((t) => t.text !== "");
}

/** Das Kernwort bei Nomen mit Artikel. */
export const nenn = (k: Knoten): string => (k.artikel ? `${k.artikel} ${k.wort}` : k.wort);

function netzeFuer(p: Props, passt: (n: Netz) => boolean): Netz[] {
  const liste = p.netze.filter((n) => (!p.auswahl || p.auswahl.includes(n.id)) && passt(n));
  if (liste.length === 0) throw new Error(`Wortnetz: kein Netz für den Modus ${p.modus}`);
  return liste;
}

interface Modus {
  generate(z: Zufall, p: Props, seed: number): Task;
  check(task: Task, answer: Answer): boolean;
  solution(task: Task): Answer;
  wrong(task: Task): Answer;
  reason(task: Task, answer: Answer, p: Props): string | undefined;
  describe(task: Task, p: Props): { task: string; solution: string };
}

const leer = (z: Partial<Task> & Pick<Task, "modus" | "auftrag" | "netz" | "kern">): Task => ({
  kandidaten: [],
  wahl: [],
  vor: [],
  nach: [],
  wortart: "",
  treffer: [],
  ...z,
});

const passend = (n: Nachbar, wahl: Art[]): string[] => {
  const ids = n.verbindungen.filter((v) => wahl.some((a) => a.id === v));
  return ids.length ? ids : [KEINE];
};

const verbinden: Modus = {
  generate(z, p, seed) {
    // zum Verbinden braucht ein Netz genug Verwandte und genug Fremde, sonst verriete die Menge die Lösung
    const netze = netzeFuer(p, (n) => {
      const fremde = n.nachbarn.filter((x) => x.verbindungen.length === 0).length;
      return fremde >= 4 && n.nachbarn.length - fremde >= 5;
    });
    const netz = netze[(seed - 1) % netze.length] as Netz;
    const wahl = p.verbindungen.map((id) => p.arten.find((a) => a.id === id)).filter((a): a is Art => !!a);
    if (!wahl.some((a) => a.id === KEINE)) wahl.push(p.arten.find((a) => a.id === KEINE) as Art);
    const mit = z.mische(netz.nachbarn.filter((n) => passend(n, wahl)[0] !== KEINE));
    const alleFremden = z.mische(netz.nachbarn.filter((n) => passend(n, wahl)[0] === KEINE));
    // Wörter, die die Buchstaben des Stamms enthalten, kommen zuerst: sonst reicht es, die Buchstaben zu vergleichen
    const stamm = (netz.kern.stamm ?? "").toLowerCase();
    const mitStamm = (n: Nachbar) => n.wort.toLowerCase().includes(stamm);
    const fremd = [...alleFremden.filter(mitStamm), ...alleFremden.filter((n) => !mitStamm(n))];
    // immer sechs Kandidaten; etwa halb und halb: zwei bis vier fremde
    const f = 2 + z.ganz(3);
    const kandidaten = z.mische([...fremd.slice(0, f), ...mit.slice(0, 6 - f)]);
    return leer({
      modus: "verbinden",
      auftrag: text(p.texte, "netz.auftrag.verbinden", { kern: netz.kern.wort }),
      netz: netz.id,
      kern: netz.kern,
      kandidaten,
      wahl,
    });
  },
  check(task, answer) {
    return (
      answer.length === task.kandidaten.length &&
      task.kandidaten.every((k, i) => passend(k, task.wahl).includes(answer[i] ?? ""))
    );
  },
  solution: (task) => task.kandidaten.map((k) => passend(k, task.wahl)[0] as string),
  wrong(task) {
    const falsch = verbinden.solution(task);
    falsch[0] = task.wahl.find((a) => !passend(task.kandidaten[0] as Nachbar, task.wahl).includes(a.id))?.id ?? "";
    return falsch;
  },
  reason(task, answer, p) {
    if (task.kandidaten.some((_, i) => !answer[i])) return text(p.texte, "netz.fehlt");
    const falsch = task.kandidaten.filter((k, i) => !passend(k, task.wahl).includes(answer[i] ?? ""));
    const erster = falsch[0];
    if (!erster) return undefined;
    const gewaehlt = task.wahl.find((a) => a.id === answer[task.kandidaten.indexOf(erster)]);
    const probe = (gewaehlt?.probe ?? "").replace(/\{wort\}/g, erster.wort).replace(/\{kern\}/g, task.kern.wort);
    const meldung = probe.replace(/\{stamm\}/g, task.kern.stamm ?? "");
    return falsch.length > 1
      ? `${text(p.texte, "netz.mehrere", { anzahl: String(falsch.length) })} ${meldung}`
      : meldung;
  },
  describe(task, p) {
    const liste = task.kandidaten.map((k) => k.wort).join(", ");
    const art = (id: string) => task.wahl.find((a) => a.id === id)?.name ?? id;
    return {
      task: `${task.auftrag} ${text(p.texte, "netz.kandidaten")}: ${liste}.`,
      solution: task.kandidaten
        .map((k) => {
          const grund = k.stamm
            ? teile(k)
                .map((x) => x.text)
                .join("-")
            : (k.hinweis ?? "");
          return `${k.wort}: ${passend(k, task.wahl).map(art).join(", ")}${grund ? ` (${grund})` : ""}`;
        })
        .join("; "),
    };
  },
};

// Groß- und Kleinschreibung zählt beim Stamm nicht: „Freund“ und „freundlich“ haben denselben
const gleicherStamm = (a: Knoten, b: Knoten) => a.stamm?.toLowerCase() === b.stamm?.toLowerCase();
const leerTeil = (x: string) => (x === ohne ? "" : x);
const bauenTreffer = (netz: Netz, wortart: string) =>
  netz.nachbarn.filter(
    (n) =>
      n.art === wortart &&
      gleicherStamm(n, netz.kern) &&
      !!(n.vor || n.nach) &&
      netz.bauteile?.vor.map(leerTeil).includes((n.vor ?? "").toLowerCase()) &&
      netz.bauteile.nach.map(leerTeil).includes(n.nach ?? ""),
  );

const bauen: Modus = {
  generate(z, p, seed) {
    const arten = p.wortart ? [p.wortart] : ["nomen", "adjektiv", "verb"];
    const paare = netzeFuer(p, (n) => !!n.bauteile).flatMap((netz) =>
      arten.filter((a) => bauenTreffer(netz, a).length > 0).map((wortart) => ({ netz, wortart })),
    );
    const { netz, wortart } = paare[(seed - 1) % paare.length] as (typeof paare)[number];
    const t = netz.bauteile as NonNullable<Netz["bauteile"]>;
    return leer({
      modus: "bauen",
      auftrag: text(p.texte, `netz.auftrag.bauen.${wortart}`, { stamm: netz.kern.stamm ?? "" }),
      netz: netz.id,
      kern: netz.kern,
      vor: z.mische(t.vor.map(leerTeil)),
      nach: z.mische(t.nach.map(leerTeil)),
      wortart,
      treffer: bauenTreffer(netz, wortart),
    });
  },
  check(task, answer) {
    const [v, n] = answer;
    if (!v || !n) return false;
    const w = gesteckt(v === ohne ? "" : v, task.kern.stamm ?? "", n === ohne ? "" : n, task.wortart);
    return task.treffer.some((t) => t.wort === w);
  },
  solution(task) {
    const t = task.treffer[0] as Nachbar;
    return [t.vor || ohne, t.nach || ohne];
  },
  wrong(task) {
    for (const v of task.vor)
      for (const n of task.nach) {
        const a = [v || ohne, n || ohne];
        if (!bauen.check(task, a)) return a;
      }
    return [];
  },
  reason(task, answer, p) {
    const [v, n] = answer;
    if (!v || !n) return text(p.texte, "netz.bauen.fehlt");
    if (bauen.check(task, answer)) return undefined;
    if (v === ohne && n === ohne) return text(p.texte, "netz.bauen.nackt");
    const vor = v === ohne ? "" : v;
    const nach = n === ohne ? "" : n;
    const netz = p.netze.find((x) => x.id === task.netz);
    const echt = netz?.nachbarn.find(
      (x) => gleicherStamm(x, task.kern) && (x.vor ?? "").toLowerCase() === vor && (x.nach ?? "") === nach,
    );
    const wort = [vor, (task.kern.stamm ?? "").toLowerCase(), nach].filter(Boolean).join(" + ");
    if (echt) return text(p.texte, "netz.bauen.wortart", { wort: echt.wort, art: text(p.texte, `art.${echt.art}`) });
    return text(p.texte, "netz.bauen.unecht", { wort });
  },
  describe(task, p) {
    const liste = (xs: string[]) => xs.map((x) => x || text(p.texte, "netz.bauen.ohne")).join(", ");
    return {
      task: `${task.auftrag} ${text(p.texte, "netz.bauen.vor")}: ${liste(task.vor)}. ${text(p.texte, "netz.bauen.nach")}: ${liste(task.nach)}.`,
      solution: task.treffer.map((t) => nenn(t)).join(", "),
    };
  },
};

export const MODI: Record<string, Modus> = { verbinden, bauen };
const modus = (t: { modus: string }) => MODI[t.modus] as Modus;

export const generate = (seed: number, p: Props): Task => modus(p).generate(zufall(seed), p, seed);
export const check = (task: Task, answer: Answer | undefined): boolean => !!answer && modus(task).check(task, answer);
export const solution = (task: Task): Answer => modus(task).solution(task);
export const wrong = (task: Task): Answer => modus(task).wrong(task);
export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  return modus(task).reason(task, answer ?? [], props);
}
export function unanswered(props: Props, _lang?: string): string {
  return text(props.texte, props.modus === "bauen" ? "netz.bauen.fehlt" : "netz.fehlt");
}
export const describe = (task: Task, props: Props, _lang: string) => modus(task).describe(task, props);

export const about = {
  task: {
    de: "Verbindungen im Wortnetz bestimmen (zum Beispiel: gehört das Wort zur Wortfamilie?) oder aus Vorsilbe, Stamm und Nachsilbe ein echtes Wort bauen.",
  },
  answer: { de: "Je Wort eine Verbindung wählen oder Vorsilbe und Nachsilbe wählen, dann „Prüfen“." },
  correct: { de: "Jede Verbindung stimmt, oder das gebaute Wort gibt es und hat die verlangte Wortart." },
  mistakes: [{ de: "Klang statt Stamm" }, { de: "ein Wort gebaut, das es nicht gibt" }],
};
