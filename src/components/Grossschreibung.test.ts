// Grossschreibung: markiert ist genau, was im Satz groß steht; Lösung besteht, Fehler nicht.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import gross from "../data/gross.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import { check, generate, lies, reason, solution, wrong, type Props, type Satz } from "./Grossschreibung.ts";

const saetze: Satz[] = parse(gross);

test("genau die großen Wörter sind markiert", () => {
  for (const s of saetze)
    for (const w of lies(s.satz)) expect(w.art !== "", `${s.id}: ${w.text}`).toBe(/^[A-ZÄÖÜ]/.test(w.text));
});

for (const gruppe of ["grund", "artikel"]) {
  test(`${gruppe}: 50 Aufgaben`, () => {
    const p: Props = { gruppe, saetze, texte: parse(meldungen) };
    for (let seed = 1; seed <= 50; seed++) {
      const t = generate(seed, p);
      expect(check(t, solution(t))).toBe(true);
      for (const a of [wrong(t), [...solution(t), String(t.woerter.findIndex((w) => !w.art))]]) {
        expect(check(t, a)).toBe(false);
        const m = reason(t, a, p);
        expect(m).toBeTruthy();
        expect(m).not.toMatch(/gross\.|\{/);
      }
    }
  });
}
