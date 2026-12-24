// Woerterbuchseite: Ordnen nach „de“ (ä wie a), Seiten mit Wörtern drin und draußen, Lösung und Meldungen.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import meldungen from "../data/meldungen.yaml?raw";
import roh from "../data/woerterbuch.yaml?raw";
import { check, generate, ordne, reason, solution, wrong, type Props, type Satz } from "./Woerterbuchseite.ts";

const daten: Satz[] = parse(roh);
const texte = parse(meldungen);

test("ä wird wie a geordnet", () => expect(ordne(["Bär", "Bart", "Ball"])).toEqual(["Ball", "Bär", "Bart"]));

for (const modus of ["ordnen", "grundform", "finden", "seite", "hilfe"]) {
  test(`${modus}: 60 Aufgaben`, () => {
    const p: Props = { modus, daten, texte };
    for (let seed = 1; seed <= 60; seed++) {
      const t = generate(seed, p);
      expect(check(t, solution(t))).toBe(true);
      expect(check(t, wrong(t))).toBe(false);
      const m = reason(t, wrong(t), p);
      expect(m).toBeTruthy();
      expect(m).not.toMatch(/wb\.|\{/);
      if (modus === "seite") {
        expect(t.loesung.length).toBeGreaterThanOrEqual(2);
        expect(t.loesung.length).toBeLessThan(t.woerter.length - 1);
      }
      if (modus === "hilfe") expect(t.loesung.length).toBeGreaterThanOrEqual(1);
    }
  });
}

test("finden: alle drei Lagen kommen vor", () => {
  const lagen = new Set(
    Array.from({ length: 12 }, (_, i) => generate(i + 1, { modus: "finden", daten, texte }).loesung[1]),
  );
  expect([...lagen].sort((a, b) => String(a).localeCompare(String(b)))).toEqual(["danach", "davor", "hier"]);
});
