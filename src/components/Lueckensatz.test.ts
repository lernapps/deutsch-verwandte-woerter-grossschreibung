// Lueckensatz: jeder Satz hat Lücken mit verschiedenen Angeboten; Lösung besteht, Fehler nicht, Meldung fertig.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import luecken from "../data/luecken.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import { check, generate, lies, reason, solution, wrong, type Props } from "./Lueckensatz.ts";

const p: Props = { saetze: parse(luecken), texte: parse(meldungen) };

test("jeder Satz hat zwei bis drei Lücken", () => {
  for (const s of p.saetze) {
    const { luecken: l, teile } = lies(s.satz);
    expect(l.length, s.id).toBeGreaterThanOrEqual(2);
    expect(teile.length).toBe(l.length + 1);
    for (const x of l) expect(new Set(x.wahl).size, s.id).toBe(3);
  }
});

test("50 Aufgaben", () => {
  for (let seed = 1; seed <= 50; seed++) {
    const t = generate(seed, p);
    expect(check(t, solution(t))).toBe(true);
    expect(check(t, wrong(t))).toBe(false);
    const m = reason(t, wrong(t), p);
    expect(m).toBeTruthy();
    expect(m).not.toMatch(/luecken\.|\{/);
  }
});
