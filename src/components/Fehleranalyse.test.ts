// Fehleranalyse: jeder Text hat 2 bis 5 Fehler; Lösung besteht, andere passende Probe auch, Fehler nicht.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import roh from "../data/fehlertexte.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import { check, fehler, generate, PASST, reason, solution, wrong, type Props } from "./Fehleranalyse.ts";

const p: Props = { saetze: parse(roh), texte: parse(meldungen) };

test("50 Aufgaben", () => {
  for (let seed = 1; seed <= 50; seed++) {
    const t = generate(seed, p);
    const f = fehler(t);
    expect(f.length).toBeGreaterThanOrEqual(2);
    expect(f.length).toBeLessThanOrEqual(5);
    const saetzeZahl = t.woerter.filter((w) => w.nach.includes(".")).length;
    expect(saetzeZahl).toBeGreaterThanOrEqual(3);
    expect(saetzeZahl).toBeLessThanOrEqual(5);
    for (const x of f) {
      expect(x.richtig).not.toBe(x.zeigt);
      expect(PASST[x.art]).toBeTruthy();
    }
    expect(check(t, solution(t))).toBe(true);
    const andere = f.map((x) => `${x.i}|${x.richtig}|${x.art}|${PASST[x.art]!.at(-1)}`);
    expect(check(t, andere)).toBe(true);
    for (const a of [wrong(t), solution(t).map((s) => s.replace(/\|[a-z]+\|/, "|merk|"))]) {
      if (check(t, a)) continue;
      const m = reason(t, a, p);
      expect(m).toBeTruthy();
      expect(m).not.toMatch(/ft\.|\{/);
    }
  }
});

test("Stufe finden: ohne Einordnen", () => {
  const q: Props = { ...p, stufe: "finden" };
  for (let seed = 1; seed <= 20; seed++) {
    const t = generate(seed, q);
    expect(check(t, solution(t))).toBe(true);
    expect(reason(t, wrong(t), q)).toBeTruthy();
  }
});
