// Wortbau: jeder Datensatz ist in sich stimmig, die Lösung besteht, ein Fehler nicht, und jede Meldung gibt es.
import { parse } from "yaml";
import { expect, test } from "vite-plus/test";
import ableitungen from "../data/ableitungen.yaml?raw";
import dreiteiler from "../data/dreiteiler.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import vorsilben from "../data/vorsilben.yaml?raw";
import wortfamilien from "../data/wortfamilien.yaml?raw";
import zusammensetzungen from "../data/zusammensetzungen.yaml?raw";
import { check, generate, reason, solution, wrong, type Props } from "./Wortbau.ts";

const roh: Record<string, string> = { ableitungen, dreiteiler, meldungen, vorsilben, wortfamilien, zusammensetzungen };
const daten = (f: string) => parse(roh[f] as string);
const props = (modus: string): Props => ({
  modus,
  netze: daten("wortfamilien"),
  zusammensetzungen: daten("zusammensetzungen"),
  vorsilben: daten("vorsilben"),
  ableitungen: daten("ableitungen"),
  dreiteiler: daten("dreiteiler"),
  texte: daten("meldungen"),
});

test("Zusammensetzung = erstes Wort + Fuge + Grundwort", () => {
  for (const z of daten("zusammensetzungen")) {
    const fuge = z.fuge === "-" ? "" : z.fuge;
    expect(`${z.erst}${fuge}${z.grund}`.toLowerCase(), z.id).toBe(z.wort.toLowerCase());
  }
});

test("Dreiteiler = Wörter mit ihren Fugen", () => {
  for (const d of daten("dreiteiler")) {
    const f = (i: number) => (d.fugen[i] === "-" ? "" : d.fugen[i]);
    expect(`${d.teile[0]}${f(0)}${d.teile[1]}${f(1)}${d.teile[2]}`.toLowerCase(), d.id).toBe(d.wort.toLowerCase());
  }
});

test("Ableitung = Stamm + Nachsilbe", () => {
  for (const a of daten("ableitungen")) expect(`${a.stamm}${a.nach}`.toLowerCase(), a.id).toBe(a.wort.toLowerCase());
});

for (const m of ["stamm", "zerlegen", "zusammensetzen", "drei", "vorsilbe", "nachsilbe"]) {
  test(`${m}: 100 Aufgaben`, () => {
    const p = props(m);
    for (let seed = 1; seed <= 100; seed++) {
      const t = generate(seed, p);
      expect(check(t, solution(t))).toBe(true);
      expect(check(t, wrong(t))).toBe(false);
      const meldung = reason(t, wrong(t), p);
      expect(meldung, `${seed}`).toBeTruthy();
      expect(meldung).not.toMatch(/^bau\.|\{/);
      for (const g of t.gruppen) expect(new Set(g.optionen.map((o) => o.id)).size).toBe(g.optionen.length);
    }
  });
}
