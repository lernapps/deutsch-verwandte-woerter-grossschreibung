// Fehlerkartei: keine Logik außer Speichern. Geprüft wird: nur über den Speicher von lernapps, Felder beschriftet.
import { expect, test } from "vite-plus/test";
import quelle from "./Fehlerkartei.vue?raw";

test("speichert nur über @lernapps/tooling/storage und beschriftet das Feld", () => {
  expect(quelle).not.toMatch(/localStorage\./);
  expect(quelle).toMatch(/<label[^>]*:for="id"/);
});
