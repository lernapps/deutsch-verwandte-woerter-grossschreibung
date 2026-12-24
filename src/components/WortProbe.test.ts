// WortProbe: jede Probe mit vielen Seeds. Die Lösung besteht, ein falscher Schluss nicht, jede Meldung ist fertig.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import meldungen from "../data/meldungen.yaml?raw";
import proben from "../data/proben.yaml?raw";
import { check, generate, reason, solution, wrong, type Props, type Satz } from "./WortProbe.ts";

const saetze: Satz[] = parse(proben);
const texte = parse(meldungen);

test("jeder Satz hat genau eine Lücke und verschiedene Angebote", () => {
  for (const s of saetze) {
    expect(s.satz.split("_"), s.id).toHaveLength(2);
    expect(new Set(s.wahl).size, s.id).toBe(s.wahl.length);
    expect(new Set(s.versuche).size, s.id).toBe(s.versuche.length);
  }
});

for (const probe of ["verlaengern", "ableiten", "ersetzen-das"]) {
  test(`${probe}: 100 Aufgaben`, () => {
    const p: Props = { probe, saetze, texte };
    for (let seed = 1; seed <= 100; seed++) {
      const t = generate(seed, p);
      expect(check(t, solution(t))).toBe(true);
      expect(check(t, wrong(t))).toBe(false);
      for (const a of [wrong(t), { ergebnis: "Hunger", schluss: t.schluss }]) {
        const m = reason(t, a, p);
        expect(m).toBeTruthy();
        expect(m).not.toMatch(/probe\.|\{/);
      }
    }
  });
}

test("Verlängern: die Probe verrät nichts, das Kind schreibt die Form selbst", () => {
  const p: Props = { probe: "verlaengern", saetze, texte };
  for (const s of saetze.filter((x) => x.probe === "verlaengern")) {
    expect(s.formen, s.id).toContain(
      s.versuche[0]!.toLowerCase()
        .split(" ")
        .find((w) => s.formen!.includes(w)),
    );
  }
  const t = generate(1, p);
  expect(t.ergebnisse).toEqual([]);
  expect(check(t, { ergebnis: `${t.formen[0]!.toUpperCase()}!`, schluss: t.schluss })).toBe(true);
});

test("Verlängern: Umlaut-Ersatz zählt, ein verhörter Buchstabe bekommt eine eigene Meldung", () => {
  const p: Props = { probe: "verlaengern", saetze, texte };
  for (let seed = 1; seed <= 16; seed++) {
    const t = generate(seed, p);
    const form = t.formen[0]!.replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue");
    expect(check(t, { ergebnis: form, schluss: t.schluss })).toBe(true);
  }
  const t = generate(1, p);
  const verhoert = t.formen[0]!.replace(t.schluss, t.schluesse.find((s) => s.id !== t.schluss)!.id);
  if (!t.formen.includes(verhoert))
    expect(reason(t, { ergebnis: verhoert, schluss: t.schluss }, p)).toContain("richtig gebildet");
});
